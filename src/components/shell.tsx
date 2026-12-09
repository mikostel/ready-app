import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { Backpack, Check, CircleUser, DoorOpen, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { useStore, type Tab } from "@/store"
import { SCENES, doorIssues } from "@/data"
import { ScreenContainerContext } from "@/components/ui/drawer"

/* ---------- Frame context ---------- */

export const FrameContext = React.createContext<{ framed: boolean }>({ framed: true })
export const useFrame = () => React.useContext(FrameContext)

/* Height of the tab bar, so floating actions sit right on top of it */
export function useTabBarHeight() {
  const { framed } = useFrame()
  return framed ? 80 : "calc(54px + max(env(safe-area-inset-bottom, 0px), 8px))"
}

export function useTopInset() {
  const { framed } = useFrame()
  return framed ? 54 : "env(safe-area-inset-top, 0px)"
}

/* ---------- Device frame ---------- */

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  const [el, setEl] = React.useState<HTMLDivElement | null>(null)
  return (
    <div
      className="relative rounded-[62px] bg-neutral-950 p-[11px] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.35),0_30px_60px_-40px_rgba(0,0,0,0.4),inset_0_0_0_1.5px_rgba(255,255,255,0.08)]"
      style={{ width: 393 + 22, height: 852 + 22 }}
    >
      {/* side buttons */}
      <span className="absolute top-[120px] -left-[3px] h-8 w-[3px] rounded-l bg-neutral-800" />
      <span className="absolute top-[180px] -left-[3px] h-14 w-[3px] rounded-l bg-neutral-800" />
      <span className="absolute top-[250px] -left-[3px] h-14 w-[3px] rounded-l bg-neutral-800" />
      <span className="absolute top-[200px] -right-[3px] h-20 w-[3px] rounded-r bg-neutral-800" />
      <div
        ref={setEl}
        className="relative h-full w-full overflow-hidden rounded-[51px] bg-white"
        style={{ transform: "translateZ(0)" }}
      >
        <ScreenContainerContext.Provider value={el}>
          <FrameContext.Provider value={{ framed: true }}>
            {children}
            <StatusBar />
            <div className="pointer-events-none absolute top-[11px] left-1/2 z-[70] h-[36px] w-[124px] -translate-x-1/2 rounded-full bg-black" />
            <div className="pointer-events-none absolute bottom-[8px] left-1/2 z-[70] h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-neutral-950" />
          </FrameContext.Provider>
        </ScreenContainerContext.Provider>
      </div>
    </div>
  )
}

export function FullScreen({ children }: { children: React.ReactNode }) {
  const [el, setEl] = React.useState<HTMLDivElement | null>(null)
  return (
    <div ref={setEl} className="relative h-dvh w-full overflow-hidden bg-white" style={{ transform: "translateZ(0)" }}>
      <ScreenContainerContext.Provider value={el}>
        <FrameContext.Provider value={{ framed: false }}>{children}</FrameContext.Provider>
      </ScreenContainerContext.Provider>
    </div>
  )
}

/* ---------- Status bar (2031, same as ever) ---------- */

function StatusBar() {
  const { state } = useStore()
  const time = state.onboarded ? SCENES.find((s) => s.id === state.scene)!.time : "7:38"
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[60] flex h-[54px] items-center justify-between px-[34px] pt-1.5 text-neutral-950">
      <span className="w-[54px] text-center text-[16px] font-semibold tabular-nums">{time}</span>
      <span className="flex items-center gap-[6px]">
        {/* signal */}
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        {/* wifi */}
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
          <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.1-1.1A10 10 0 0 0 8 .8 10 10 0 0 0 .9 3.7L2 4.8a8.5 8.5 0 0 1 6-2.4Z" />
          <path d="M8 5.6c1.4 0 2.7.5 3.7 1.4l1.1-1.1A7 7 0 0 0 8 4a7 7 0 0 0-4.8 1.9L4.3 7c1-.9 2.3-1.4 3.7-1.4Z" />
          <path d="M8 8.6c.6 0 1.1.2 1.5.6L8 10.8 6.5 9.2c.4-.4.9-.6 1.5-.6Z" />
        </svg>
        {/* battery */}
        <span className="relative ml-0.5 flex h-[12.5px] w-[26px] items-center rounded-[4px] border border-neutral-950/40 p-[1.5px]">
          <span className="h-full rounded-[2px] bg-neutral-950" style={{ width: "78%" }} />
          <span className="absolute -right-[3px] h-[4px] w-[1.5px] rounded-r bg-neutral-950/40" />
        </span>
      </span>
    </div>
  )
}

/* ---------- Screen with iOS-style large title ---------- */

export function Screen({
  eyebrow,
  title,
  accent,
  compactTitle,
  right,
  children,
  className,
}: {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  accent?: React.ReactNode
  compactTitle?: string
  right?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  const [scrolled, setScrolled] = React.useState(false)
  const top = useTopInset()
  return (
    <div
      className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain bg-white"
      onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 64)}
    >
      <div
        className={cn(
          "sticky top-0 z-30 transition-[background-color,border-color] duration-200",
          scrolled ? "border-b border-black/[0.06] bg-white/85 backdrop-blur-xl" : "border-b border-transparent"
        )}
        style={{ paddingTop: top }}
      >
        <div className="relative flex h-11 items-center justify-center px-5">
          <span
            className={cn(
              "text-[16px] font-semibold tracking-tight transition-all duration-200",
              scrolled ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
            )}
          >
            {compactTitle}
          </span>
          {right && <div className="absolute right-4 flex items-center">{right}</div>}
        </div>
      </div>
      <div className={cn("px-5 pb-[124px]", className)}>
        {eyebrow && <div className="mb-1.5 text-[11px] font-medium uppercase tracking-label text-red-500">{eyebrow}</div>}
        <h1 className="text-[36px] leading-[1.02] font-medium tracking-display text-neutral-950">
          {title}
          {accent}
        </h1>
        {children}
      </div>
    </div>
  )
}

/* ---------- Tab bar ---------- */

const TABS: { id: Tab; label: string; icon: typeof DoorOpen }[] = [
  { id: "today", label: "Today", icon: DoorOpen },
  { id: "bag", label: "Bag", icon: Backpack },
  { id: "core", label: "Core", icon: Zap },
  { id: "you", label: "You", icon: CircleUser },
]

export function TabBar() {
  const { state, dispatch } = useStore()
  const { framed } = useFrame()
  const issues = doorIssues(Object.values(state.devices)).length
  const missing = Object.values(state.devices).some((d) => !d.inBag && !d.skipToday && !d.leftOnPurpose)
  return (
    <nav
      className="absolute inset-x-0 bottom-0 z-40 border-t border-black/[0.06] bg-white/85 backdrop-blur-xl"
      style={{ paddingBottom: framed ? 26 : "max(env(safe-area-inset-bottom, 0px), 8px)" }}
    >
      <div className="flex h-[54px] items-stretch">
        {TABS.map((t) => {
          const active = state.tab === t.id
          const dot = t.id === "today" && ((state.scene === "door" && issues > 0) || missing)
          return (
            <button
              key={t.id}
              onClick={() => dispatch({ type: "tab", tab: t.id })}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-[3px] pt-1 transition-colors",
                active ? "text-neutral-950" : "text-neutral-400"
              )}
            >
              <span className="relative">
                <t.icon className="size-[23px]" strokeWidth={active ? 2.1 : 1.7} />
                {dot && <span className="absolute -top-0.5 -right-1 size-2 rounded-full bg-red-400 ring-2 ring-white" />}
              </span>
              <span className="text-[10px] font-medium">{t.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ---------- Notification banner ---------- */

export function NotificationBanner() {
  const { state, dispatch } = useStore()
  const { framed } = useFrame()
  const b = state.banner

  React.useEffect(() => {
    if (!b) return
    const t = setTimeout(() => dispatch({ type: "banner", banner: null }), 9000)
    return () => clearTimeout(t)
  }, [b, dispatch])

  return (
    <AnimatePresence>
      {b && (
        <motion.button
          key={b.id}
          initial={{ y: -140, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -140, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.6, bottom: 0.1 }}
          onDragEnd={(_, info) => {
            if (info.offset.y < -30) dispatch({ type: "banner", banner: null })
          }}
          onClick={() => {
            if (b.opensAlert) dispatch({ type: "alert", open: true })
            else dispatch({ type: "banner", banner: null })
          }}
          className="absolute inset-x-2.5 z-[65] flex items-start gap-3 rounded-[24px] bg-white/80 p-3 text-left shadow-[0_18px_40px_-12px_rgba(0,0,0,0.3)] ring-1 ring-black/5 backdrop-blur-2xl"
          style={{ top: framed ? 52 : "calc(env(safe-area-inset-top, 0px) + 8px)" }}
        >
          <span
            className={cn(
              "flex size-[38px] shrink-0 items-center justify-center rounded-[10px]",
              b.tone === "brand" ? "bg-red-400" : b.tone === "ready" ? "bg-emerald-500" : "bg-neutral-950"
            )}
          >
            <Backpack className="size-5 text-white" strokeWidth={2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between">
              <span className="text-[13px] font-semibold text-neutral-950">{b.title}</span>
              <span className="text-[12px] text-neutral-500">now</span>
            </span>
            <span className="mt-0.5 block text-[13px] leading-snug text-neutral-700">{b.body}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}

/* ---------- Toast ---------- */

export function Toast() {
  const { state, dispatch } = useStore()
  const tabH = useTabBarHeight()
  const t = state.toast
  React.useEffect(() => {
    if (!t) return
    const id = setTimeout(() => dispatch({ type: "toast", text: null }), 2800)
    return () => clearTimeout(id)
  }, [t, dispatch])
  return (
    <AnimatePresence>
      {t && (
        <motion.div
          key={t.id}
          initial={{ y: 20, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 10, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          className="pointer-events-none absolute inset-x-0 z-[45] flex justify-center px-6"
          style={{ bottom: `calc(${typeof tabH === "number" ? `${tabH}px` : tabH} + 24px)` }}
        >
          <span className="flex items-center gap-2 rounded-full bg-neutral-950 px-4 py-2.5 text-[13px] font-medium text-white shadow-lg">
            <Check className="size-4 text-emerald-400" strokeWidth={2.5} />
            {t.text}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
