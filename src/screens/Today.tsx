import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { Bell, Footprints, Moon, Plug, Thermometer, Volume2, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Screen, useTabBarHeight } from "@/components/shell"
import { BagGlyph, BatteryRing, DeviceIcon, KIND_ICON, SectionLabel, type LightState } from "@/components/kit"
import { cn } from "@/lib/utils"
import { useDevices, useStore } from "@/store"
import {
  chargeOrder,
  clockAt,
  doorIssues,
  formatMinutes,
  leftBehindCandidate,
  minutesTo,
  STATUS_LABEL,
  statusOf,
  type Device,
} from "@/data"
import { Callout, DeviceSheet, LeaveSheet, pct } from "@/screens/sheets"

export function Today() {
  const { state } = useStore()
  const [sheet, setSheet] = React.useState<string | null>(null)
  const open = (id: string) => setSheet(id)

  return (
    <>
      {state.scene === "door" && <DoorCheck onOpen={open} />}
      {state.scene === "move" && <OnTheMove onOpen={open} />}
      {state.scene === "library" && <Library onOpen={open} />}
      {state.scene === "night" && <Night onOpen={open} />}
      <DeviceSheet id={sheet} onClose={() => setSheet(null)} />
    </>
  )
}

/* ---------- Hero ---------- */

function Hero({
  light,
  headline,
  sub,
  className,
  children,
}: {
  light: LightState
  headline: React.ReactNode
  sub: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div className={cn("mt-5 rounded-[28px] bg-neutral-100 p-5", className)}>
      <div className="flex items-center gap-5">
        <motion.div key={light} initial={{ scale: 0.94, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
          <BagGlyph light={light} size={82} />
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className="text-[22px] leading-[1.1] font-medium tracking-tight">{headline}</div>
          <div className="mt-1.5 text-[13px] leading-snug text-neutral-500">{sub}</div>
        </div>
      </div>
      {children}
    </div>
  )
}

/* ---------- Packed grid ---------- */

function PackedGrid({ devices, onOpen }: { devices: Device[]; onOpen: (id: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {devices.map((d) => {
        const s = statusOf(d)
        const Icon = KIND_ICON[d.id]
        return (
          <motion.button
            layout
            key={d.id}
            onClick={() => onOpen(d.id)}
            className="flex flex-col items-center gap-2 rounded-[20px] bg-neutral-100 px-2 pt-3.5 pb-3 transition-transform active:scale-[0.96]"
          >
            {d.battery !== null && s !== "dark" && s !== "missing" ? (
              <BatteryRing value={pct(d)} size={46} stroke={3} tone={s === "warm" ? "attend" : undefined}>
                <Icon className="size-[18px]" strokeWidth={1.75} />
              </BatteryRing>
            ) : (
              <DeviceIcon device={d} size={46} />
            )}
            <div className="text-center">
              <div className="text-[13px] font-medium leading-tight">{d.name}</div>
              <div
                className={cn(
                  "text-[11px] tabular-nums",
                  s === "missing" ? "text-red-500" : s === "warm" || s === "low" ? "text-amber-600" : "text-neutral-500"
                )}
              >
                {d.battery !== null && s !== "dark" && s !== "missing" ? `${pct(d)}%` : STATUS_LABEL[s]}
              </div>
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}

/* ---------- Charge order list (deck-style coral numerals) ---------- */

function ChargeList({ devices, scene, onOpen }: { devices: Device[]; scene: Parameters<typeof clockAt>[0]; onOpen: (id: string) => void }) {
  const order = chargeOrder(devices)
  if (order.length === 0)
    return <div className="rounded-[20px] bg-neutral-100 px-4 py-5 text-center text-[14px] text-neutral-500">Everything’s charged.</div>
  return (
    <div className="overflow-hidden rounded-[20px] bg-neutral-100">
      {order.map((d, i) => {
        const s = statusOf(d)
        return (
          <button
            key={d.id}
            onClick={() => onOpen(d.id)}
            className="flex w-full items-center gap-3 border-t border-black/[0.06] px-4 py-3 text-left first:border-t-0 active:bg-neutral-200/60"
          >
            <span className={cn("w-5 text-[17px] font-medium tabular-nums", s === "warm" ? "text-neutral-300" : "text-red-400")}>{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between">
                <span className="text-[15px] font-medium">{d.name}</span>
                <span className="text-[13px] tabular-nums text-neutral-500">{pct(d)}%</span>
              </div>
              <Progress
                value={pct(d)}
                className="mt-1.5 h-1 bg-neutral-200"
                indicatorClassName={s === "warm" ? "bg-amber-500" : s === "low" ? "bg-amber-500" : "bg-neutral-950"}
              />
              <div className="mt-1 text-[11px] text-neutral-500">
                {s === "warm" ? `${Math.round(d.temp ?? 0)}° · waits until it cools` : `${Math.round(d.temp ?? 0)}° · full by ${clockAt(scene, minutesTo(d))}`}
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}

/* ====================================================================== */
/* 7:42 am · At the door                                                   */
/* ====================================================================== */

function DoorCheck({ onOpen }: { onOpen: (id: string) => void }) {
  const { dispatch } = useStore()
  const tabH = useTabBarHeight()
  const devices = useDevices()
  const issues = doorIssues(devices)
  const [leaveOpen, setLeaveOpen] = React.useState(false)
  const ready = issues.length === 0
  const packed = devices.filter((d) => !issues.includes(d))

  return (
    <>
      <Screen
        eyebrow="Wednesday · Front door"
        compactTitle="Ready to go?"
        title="Ready to go"
        accent={<span className={ready ? "text-emerald-500" : "text-red-400"}>{ready ? "." : "?"}</span>}
        className="pb-[200px]"
      >
        <Hero
          light={ready ? "ready" : "attend"}
          headline={
            ready ? (
              <>Everything’s in.<br /><span className="text-neutral-400">Just go.</span></>
            ) : (
              <>
                {issues.length === 1 ? "One thing" : `${issues.length === 2 ? "Two" : issues.length} things`}
                <br />
                <span className="text-neutral-400">need{issues.length === 1 ? "s" : ""} you.</span>
              </>
            )
          }
          sub={ready ? "Status light: green." : "Status light: amber. Nothing else will ping you today."}
        />

        <AnimatePresence initial={false}>
          {issues.length > 0 && (
            <motion.div key="needs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="mt-6">
              <SectionLabel tone="brand">Needs you</SectionLabel>
              <div className="space-y-2">
                <AnimatePresence initial={false}>
                  {issues.map((d) => (
                    <motion.div
                      key={d.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 60, transition: { duration: 0.25 } }}
                    >
                      <IssueCard d={d} onOpen={onOpen} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6">
          <SectionLabel>In the bag · {packed.filter((d) => d.inBag).length}</SectionLabel>
          <PackedGrid devices={packed} onOpen={onOpen} />
        </div>
      </Screen>

      {/* Floating door action */}
      <div
        className="pointer-events-none absolute inset-x-0 z-30 bg-gradient-to-t from-white via-white/95 to-transparent px-5 pt-8 pb-3"
        style={{ bottom: tabH }}
      >
        <Button
          size="lg"
          className="pointer-events-auto w-full"
          onClick={() => {
            if (ready) dispatch({ type: "headOut" })
            else setLeaveOpen(true)
          }}
        >
          <Footprints className="size-[18px]" />
          {ready ? "Head out" : "Head out anyway"}
        </Button>
      </div>

      <LeaveSheet open={leaveOpen} onOpenChange={setLeaveOpen} issues={issues} />
    </>
  )
}

function IssueCard({ d, onOpen }: { d: Device; onOpen: (id: string) => void }) {
  const { dispatch } = useStore()
  const missing = !d.inBag
  const timer = React.useRef<number | null>(null)

  React.useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current)
  }, [])

  const boost = () => {
    dispatch({ type: "device", id: d.id, patch: { boosting: true } })
    let b = d.battery ?? 0
    timer.current = window.setInterval(() => {
      b = Math.min(46, b + 1)
      dispatch({ type: "device", id: d.id, patch: { battery: b } })
      if (b >= 46) {
        if (timer.current) window.clearInterval(timer.current)
        dispatch({ type: "device", id: d.id, patch: { boosting: false } })
        dispatch({ type: "toast", text: `${d.name} at 46%. Enough for the morning.` })
      }
    }, 90)
  }

  return (
    <div className={cn("rounded-[22px] p-4", missing ? "bg-red-50" : "bg-amber-50")}>
      <button className="flex w-full items-center gap-3 text-left" onClick={() => onOpen(d.id)}>
        <DeviceIcon device={d} size={44} className={missing ? "bg-white" : "bg-white"} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-[17px] font-medium">{d.name}</span>
            <span className={cn("text-[13px] font-medium tabular-nums", missing ? "text-red-500" : "text-amber-700")}>
              {missing ? "Missing" : `${pct(d)}%`}
            </span>
          </div>
          <div className="mt-0.5 text-[13px] leading-snug text-neutral-600">
            {missing
              ? d.id === "keys"
                ? "Not on the key clip."
                : "Not in its pocket."
              : d.boosting
                ? `Boosting. First in line, ${formatMinutes(Math.max(1, Math.round((46 - pct(d)) / 3)))} to go.`
                : "Low. Boost it now and it’s at 46% in 10 min."}
          </div>
        </div>
      </button>

      {!missing && d.boosting && (
        <Progress value={(pct(d) / 46) * 100} className="mt-3 h-1.5 bg-amber-100" indicatorClassName="bg-amber-500 duration-100" />
      )}

      {!d.boosting && (
        <div className="mt-3 flex gap-2">
          {missing ? (
            <>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => {
                  dispatch({ type: "device", id: d.id, patch: { inBag: true, lastSeen: undefined } })
                  dispatch({ type: "toast", text: `${d.name} ${d.id === "keys" ? "clipped in" : "in the bag"}` })
                }}
              >
                {d.id === "keys" ? "Clipped in" : "Packed it"}
              </Button>
              {d.network && (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-transparent bg-white"
                  onClick={() => dispatch({ type: "toast", text: `Ringing your ${d.name.toLowerCase()}` })}
                >
                  <Volume2 /> Ring
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="text-neutral-500 hover:bg-transparent"
                onClick={() => dispatch({ type: "device", id: d.id, patch: { skipToday: true } })}
              >
                Not today
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" className="flex-1" onClick={boost}>
                <Zap /> Boost
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-transparent bg-white"
                onClick={() => dispatch({ type: "device", id: d.id, patch: { takeAnyway: true } })}
              >
                Take it as is
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/* ====================================================================== */
/* 8:16 am · On the move                                                   */
/* ====================================================================== */

function OnTheMove({ onOpen }: { onOpen: (id: string) => void }) {
  const { state } = useStore()
  const devices = useDevices()
  const withYou = devices.filter((d) => d.inBag)
  const warm = devices.find((d) => statusOf(d) === "warm")
  const stayed = devices.filter((d) => !d.inBag)

  return (
    <Screen eyebrow="On the move · Commute" compactTitle="On the move" title="All with you" accent={<span className="text-emerald-500">.</span>}>
      <Hero
        light="ready"
        headline={
          <>
            {withYou.length} of {devices.length}
            <br />
            <span className="text-neutral-400">in the bag.</span>
          </>
        }
        sub={`Charging from the core · ${state.core.charge}%${stayed.length ? ` · ${stayed.map((d) => d.name).join(", ")} stayed home` : ""}`}
      />

      <AnimatePresence>
        {warm && (
          <motion.div key="warm" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden">
            <Callout tone="attend" icon={<Thermometer className="size-4" />} title={`${warm.name} is warm · ${Math.round(warm.temp ?? 0)}°`}>
              Charging paused until it cools. The cooler things go first, so nothing gets hot in the bag.
            </Callout>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6">
        <SectionLabel>Charging now · coolest first</SectionLabel>
        <ChargeList devices={devices} scene={state.scene} onOpen={onOpen} />
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-[20px] border border-neutral-200 p-4">
        <Bell className="mt-0.5 size-4 shrink-0 text-neutral-400" />
        <p className="text-[13px] leading-snug text-neutral-500">
          No alerts while you’re out, unless you walk away from something. That’s the deal.
        </p>
      </div>
    </Screen>
  )
}

/* ====================================================================== */
/* 2:31 pm · Walking away from the library                                 */
/* ====================================================================== */

function Library({ onOpen }: { onOpen: (id: string) => void }) {
  const { state, dispatch } = useStore()
  const devices = useDevices()
  const leftId = leftBehindCandidate(state.kit)
  const left = leftId ? state.devices[leftId] : null
  const stillLeft = left && !left.inBag && !left.leftOnPurpose

  return (
    <Screen
      eyebrow="Library · Leaving"
      compactTitle={stillLeft ? `${left!.name} left behind` : "All with you"}
      title={stillLeft ? `${left!.name} left behind` : "All with you"}
      accent={<span className={stillLeft ? "text-red-400" : "text-emerald-500"}>.</span>}
    >
      {stillLeft ? (
        <Hero
          light="attend"
          className="bg-red-50"
          headline={
            <>
              Last with you
              <br />
              <span className="text-neutral-500">2 min ago.</span>
            </>
          }
          sub="Library, 2nd floor. About 140 m behind you."
        >
          <div className="mt-4 flex gap-2">
            <Button className="flex-1" onClick={() => dispatch({ type: "alert", open: true })}>
              Find it
            </Button>
            <Button
              variant="outline"
              className="border-transparent bg-white"
              onClick={() => {
                dispatch({ type: "device", id: left!.id, patch: { inBag: true, lastSeen: undefined } })
                dispatch({ type: "toast", text: `${left!.name} is back in the bag` })
              }}
            >
              Got it
            </Button>
          </div>
        </Hero>
      ) : (
        <Hero
          light="ready"
          headline={
            <>
              Nothing left
              <br />
              <span className="text-neutral-400">behind.</span>
            </>
          }
          sub={left?.leftOnPurpose ? `${left.name} stays at the library, on purpose. We won’t bring it up again.` : "Status light: green."}
        />
      )}

      <div className="mt-6">
        <SectionLabel>Your kit</SectionLabel>
        <PackedGrid devices={devices} onOpen={onOpen} />
      </div>

      {!state.settings.walkAway && (
        <p className="mt-4 text-[12px] text-neutral-500">Walk-away alerts are off. Turn them on in You.</p>
      )}
    </Screen>
  )
}

/* ====================================================================== */
/* 11:04 pm · Night                                                        */
/* ====================================================================== */

function Night({ onOpen }: { onOpen: (id: string) => void }) {
  const { state } = useStore()
  const devices = useDevices()
  const order = chargeOrder(devices)
  const last = order.reduce((m, d) => Math.max(m, minutesTo(d)), 0)
  const coreLeft = Math.round(((100 - state.core.charge) / 100) * 150)

  return (
    <Screen eyebrow="Night · Home" compactTitle="Charging for tomorrow" title="Charging for tomorrow" accent={<span className="text-red-400">.</span>}>
      <div className="mt-5 rounded-[28px] bg-neutral-950 p-5 text-white">
        <div className="flex items-center gap-2 text-[13px] text-neutral-400">
          <Plug className="size-4" /> One cable · USB-C 65 W
        </div>
        <div className="mt-3 text-[30px] leading-[1.05] font-medium tracking-display">
          Everything full
          <br />
          <span className="text-red-400">by {clockAt("night", Math.max(last, coreLeft))}.</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-white/[0.08] px-3.5 py-3">
            <div className="text-[11px] uppercase tracking-label text-neutral-400">Core</div>
            <div className="mt-1 text-[20px] font-medium tabular-nums">{state.core.charge}%</div>
          </div>
          <div className="rounded-2xl bg-white/[0.08] px-3.5 py-3">
            <div className="text-[11px] uppercase tracking-label text-neutral-400">Status light</div>
            <div className="mt-1 flex items-center gap-1.5 text-[20px] font-medium">
              <Moon className="size-4" /> Off
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <SectionLabel>Charge order · coolest first</SectionLabel>
        <ChargeList devices={devices} scene="night" onOpen={onOpen} />
      </div>

      <div className="mt-6 rounded-[20px] bg-neutral-100 p-4">
        <div className="text-[11px] font-medium uppercase tracking-label text-neutral-500">Tomorrow at the door</div>
        <div className="mt-1 text-[17px] font-medium">Nothing to do, so far.</div>
      </div>
    </Screen>
  )
}
