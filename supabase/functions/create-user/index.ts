import { createClient } from "npm:@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

function getSecretKey() {
  const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS")
  if (secretKeys) {
    return JSON.parse(secretKeys)["default"]
  }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
}

function getPublishableKey() {
  const publishableKeys = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")
  if (publishableKeys) {
    return JSON.parse(publishableKeys)["default"]
  }
  return Deno.env.get("SUPABASE_ANON_KEY")
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed." }, 405)
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const publishableKey = getPublishableKey()
  const secretKey = getSecretKey()
  const authHeader = req.headers.get("Authorization")

  if (!supabaseUrl || !publishableKey || !secretKey) {
    return json({ error: "Konfigurasi server tidak lengkap." }, 500)
  }
  if (!authHeader) {
    return json({ error: "Unauthorized." }, 401)
  }

  const token = authHeader.replace(/^Bearer\s+/i, "")
  const userClient = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: { user }, error: userError } = await userClient.auth.getUser(token)
  if (userError || !user) {
    return json({ error: "Unauthorized." }, 401)
  }

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profileError || profile?.role !== "supervisor") {
    return json({ error: "Hanya supervisor yang dapat menambah user." }, 403)
  }

  let body: {
    email?: unknown
    password?: unknown
    full_name?: unknown
    role?: unknown
    phone?: unknown
  }
  try {
    body = await req.json()
  } catch {
    return json({ error: "Format request tidak valid." }, 400)
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body.password === "string" ? body.password : ""
  const fullName = typeof body.full_name === "string" ? body.full_name.trim() : ""
  const role = typeof body.role === "string" ? body.role : ""
  const phone = typeof body.phone === "string" ? body.phone.trim() : ""

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Format email tidak valid." }, 400)
  }
  if (password.length < 8) {
    return json({ error: "Password minimal 8 karakter." }, 400)
  }
  if (!fullName) {
    return json({ error: "Nama wajib diisi." }, 400)
  }
  if (role !== "operator" && role !== "supervisor") {
    return json({ error: "Role tidak valid." }, 400)
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      role,
      phone: phone || null,
    },
  })

  if (createError || !created.user) {
    return json({ error: createError?.message ?? "Gagal membuat user." }, 400)
  }

  const { error: updateError } = await admin
    .from("profiles")
    .upsert({
      id: created.user.id,
      email,
      full_name: fullName,
      role,
      phone: phone || null,
      is_active: true,
    }, { onConflict: "id" })

  if (updateError) {
    await admin.from("profiles").delete().eq("id", created.user.id)
    await admin.auth.admin.deleteUser(created.user.id)
    return json({ error: `Gagal membuat profil user: ${updateError.message}` }, 500)
  }

  return json({ success: true, userId: created.user.id })
})
