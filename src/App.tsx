import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"
import { StoreProvider, useStore } from "@/store"
import { SCENES } from "@/data"
import { FullScreen, NotificationBanner, PhoneFrame, TabBar, Toast } from "@/components/shell"
import { Onboarding } from "@/screens/Onboarding"
import { Today } from "@/screens/Today"
import { Bag } from "@/screens/Bag"
import { Core } from "@/screens/Core"
import { You } from "@/screens/You"
import { AlertSheet } from "@/screens/sheets"

function useViewport() {
  const get = () => ({ w: window.innerWidth, h: window.innerHeight })
  const [v, setV] = React.useState(get)
  React.useEffect(() => {
    const on = () => setV(get())
    window.addEventListener("resize", on)
    return () => window.removeEventListener("resize", on)
  }, [])
  return v
}

function AppScreens() {
  const { state, dispatch } = useStore()

  // Time passes on the move and overnight
  React.useEffect(() => {
    if (!state.onboarded) return
    if (state.scene !== "move" && state.scene !== "night") return
    const t = setInterval(() => dispatch({ type: "tick" }), 1400)
    return () => clearInterval(t)
  }, [state.scene, state.onboarded, dispatch])

  if (!state.onboarded) return <Onboarding />

  return (
    <>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={state.tab + state.scene}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="absolute inset-0"
        >
          {state.tab === "today" && <Today />}
          {state.tab === "bag" && <Bag />}
          {state.tab === "core" && <Core />}
          {state.tab === "you" && <You />}
        </motion.div>
      </AnimatePresence>
      <TabBar />
      <Toast />
      <NotificationBanner />
      <AlertSheet />
    </>
  )
}

/* Presenter panel beside the phone on large screens */
function MomentsPanel() {
  const { state, dispatch } = useStore()
  return (
    <aside className="flex w-[340px] shrink-0 flex-col">
      <div className="text-[11px] font-medium uppercase tracking-label text-red-500">Herschel Ready · App prototype</div>
      <h1 className="mt-3 text-[40px] leading-[1.02] font-medium tracking-display text-neutral-950">
        What you carry <span className="text-red-400">takes care of</span> what’s inside it.
      </h1>
      <p className="mt-4 text-[15px] leading-snug text-neutral-500">
        The Herschel app in 2031. Tap through it like the real thing, or jump to a moment in the day.
      </p>

      <div className="mt-8 text-[11px] font-medium uppercase tracking-label text-neutral-500">Moments</div>
      <div className="mt-3 space-y-1.5">
        {SCENES.map((s) => {
          const active = state.onboarded && state.scene === s.id
          return (
            <button
              key={s.id}
              onClick={() => {
                if (!state.onboarded) dispatch({ type: "finishOnboarding" })
                dispatch({ type: "scene", scene: s.id })
              }}
              className={cn(
                "flex w-full items-start gap-4 rounded-2xl px-4 py-3 text-left transition-colors",
                active ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]" : "hover:bg-white/60"
              )}
            >
              <span className={cn("w-11 pt-0.5 text-[14px] font-medium tabular-nums", active ? "text-red-400" : "text-neutral-400")}>{s.time}</span>
              <span className="flex-1">
                <span className="block text-[15px] font-medium text-neutral-950">{s.label}</span>
                <span className="block text-[13px] leading-snug text-neutral-500">{s.blurb}</span>
              </span>
            </button>
          )
        })}
      </div>

      <button
        onClick={() => dispatch({ type: "restart" })}
        className="mt-4 flex items-center gap-2 self-start rounded-full px-4 py-2 text-[13px] font-medium text-neutral-500 transition-colors hover:bg-white/60 hover:text-neutral-950"
      >
        <RotateCcw className="size-3.5" /> Start over from pairing
      </button>

      <div className="mt-auto flex items-center gap-4 pt-10 text-[12px] text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-3 rounded-full bg-emerald-500" /> Ready
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-3 rounded-full bg-amber-500" /> Something’s missing
        </span>
      </div>
      <div className="mt-3 text-[11px] leading-snug text-neutral-400">
        PRIN550 · Group 4 · A speculative concept for Herschel Supply Co. Not a real product.
      </div>
    </aside>
  )
}

function Stage() {
  const { w, h } = useViewport()
  const framed = w >= 640
  const withPanel = w >= 1080
  const scale = Math.min(1, (h - 40) / 874, (w - (withPanel ? 420 : 32)) / 415)

  if (!framed) {
    return (
      <FullScreen>
        <AppScreens />
      </FullScreen>
    )
  }

  return (
    <div className="flex min-h-full items-center justify-center gap-16 px-8 py-5">
      {withPanel && (
        <div className="flex self-stretch py-6" style={{ maxHeight: 874 * scale + 40 }}>
          <MomentsPanel />
        </div>
      )}
      <div style={{ width: 415 * scale, height: 874 * scale }} className="shrink-0">
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <PhoneFrame>
            <AppScreens />
          </PhoneFrame>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Stage />
    </StoreProvider>
  )
}
