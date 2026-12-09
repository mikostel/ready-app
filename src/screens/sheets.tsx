import * as React from "react"
import {
  BookOpen,
  Check,
  EyeOff,
  Leaf,
  Lock,
  MapPin,
  Package,
  Plane,
  Recycle,
  ShieldCheck,
  Thermometer,
  Volume2,
  Wrench,
  Zap,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { BatteryRing, DeviceIcon, Group, KIND_ICON, Row, SectionLabel, Stat } from "@/components/kit"
import { cn } from "@/lib/utils"
import { useStore } from "@/store"
import {
  CATALOG,
  chargeOrder,
  clockAt,
  formatMinutes,
  KIT_ORDER,
  leftBehindCandidate,
  minutesTo,
  POCKETS,
  STATUS_LABEL,
  statusOf,
  WATTS,
  type Device,
  type Kind,
} from "@/data"

export const pct = (d: Device) => Math.round(d.battery ?? 0)

/* ====================================================================== */
/* Device detail                                                           */
/* ====================================================================== */

export function DeviceSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { state, dispatch } = useStore()
  const [lastId, setLastId] = React.useState<string | null>(id)
  if (id && id !== lastId) setLastId(id)
  const d = lastId ? state.devices[lastId] : null
  const open = !!id && !!state.devices[id]

  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent>{d && <DeviceDetail d={d} onClose={onClose} dispatch={dispatch} />}</DrawerContent>
    </Drawer>
  )
}

function DeviceDetail({
  d,
  onClose,
  dispatch,
}: {
  d: Device
  onClose: () => void
  dispatch: ReturnType<typeof useStore>["dispatch"]
}) {
  const { state } = useStore()
  const s = statusOf(d)
  const order = chargeOrder(Object.values(state.devices))
  const pos = order.findIndex((x) => x.id === d.id)
  const pocket = POCKETS[d.pocket]

  const badge =
    s === "missing" ? "brand" : s === "low" || s === "warm" ? "attend" : s === "dark" ? "dark" : s === "stowed" ? "ready" : "secondary"

  return (
    <div className="no-scrollbar overflow-y-auto">
      <DrawerHeader className="flex-row items-center gap-3.5">
        <DeviceIcon device={d} size={52} />
        <div className="min-w-0 flex-1">
          <DrawerTitle>{d.name}</DrawerTitle>
          <DrawerDescription className="text-[13px]">
            {pocket.name}
            {d.network ? ` · ${d.network}` : ""}
          </DrawerDescription>
        </div>
        <Badge variant={badge}>{STATUS_LABEL[s]}</Badge>
      </DrawerHeader>

      <div className="space-y-4 px-5 pt-2">
        {d.battery !== null && d.inBag && (
          <div>
            <div className="flex items-end justify-between">
              <span className="text-[56px] leading-none font-medium tracking-display tabular-nums">
                {pct(d)}
                <span className="text-[28px] text-neutral-400">%</span>
              </span>
              <span className="pb-1.5 text-right text-[13px] text-neutral-500">
                {s === "warm"
                  ? "Paused while it cools"
                  : s === "stowed"
                    ? "Charged and resting"
                    : `Full by ${clockAt(state.scene, minutesTo(d))}`}
              </span>
            </div>
            <Progress
              value={pct(d)}
              className="mt-3 h-2"
              indicatorClassName={cn(
                s === "low" || s === "warm" ? "bg-amber-500" : s === "stowed" ? "bg-emerald-500" : "bg-neutral-950"
              )}
            />
          </div>
        )}

        {s === "missing" && (
          <Callout tone="brand" icon={<MapPin className="size-4" />} title="Not in the bag">
            {d.lastSeen ?? "Last seen with your bag."} We only bring it up at the door, or if you walk away from it.
          </Callout>
        )}
        {s === "warm" && (
          <Callout tone="attend" icon={<Thermometer className="size-4" />} title={`Warm, so it waits · ${Math.round(d.temp ?? 0)}°`}>
            The thermal layer paused charging until it drops under 35°. Cooler devices go first. Nothing gets hot in a soft bag.
          </Callout>
        )}
        {s === "dark" && (
          <Callout tone="dark" icon={<EyeOff className="size-4" />} title="Off the grid">
            Nothing in the dark pocket can send or receive, including Find My. Your bag’s own tracker sits outside it, so the bag stays findable.
          </Callout>
        )}

        {d.battery !== null && d.inBag && s !== "dark" && (
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Temp" value={`${Math.round(d.temp ?? 0)}°`} sub={s === "warm" ? "Cooling" : "Cool"} />
            <Stat
              label="Charging"
              value={s === "stowed" ? "Off" : s === "warm" ? "Paused" : `${WATTS[d.id]} W`}
              sub={pocket.pad ? "Pad in pocket" : "No pad"}
            />
            <Stat label="In line" value={pos >= 0 ? `#${pos + 1}` : "Done"} sub="Coolest first" />
            <Stat
              label="Full in"
              value={s === "stowed" ? "Full" : formatMinutes(minutesTo(d))}
              sub={s === "warm" ? "After it cools" : "From the core"}
            />
          </div>
        )}

        <Group>
          <Row
            title="Part of the door check"
            subtitle="Ask about it when I leave"
            right={
              <Switch
                checked={d.essential}
                onCheckedChange={(v) => dispatch({ type: "device", id: d.id, patch: { essential: v } })}
              />
            }
          />
          {d.network && s !== "dark" && (
            <Row
              title={`Play a sound`}
              subtitle={`Through ${d.network}`}
              right={
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-white"
                  onClick={() => dispatch({ type: "toast", text: `Playing a sound on ${d.name}` })}
                >
                  <Volume2 /> Play
                </Button>
              }
            />
          )}
        </Group>
      </div>

      <DrawerFooter>
        {s === "missing" ? (
          <Button
            size="lg"
            onClick={() => {
              dispatch({ type: "device", id: d.id, patch: { inBag: true, lastSeen: undefined } })
              dispatch({ type: "toast", text: `${d.name} is back in the bag` })
              onClose()
            }}
          >
            It’s back in the bag
          </Button>
        ) : (
          <Button size="lg" variant="secondary" onClick={onClose}>
            Done
          </Button>
        )}
      </DrawerFooter>
    </div>
  )
}

function Callout({
  tone,
  icon,
  title,
  children,
}: {
  tone: "brand" | "attend" | "dark" | "ready" | "muted"
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  const cls = {
    brand: "bg-red-50 text-red-500",
    attend: "bg-amber-50 text-amber-700",
    dark: "bg-neutral-950 text-white",
    ready: "bg-emerald-50 text-emerald-700",
    muted: "bg-neutral-100 text-neutral-900",
  }[tone]
  return (
    <div className={cn("rounded-[20px] p-4", cls)}>
      <div className="flex items-center gap-2 text-[14px] font-semibold">
        {icon}
        {title}
      </div>
      <p className={cn("mt-1 text-[13px] leading-snug", tone === "dark" ? "text-neutral-300" : "text-neutral-700")}>{children}</p>
    </div>
  )
}
export { Callout }

/* ====================================================================== */
/* Walk-away alert (deck screen 3)                                         */
/* ====================================================================== */

export function AlertSheet() {
  const { state, dispatch } = useStore()
  const leftId = leftBehindCandidate(state.kit)
  const d = leftId ? state.devices[leftId] : null
  const close = () => dispatch({ type: "alert", open: false })
  const Icon = d ? KIND_ICON[d.id] : null

  return (
    <Drawer open={state.alertOpen && !!d} onOpenChange={(o) => !o && close()}>
      <DrawerContent>
        {d && Icon && (
          <>
            <DrawerHeader className="items-start pt-5">
              <span className="relative mb-3 flex size-14 items-center justify-center rounded-full bg-red-400 text-white">
                <span className="absolute inset-0 rounded-full bg-red-400 animate-ready-ring" />
                <Icon className="relative size-6" strokeWidth={1.9} />
              </span>
              <DrawerTitle className="text-[28px] font-medium tracking-display leading-tight">
                {d.name} left behind.
              </DrawerTitle>
              <DrawerDescription>It was in your bag until 2 minutes ago.</DrawerDescription>
            </DrawerHeader>

            <div className="px-5 pt-1">
              <WhereCard name={d.name} />
            </div>

            <DrawerFooter className="pt-4">
              <Button size="lg" onClick={() => dispatch({ type: "toast", text: `Playing a sound on ${d.name}` })}>
                <Volume2 className="size-[18px]" /> Play a sound
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => {
                  dispatch({ type: "device", id: d.id, patch: { inBag: true, lastSeen: undefined } })
                  dispatch({ type: "toast", text: `${d.name} is back in the bag` })
                  close()
                }}
              >
                Got it, it’s back
              </Button>
              <Button
                variant="ghost"
                className="text-neutral-500"
                onClick={() => {
                  dispatch({ type: "device", id: d.id, patch: { leftOnPurpose: true } })
                  dispatch({ type: "toast", text: "Okay. We won’t mention it again today." })
                  close()
                }}
              >
                I left it on purpose
              </Button>
              <p className="text-center text-[11px] text-neutral-400">Seen through {d.network ?? "Find My"}. Location stays on this phone.</p>
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}

function WhereCard({ name }: { name: string }) {
  return (
    <div className="overflow-hidden rounded-[20px] bg-neutral-100">
      <svg viewBox="0 0 340 150" className="block w-full">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#e5e5e5" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="340" height="150" fill="url(#grid)" />
        {/* building blocks */}
        <rect x="26" y="22" width="120" height="70" rx="10" fill="#fff" stroke="#e5e5e5" />
        <rect x="196" y="74" width="110" height="56" rx="10" fill="#fff" stroke="#e5e5e5" />
        <path d="M0 112 H180 Q196 112 196 96 V0" stroke="#fff" strokeWidth="12" fill="none" />
        {/* path between */}
        <path d="M86 58 C 140 58, 200 40, 262 104" stroke="#a1a1a1" strokeWidth="2" strokeDasharray="4 5" fill="none" />
        {/* the thing */}
        <circle cx="86" cy="58" r="16" fill="#ff6467" opacity="0.18" />
        <circle cx="86" cy="58" r="7" fill="#ff6467" stroke="#fff" strokeWidth="2.5" />
        {/* you */}
        <circle cx="262" cy="104" r="7" fill="#0a0a0a" stroke="#fff" strokeWidth="2.5" />
      </svg>
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <div className="text-[14px] font-semibold">{name} · Library, 2nd floor</div>
          <div className="text-[12px] text-neutral-500">About 140 m behind you</div>
        </div>
        <span className="text-[12px] font-medium text-red-500">2 min ago</span>
      </div>
    </div>
  )
}

/* ====================================================================== */
/* Leave anyway? (door check, once)                                        */
/* ====================================================================== */

export function LeaveSheet({ open, onOpenChange, issues }: { open: boolean; onOpenChange: (o: boolean) => void; issues: Device[] }) {
  const { dispatch } = useStore()
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="pt-5">
          <DrawerTitle className="text-[26px] font-medium tracking-display">Go without sorting these?</DrawerTitle>
          <DrawerDescription>Totally fine. We’ll only ask this once.</DrawerDescription>
        </DrawerHeader>
        <div className="px-5 pt-2">
          <Group>
            {issues.map((d) => (
              <Row
                key={d.id}
                icon={<DeviceIcon device={d} size={36} />}
                title={d.name}
                subtitle={!d.inBag ? "Staying home" : `Going at ${pct(d)}%`}
              />
            ))}
          </Group>
        </div>
        <DrawerFooter>
          <Button
            size="lg"
            onClick={() => {
              for (const d of issues) {
                dispatch({ type: "device", id: d.id, patch: d.inBag ? { takeAnyway: true } : { skipToday: true } })
              }
              onOpenChange(false)
              setTimeout(() => dispatch({ type: "headOut" }), 250)
            }}
          >
            Go anyway
          </Button>
          <Button size="lg" variant="secondary" onClick={() => onOpenChange(false)}>
            Wait, let me sort it
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

/* ====================================================================== */
/* Kit editor                                                              */
/* ====================================================================== */

export function KitPicker({ value, onToggle }: { value: Kind[]; onToggle: (k: Kind) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {KIT_ORDER.map((k) => {
        const on = value.includes(k)
        const Icon = KIND_ICON[k]
        return (
          <button
            key={k}
            onClick={() => onToggle(k)}
            className={cn(
              "relative flex aspect-square flex-col items-center justify-center gap-2 rounded-[20px] transition-all active:scale-[0.96]",
              on ? "bg-neutral-950 text-white" : "bg-neutral-100 text-neutral-900"
            )}
          >
            <Icon className="size-6" strokeWidth={1.7} />
            <span className="text-[13px] font-medium">{CATALOG[k].name}</span>
            {on && (
              <span className="absolute top-2.5 right-2.5 flex size-4 items-center justify-center rounded-full bg-red-400">
                <Check className="size-2.5 text-white" strokeWidth={3.5} />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function KitSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { state, dispatch } = useStore()
  const [draft, setDraft] = React.useState<Kind[]>(state.kit)
  React.useEffect(() => {
    if (open) setDraft(state.kit)
  }, [open, state.kit])
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>What you carry</DrawerTitle>
          <DrawerDescription>The bag learns the rest. You can change this any time.</DrawerDescription>
        </DrawerHeader>
        <div className="px-5 pt-2">
          <KitPicker value={draft} onToggle={(k) => setDraft((v) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]))} />
        </div>
        <DrawerFooter>
          <Button
            size="lg"
            disabled={draft.length === 0}
            onClick={() => {
              dispatch({ type: "applyKit", kit: draft })
              onOpenChange(false)
            }}
          >
            Save kit
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

/* ====================================================================== */
/* Privacy                                                                 */
/* ====================================================================== */

export function PrivacySheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { dispatch } = useStore()
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="no-scrollbar overflow-y-auto">
          <DrawerHeader className="pt-5">
            <span className="mb-2 flex size-12 items-center justify-center rounded-full bg-neutral-950 text-white">
              <Lock className="size-5" />
            </span>
            <DrawerTitle className="text-[28px] font-medium tracking-display leading-tight">
              Data stays on <span className="text-red-400">your phone.</span>
            </DrawerTitle>
            <DrawerDescription>It knows what you carry. That’s exactly why it keeps it to itself.</DrawerDescription>
          </DrawerHeader>
          <div className="space-y-4 px-5 pt-2">
            <div>
              <SectionLabel>What the bag knows</SectionLabel>
              <Group>
                <Row title="What’s in each pocket" subtitle="Right now, nothing older" />
                <Row title="Battery levels" subtitle="Read through this phone" />
                <Row title="Where you last had things" subtitle="Kept 7 days, then erased" />
              </Group>
            </div>
            <div>
              <SectionLabel>What it never does</SectionLabel>
              <Group>
                <Row icon={<ShieldCheck className="size-5 text-emerald-500" />} title="No account, no cloud" />
                <Row icon={<ShieldCheck className="size-5 text-emerald-500" />} title="Nothing shared or sold" />
                <Row icon={<ShieldCheck className="size-5 text-emerald-500" />} title="Tracks your things, not you" />
              </Group>
            </div>
          </div>
          <DrawerFooter>
            <Button
              size="lg"
              variant="secondary"
              className="text-red-500"
              onClick={() => {
                dispatch({ type: "toast", text: "Bag history erased" })
                onOpenChange(false)
              }}
            >
              Erase bag history
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

/* ====================================================================== */
/* Repair and upgrades                                                     */
/* ====================================================================== */

export function CareSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { state, dispatch } = useStore()
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="no-scrollbar overflow-y-auto">
          <DrawerHeader className="pt-5">
            <DrawerTitle className="text-[28px] font-medium tracking-display leading-tight">
              Bags last decades. <span className="text-neutral-400">Batteries don’t.</span>
            </DrawerTitle>
            <DrawerDescription>So the core comes out with one zipper, and Herschel takes the old one back.</DrawerDescription>
          </DrawerHeader>
          <div className="space-y-4 px-5 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Core health" value={`${state.core.health}%`} sub={`${state.core.cycles} cycles`} />
              <Stat label="Bag" value="Year 2" sub="Lifetime warranty" />
            </div>
            <Group>
              <Row
                icon={<Wrench className="size-5" strokeWidth={1.75} />}
                title="Swap the core"
                subtitle="Cells out, one zipper. About 10 seconds."
                right={
                  <Button size="sm" variant="secondary" className="bg-white" onClick={() => dispatch({ type: "toast", text: "New core ships Friday" })}>
                    Order
                  </Button>
                }
              />
              <Row
                icon={<Recycle className="size-5" strokeWidth={1.75} />}
                title="Trade in your old core"
                subtitle="Prepaid mailer. Credit toward the next one."
              />
              <Row
                icon={<Leaf className="size-5" strokeWidth={1.75} />}
                title="Repair the bag"
                subtitle="Zips, straps, panels. Free for life."
              />
            </Group>
            <div>
              <SectionLabel>Modules</SectionLabel>
              <Group>
                {[
                  ["Camera insert", "Padded, pad-equipped, fits the main compartment"],
                  ["16-inch sleeve", "For bigger laptops, same 65 W pad"],
                  ["Travel pouch", "Tags into the bag’s door check"],
                ].map(([t, s]) => (
                  <Row
                    key={t}
                    icon={<Package className="size-5" strokeWidth={1.75} />}
                    title={t}
                    subtitle={s}
                    right={<ReadyMark />}
                  />
                ))}
              </Group>
            </div>
          </div>
          <DrawerFooter>
            <Button size="lg" variant="secondary" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

/* Light certification mark for accessory partners */
export function ReadyMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border border-neutral-300 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-label text-neutral-600", className)}>
      <span className="h-1 w-2 rounded-full bg-red-400" />
      Ready
    </span>
  )
}

/* ====================================================================== */
/* User’s manual (fold-out quick start, in the app)                        */
/* ====================================================================== */

const MANUAL: { icon: typeof Zap; title: string; body: string }[] = [
  { icon: BookOpen, title: "Setup", body: "Hold your phone near the status light. Tell it what you carry. That’s it." },
  { icon: Zap, title: "Charging", body: "One USB-C cable into the bag charges the core and everything in it, coolest device first." },
  { icon: Plane, title: "Flying with the battery", body: "The Ready Core is under 100 Wh and certified. It flies carry-on. Never check it." },
  { icon: Lock, title: "Privacy", body: "Data stays on your phone. No account, no cloud. Erase it any time." },
  { icon: Wrench, title: "Repair and upgrades", body: "The core comes out with one zipper. Swap it, trade it in, add modules." },
]

export function ManualSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="no-scrollbar overflow-y-auto">
          <DrawerHeader className="pt-5">
            <div className="text-[11px] font-medium uppercase tracking-label text-red-500">User’s manual</div>
            <DrawerTitle className="text-[28px] font-medium tracking-display leading-tight">Five things to know.</DrawerTitle>
          </DrawerHeader>
          <div className="px-5 pt-1">
            {MANUAL.map((m, i) => (
              <div key={m.title} className="flex gap-4 border-t border-neutral-100 py-4 first:border-t-0">
                <span className="w-6 pt-0.5 text-[15px] font-medium text-red-400 tabular-nums">0{i + 1}</span>
                <div className="flex-1">
                  <div className="text-[16px] font-medium">{m.title}</div>
                  <p className="mt-0.5 text-[14px] leading-snug text-neutral-500">{m.body}</p>
                </div>
              </div>
            ))}
          </div>
          <DrawerFooter>
            <Button size="lg" variant="secondary" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export { BatteryRing }
