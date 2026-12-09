import * as React from "react"
import {
  buildScene,
  DEFAULT_KIT,
  KIT_ORDER,
  leftBehindCandidate,
  type CoreState,
  type Device,
  type Kind,
  type Scene,
  WARM_AT,
} from "@/data"

export type Tab = "today" | "bag" | "core" | "you"

export interface Banner {
  id: number
  title: string
  body: string
  tone: "brand" | "ready" | "neutral"
  opensAlert?: boolean
}

export interface Settings {
  doorOnly: boolean
  walkAway: boolean
  beep: boolean
  light: boolean
  darkDevices: boolean
}

export interface AppState {
  onboarded: boolean
  kit: Kind[]
  devices: Record<string, Device>
  core: CoreState
  scene: Scene
  tab: Tab
  settings: Settings
  banner: Banner | null
  alertOpen: boolean
  toast: { id: number; text: string } | null
  checks: number
  nudges: number
}

type Action =
  | { type: "toggleKit"; kind: Kind }
  | { type: "finishOnboarding" }
  | { type: "restart" }
  | { type: "scene"; scene: Scene }
  | { type: "tab"; tab: Tab }
  | { type: "device"; id: string; patch: Partial<Device> }
  | { type: "setting"; key: keyof Settings; value: boolean }
  | { type: "banner"; banner: Omit<Banner, "id"> | null }
  | { type: "alert"; open: boolean }
  | { type: "toast"; text: string | null }
  | { type: "core"; patch: Partial<CoreState> }
  | { type: "headOut" }
  | { type: "applyKit"; kit: Kind[] }
  | { type: "tick" }

function initial(): AppState {
  const { devices, core } = buildScene(DEFAULT_KIT, "door")
  return {
    onboarded: false,
    kit: DEFAULT_KIT,
    devices,
    core,
    scene: "door",
    tab: "today",
    settings: { doorOnly: true, walkAway: true, beep: false, light: true, darkDevices: false },
    banner: null,
    alertOpen: false,
    toast: null,
    checks: 6,
    nudges: 1,
  }
}

let seq = 1

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "toggleKit": {
      const has = state.kit.includes(action.kind)
      const kit = KIT_ORDER.filter((k) =>
        k === action.kind ? !has : state.kit.includes(k)
      )
      return { ...state, kit }
    }
    case "finishOnboarding": {
      const { devices, core } = buildScene(state.kit, "door")
      return { ...state, onboarded: true, devices, core, scene: "door", tab: "today" }
    }
    case "restart":
      return initial()
    case "scene": {
      const { devices, core } = buildScene(state.kit, action.scene)
      let banner: Banner | null = null
      if (action.scene === "library" && state.settings.walkAway) {
        const left = leftBehindCandidate(state.kit)
        if (left) {
          banner = {
            id: seq++,
            title: `${devices[left].name} left behind`,
            body: "It isn’t in your bag. Last with you at the library, 2 min ago.",
            tone: "brand",
            opensAlert: true,
          }
        }
      }
      return {
        ...state,
        devices,
        core,
        scene: action.scene,
        tab: "today",
        banner,
        alertOpen: false,
        nudges: banner ? state.nudges + 1 : state.nudges,
      }
    }
    case "headOut": {
      const { devices, core } = buildScene(state.kit, "move")
      // Anything the person chose to leave stays out of the bag on the move
      for (const d of Object.values(state.devices)) {
        if (!d.inBag && devices[d.id]) {
          devices[d.id].inBag = false
          devices[d.id].skipToday = true
          devices[d.id].lastSeen = "Left at home, by choice"
        }
      }
      return {
        ...state,
        devices,
        core,
        scene: "move",
        tab: "today",
        checks: state.checks + 1,
        toast: { id: seq++, text: "Have a good day. The bag has it from here." },
      }
    }
    case "applyKit": {
      const kit = KIT_ORDER.filter((k) => action.kit.includes(k))
      const { devices, core } = buildScene(kit, state.scene)
      return { ...state, kit, devices, core, toast: { id: seq++, text: "Kit updated" } }
    }
    case "tick": {
      // Time passes on the move and overnight: things charge, warm things cool.
      if (state.scene !== "move" && state.scene !== "night") return state
      const devices = { ...state.devices }
      let changed = false
      for (const d of Object.values(devices)) {
        if (!d.inBag || d.battery === null || d.pocket === "dark") continue
        let { battery, temp } = d
        if (temp !== null && temp >= WARM_AT) {
          temp = Math.max(34, +(temp - 0.5).toFixed(1))
        } else if (battery < 100) {
          battery = Math.min(100, battery + (state.scene === "night" ? 1 : 0.5))
        }
        if (battery !== d.battery || temp !== d.temp) {
          devices[d.id] = { ...d, battery, temp }
          changed = true
        }
      }
      const core = { ...state.core }
      if (state.scene === "night" && core.charge < 100) {
        core.charge = Math.min(100, core.charge + 1)
        changed = true
      }
      return changed ? { ...state, devices, core } : state
    }
    case "tab":
      return { ...state, tab: action.tab }
    case "device": {
      const cur = state.devices[action.id]
      if (!cur) return state
      return { ...state, devices: { ...state.devices, [action.id]: { ...cur, ...action.patch } } }
    }
    case "setting":
      return { ...state, settings: { ...state.settings, [action.key]: action.value } }
    case "banner":
      return { ...state, banner: action.banner ? { ...action.banner, id: seq++ } : null }
    case "alert":
      return { ...state, alertOpen: action.open, banner: action.open ? null : state.banner }
    case "toast":
      return { ...state, toast: action.text ? { id: seq++, text: action.text } : null }
    case "core":
      return { ...state, core: { ...state.core, ...action.patch } }
  }
}

const Ctx = React.createContext<{ state: AppState; dispatch: React.Dispatch<Action> } | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reducer, undefined, initial)
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error("useStore outside provider")
  return ctx
}

export function useDevices() {
  const { state } = useStore()
  return KIT_ORDER.filter((k) => state.devices[k]).map((k) => state.devices[k])
}
