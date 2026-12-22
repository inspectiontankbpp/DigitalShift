export interface TankLevel {
  id?: string
  jam: string
  produk: string
  noTanki: string
  level: string
  water: string
  keterangan: string
}

export function getCurrentTimeValue(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
}

export function normalizeActivityTime(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null

  const match = trimmed.match(/^(\d{1,2})[:.](\d{2})(?::(\d{2}))?$/)
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  const seconds = match[3] ? Number(match[3]) : 0
  if (hours > 23 || minutes > 59 || seconds > 59) return null

  const hh = String(hours).padStart(2, "0")
  const mm = String(minutes).padStart(2, "0")
  return match[3] ? `${hh}:${mm}:${String(seconds).padStart(2, "0")}` : `${hh}:${mm}`
}

export interface TankProduct {
  no_tanki: string
  produk: string
  sort_order?: number
  is_active?: boolean
}

export type ShiftPattern = "normal" | "abnormal"

export interface ShiftOption {
  id: string
  name: string
  shift_type?: string | null
}

const SHIFT_ORDER = ["Pagi", "Sore", "Malam", "Pagi - Sore", "Sore - Malam"]

const SHIFT_OPTIONS_FALLBACK: ShiftOption[] = [
  { id: "regu1", name: "Pagi", shift_type: "normal" },
  { id: "regu2", name: "Sore", shift_type: "normal" },
  { id: "regu3", name: "Malam", shift_type: "normal" },
  { id: "regu4", name: "Pagi - Sore", shift_type: "abnormal" },
  { id: "regu5", name: "Sore - Malam", shift_type: "abnormal" },
]

export function isShiftPattern(value: unknown): value is ShiftPattern {
  return value === "normal" || value === "abnormal"
}

export function getShiftOptions(options: ShiftOption[], pattern: ShiftPattern): ShiftOption[] {
  const filtered = options.filter((option) => (option.shift_type || "normal") === pattern)
  const source = filtered.length > 0
    ? filtered
    : SHIFT_OPTIONS_FALLBACK.filter((option) => option.shift_type === pattern)

  return [...source].sort((a, b) => {
    const aIndex = SHIFT_ORDER.indexOf(a.name)
    const bIndex = SHIFT_ORDER.indexOf(b.name)
    if (aIndex !== -1 || bIndex !== -1) {
      if (aIndex === -1) return 1
      if (bIndex === -1) return -1
      return aIndex - bIndex
    }
    return a.name.localeCompare(b.name)
  })
}

export function getTankProduct(products: TankProduct[], noTanki: string): string {
  const value = noTanki.trim()
  const direct = products.find((item) => item.no_tanki === value)
  if (direct) return direct.produk

  const numeric = value.match(/\d+/)?.[0]
  return numeric ? products.find((item) => item.no_tanki === numeric)?.produk ?? "" : ""
}

export interface QCCheck {
  id?: string
  noSarfas: string
  visual: string
  density: string
  temperatur: string
  keterangan: string
}

export interface SafetyTool {
  id?: string
  nama: string
  status: string
  kondisi: string
  keterangan: string
}

export interface TransferRequest {
  id?: string
  noTangki: string
  namaProduk: string
  estJumlahKL: string
  estimasiJam: string
  keterangan: string
}

export interface ReceivingTank {
  id?: string
  noTangki: string
  noRoas: string
  tangkiRu: string
  namaProduk: string
  estJumlahKL: string
  start: string
  switch: string
  stop: string
  keterangan: string
}

export interface TankOperation {
  id?: string
  noTangki: string
  namaProduk: string
  movOut: string
  movIn: string
  valveManualOut: string
  valveManualIn: string
  keterangan: string
}

export interface AtgMonitoring {
  id?: string
  noTangki: string
  produk: string
  jam1: string
  jam2: string
  jam3: string
  jam4: string
  jam5: string
  jam6: string
  jam7: string
  jam8: string
}

export const ATG_HOUR_FIELDS = ["jam1", "jam2", "jam3", "jam4", "jam5", "jam6", "jam7", "jam8"] as const
export type AtgHourField = (typeof ATG_HOUR_FIELDS)[number]
export type AtgField = "noTangki" | "produk" | AtgHourField

export function createAtgRow(noTangki = "", produk = ""): AtgMonitoring {
  return {
    noTangki,
    produk,
    jam1: "",
    jam2: "",
    jam3: "",
    jam4: "",
    jam5: "",
    jam6: "",
    jam7: "",
    jam8: "",
  }
}

export function createDefaultAtgRows(tankProducts: TankProduct[]): AtgMonitoring[] {
  return Array.from({ length: 14 }, (_, index) => {
    const noTangki = String(index + 1)
    return createAtgRow(noTangki, getTankProduct(tankProducts, noTangki))
  })
}

export const DEFAULT_MENGETAHUI_JABATAN = {
  danru: "Danru",
  spv: "Sr. Spv II Fuel & LPG RSD",
}

export interface HandoverTeams {
  yangMenyerahkan: {
    danru: string
    anggota1: string
    anggota2: string
  }
  yangMenerima: {
    danru: string
    anggota1: string
    anggota2: string
  }
  mengetahui: {
    danru: string
    danruJabatan: string
    spv: string
    spvJabatan: string
  }
}

export interface OperationalData {
  reguShift?: string
  shiftName?: string
  jamShift?: string
  tankLevels?: TankLevel[]
  qcChecks?: QCCheck[]
  safetyTools?: SafetyTool[]
  transferRequests?: TransferRequest[]
  receivingTanks?: ReceivingTank[]
  penimbunanTanks?: TankOperation[]
  penyaluranTanks?: TankOperation[]
  atgMonitoring?: AtgMonitoring[]
  teams?: HandoverTeams
}

export const DEFAULT_SAFETY_TOOLS: SafetyTool[] = [
  { nama: "HT 1 (C. Room)", status: "ADA", kondisi: "Berfungsi", keterangan: "" },
  { nama: "HT 2 (Rmh. Pompa)", status: "ADA", kondisi: "Berfungsi", keterangan: "" },
  { nama: "Gas Detektor 1", status: "ADA", kondisi: "Berfungsi", keterangan: "" },
  { nama: "Gas Detektor 2", status: "ADA", kondisi: "Berfungsi", keterangan: "" },
  { nama: "Senter 1", status: "ADA", kondisi: "Berfungsi", keterangan: "" },
  { nama: "Senter 2", status: "ADA", kondisi: "Berfungsi", keterangan: "" },
  { nama: "Tablet Isafe Mobile", status: "ADA", kondisi: "Berfungsi", keterangan: "" },
  { nama: "Body Harness", status: "ADA", kondisi: "Berfungsi", keterangan: "" },
]
