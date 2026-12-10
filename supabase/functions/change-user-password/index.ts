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
    return json({ error: "Hanya supervisor yang dapat mengganti password user." }, 403)
  }

  let body: { userId?: unknown; password?: unknown }
  try {
    body = await req.json()
  } catch {
    return json({ error: "Format request tidak valid." }, 400)
  }

  const userId = typeof body.userId === "string" ? body.userId.trim() : ""
  const password = typeof body.password === "string" ? body.password : ""

  if (!userId) {
    return json({ error: "User wajib dipilih." }, 400)
  }
  if (password.length < 8) {
    return json({ error: "Password baru minimal 8 karakter." }, 400)
  }

  const { data: target, error: targetError } = await admin.auth.admin.getUserById(userId)
  if (targetError || !target.user) {
    return json({ error: "User tidak ditemukan." }, 404)
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(userId, { password })
  if (updateError) {
    return json({ error: updateError.message }, 400)
  }

  return json({ success: true })
})
