export type Kind =
  | "phone"
  | "glasses"
  | "earbuds"
  | "laptop"
  | "watch"
  | "camera"
  | "drive"
  | "keys"
  | "cards"

export type PocketId = "top" | "glasses" | "front" | "sleeve" | "main" | "clip" | "dark"

export type Scene = "door" | "move" | "library" | "night"

export interface Pocket {
  id: PocketId
  name: string
  pad: boolean
  shielded?: boolean
  note: string
}

export interface Device {
  id: Kind
  name: string
  pocket: PocketId
  battery: number | null
  temp: number | null
  inBag: boolean
  essential: boolean
  network: "Find My" | "Find Hub" | "Ready tag" | null
  lastSeen?: string
  boosting?: boolean
  takeAnyway?: boolean
  skipToday?: boolean
  leftOnPurpose?: boolean
}

export const POCKETS: Record<PocketId, Pocket> = {
  top: { id: "top", name: "Top pocket", pad: true, note: "Small things that charge" },
  glasses: { id: "glasses", name: "Glasses sleeve", pad: true, note: "Padded, with a charging pad" },
  front: { id: "front", name: "Front pocket", pad: true, note: "Quick reach" },
  sleeve: { id: "sleeve", name: "Laptop sleeve", pad: true, note: "High-power pad, up to 65 W" },
  main: { id: "main", name: "Main compartment", pad: true, note: "Cameras, drives, the rest" },
  clip: { id: "clip", name: "Key clip", pad: false, note: "Knows when your keys are clipped in" },
  dark: {
    id: "dark",
    name: "Dark pocket",
    pad: false,
    shielded: true,
    note: "Blocks signals here, and only here",
  },
}

export const POCKET_ORDER: PocketId[] = ["front", "glasses", "top", "sleeve", "main", "clip", "dark"]

export const CATALOG: Record<Kind, Omit<Device, "inBag">> = {
  phone: { id: "phone", name: "Phone", pocket: "front", battery: 72, temp: 31, essential: true, network: "Find My" },
  glasses: { id: "glasses", name: "Glasses", pocket: "glasses", battery: 64, temp: 27, essential: true, network: "Find Hub" },
  earbuds: { id: "earbuds", name: "Earbuds", pocket: "top", battery: 100, temp: 26, essential: true, network: "Find My" },
  laptop: { id: "laptop", name: "Laptop", pocket: "sleeve", battery: 58, temp: 32, essential: true, network: "Find My" },
  watch: { id: "watch", name: "Watch", pocket: "top", battery: 47, temp: 28, essential: false, network: "Find My" },
  camera: { id: "camera", name: "Camera", pocket: "main", battery: 41, temp: 29, essential: true, network: "Find Hub" },
  drive: { id: "drive", name: "Drive", pocket: "main", battery: null, temp: null, essential: false, network: "Ready tag" },
  keys: { id: "keys", name: "Keys", pocket: "clip", battery: null, temp: null, essential: true, network: "Ready tag" },
  cards: { id: "cards", name: "Cards", pocket: "dark", battery: null, temp: null, essential: true, network: null },
}

export const KIT_ORDER: Kind[] = ["phone", "glasses", "earbuds", "laptop", "watch", "camera", "drive", "keys", "cards"]
export const DEFAULT_KIT: Kind[] = ["phone", "glasses", "earbuds", "laptop", "keys", "cards"]

/* Charge rate in percent per minute, for "full by" estimates */
const RATE: Record<Kind, number> = {
  phone: 1.6,
  glasses: 2.6,
  earbuds: 3.2,
  laptop: 1.1,
  watch: 1.8,
  camera: 1.4,
  drive: 0,
  keys: 0,
  cards: 0,
}

export const WATTS: Record<Kind, number> = {
  phone: 15,
  glasses: 5,
  earbuds: 3,
  laptop: 45,
  watch: 5,
  camera: 12,
  drive: 0,
  keys: 0,
  cards: 0,
}

export const WARM_AT = 37

export type DeviceStatus = "missing" | "dark" | "warm" | "low" | "charging" | "stowed" | "withyou"

export function statusOf(d: Device): DeviceStatus {
  if (!d.inBag) return "missing"
  if (d.pocket === "dark") return "dark"
  if (d.battery === null) return "withyou"
  if (d.temp !== null && d.temp >= WARM_AT) return "warm"
  if (d.battery < 25) return "low"
  if (d.battery < 95 && POCKETS[d.pocket].pad) return "charging"
  return "stowed"
}

export const STATUS_LABEL: Record<DeviceStatus, string> = {
  missing: "Not in bag",
  dark: "Off the grid",
  warm: "Cooling",
  low: "Low",
  charging: "Charging",
  stowed: "Stowed",
  withyou: "In the bag",
}

export function minutesTo(d: Device, target = 100) {
  if (d.battery === null) return 0
  return Math.max(0, Math.round((target - d.battery) / (RATE[d.id] || 1)))
}

export function formatMinutes(m: number) {
  if (m <= 0) return "now"
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  const r = m % 60
  return r ? `${h} h ${r} min` : `${h} h`
}

/* Coolest device charges first; a boosted device jumps the line. Warm devices wait. */
export function chargeOrder(devices: Device[]) {
  return devices
    .filter((d) => {
      const s = statusOf(d)
      return s === "charging" || s === "low" || s === "warm"
    })
    .sort((a, b) => {
      const aw = statusOf(a) === "warm" ? 1 : 0
      const bw = statusOf(b) === "warm" ? 1 : 0
      if (aw !== bw) return aw - bw
      if (!!a.boosting !== !!b.boosting) return a.boosting ? -1 : 1
      return (a.temp ?? 0) - (b.temp ?? 0)
    })
}

export interface SceneInfo {
  id: Scene
  time: string
  clock: number
  label: string
  place: string
  blurb: string
}

export const SCENES: SceneInfo[] = [
  { id: "door", time: "7:42", clock: 462, label: "At the door", place: "Home", blurb: "One quiet check before you leave." },
  { id: "move", time: "8:16", clock: 496, label: "On the move", place: "Commute", blurb: "Charging, coolest first. Nothing to do." },
  { id: "library", time: "2:31", clock: 871, label: "Walking away", place: "Library", blurb: "Something stayed behind." },
  { id: "night", time: "11:04", clock: 1384, label: "Night", place: "Home", blurb: "One cable. Everything charges for tomorrow." },
]

export interface CoreState {
  charge: number
  plugged: boolean
  health: number
  cycles: number
  temp: number
  wh: number
}

function pick(kit: Kind[], prefs: Kind[]): Kind | null {
  for (const p of prefs) if (kit.includes(p)) return p
  return null
}

export function lowCandidate(kit: Kind[]) {
  return pick(kit, ["glasses", "earbuds", "watch", "camera", "laptop"])
}
export function missingCandidate(kit: Kind[]) {
  return pick(kit, ["keys", "cards", "drive", "watch"])
}
export function leftBehindCandidate(kit: Kind[]) {
  return pick(kit, ["laptop", "camera", "glasses", "earbuds", "watch"])
}
export function warmCandidate(kit: Kind[]) {
  return pick(kit, ["phone", "laptop", "camera"])
}

export function buildScene(kit: Kind[], scene: Scene): { devices: Record<string, Device>; core: CoreState } {
  const devices: Record<string, Device> = {}
  for (const k of kit) devices[k] = { ...CATALOG[k], inBag: true }

  const core: CoreState = { charge: 82, plugged: false, health: 94, cycles: 212, temp: 29, wh: 96 }

  if (scene === "door") {
    const low = lowCandidate(kit)
    if (low && devices[low].battery !== null) devices[low].battery = 18
    const miss = missingCandidate(kit)
    if (miss) {
      devices[miss].inBag = false
      devices[miss].lastSeen = "With your bag last night, 10:12 pm"
    }
  }

  if (scene === "move") {
    core.charge = 74
    core.temp = 31
    const warm = warmCandidate(kit)
    if (warm) {
      devices[warm].temp = 38
      devices[warm].battery = Math.min(devices[warm].battery ?? 60, 61)
    }
    const low = lowCandidate(kit)
    if (low && devices[low].battery !== null) devices[low].battery = 44
    if (devices.earbuds) devices.earbuds.battery = 86
  }

  if (scene === "library") {
    core.charge = 61
    const left = leftBehindCandidate(kit)
    if (left) {
      devices[left].inBag = false
      devices[left].lastSeen = "Library, 2nd floor · 2 min ago"
    }
    if (devices.phone) devices.phone.battery = 64
    if (devices.glasses) devices.glasses.battery = 71
  }

  if (scene === "night") {
    core.charge = 38
    core.plugged = true
    core.temp = 27
    const nightLevels: Partial<Record<Kind, number>> = {
      phone: 22,
      glasses: 40,
      earbuds: 35,
      laptop: 31,
      watch: 19,
      camera: 55,
    }
    for (const k of kit) {
      const lvl = nightLevels[k]
      if (lvl !== undefined) devices[k].battery = lvl
      if (devices[k].temp !== null) devices[k].temp = (devices[k].temp ?? 28) - 2
    }
  }

  return { devices, core }
}

/* What the door check asks about. Only essentials, only once. */
export function doorIssues(devices: Device[]) {
  return devices.filter((d) => {
    if (!d.essential) return false
    if (!d.inBag) return !d.skipToday && !d.leftOnPurpose
    if (d.boosting) return true
    if (d.battery !== null && d.battery < 25) return !d.takeAnyway
    return false
  })
}

export function clockAt(scene: Scene, plusMinutes: number) {
  const base = SCENES.find((s) => s.id === scene)!.clock
  const t = (base + plusMinutes) % 1440
  const h = Math.floor(t / 60)
  const m = t % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`
}
