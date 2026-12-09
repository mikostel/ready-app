import * as React from "react"
import { ArrowRightLeft, EyeOff, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Screen } from "@/components/shell"
import { BagGlyph, DeviceIcon, Footnote, Group, Row, SectionLabel } from "@/components/kit"
import { cn } from "@/lib/utils"
import { useDevices, useStore } from "@/store"
import { formatMinutes, minutesTo, POCKET_ORDER, POCKETS, STATUS_LABEL, statusOf, type Device } from "@/data"
import { DeviceSheet, pct, ReadyMark } from "@/screens/sheets"

export function Bag() {
  const [sheet, setSheet] = React.useState<string | null>(null)
  return (
    <>
      <Screen eyebrow="Your bags" compactTitle="Bag" title="Pocket by pocket" accent={<span className="text-red-400">.</span>}>
        <Tabs defaultValue="backpack" className="mt-5">
          <TabsList>
            <TabsTrigger value="backpack">Ready Backpack</TabsTrigger>
            <TabsTrigger value="sling">Ready Sling</TabsTrigger>
          </TabsList>
          <TabsContent value="backpack">
            <Backpack onOpen={setSheet} />
          </TabsContent>
          <TabsContent value="sling">
            <Sling />
          </TabsContent>
        </Tabs>
      </Screen>
      <DeviceSheet id={sheet} onClose={() => setSheet(null)} />
    </>
  )
}

function deviceLine(d: Device) {
  const s = statusOf(d)
  if (s === "missing") return d.lastSeen ?? "Not in its pocket"
  if (s === "dark") return "Shielded. Can’t be reached in here."
  if (s === "withyou") return d.network === "Ready tag" ? "Sensed by the pocket" : "In the bag"
  if (s === "warm") return `${Math.round(d.temp ?? 0)}° · waiting to cool`
  if (s === "stowed") return "Charged and resting"
  return `${STATUS_LABEL[s]} · full in ${formatMinutes(minutesTo(d))}`
}

function Backpack({ onOpen }: { onOpen: (id: string) => void }) {
  const { state } = useStore()
  const devices = useDevices()
  const inBag = devices.filter((d) => d.inBag).length
  const anyMissing = devices.some((d) => !d.inBag && !d.skipToday && !d.leftOnPurpose)

  return (
    <div className="space-y-6 pt-2">
      <div className="flex items-center gap-5 rounded-[28px] bg-neutral-100 p-5">
        <BagGlyph light={state.scene === "night" ? "off" : anyMissing ? "attend" : "ready"} size={72} />
        <div className="grid flex-1 grid-cols-3 gap-2 text-center">
          {[
            [String(POCKET_ORDER.length), "pockets"],
            [`${inBag}/${devices.length}`, "inside"],
            ["1", "core"],
          ].map(([v, l]) => (
            <div key={l}>
              <div className="text-[22px] font-medium tracking-tight tabular-nums">{v}</div>
              <div className="text-[11px] text-neutral-500">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {POCKET_ORDER.map((pid) => {
        const p = POCKETS[pid]
        const items = devices.filter((d) => d.pocket === pid)
        return (
          <div key={pid}>
            <div className="flex items-center justify-between">
              <SectionLabel>{p.name}</SectionLabel>
              <span className="flex items-center gap-1 pb-2 text-[11px] text-neutral-400">
                {p.pad && (
                  <>
                    <Zap className="size-3" /> Pad
                  </>
                )}
                {p.shielded && (
                  <>
                    <EyeOff className="size-3" /> Shielded
                  </>
                )}
              </span>
            </div>
            <Group className={cn(p.shielded && "bg-neutral-950 [&>*+*]:border-white/10")}>
              {items.length === 0 ? (
                <Row
                  title={<span className={p.shielded ? "text-neutral-400" : "text-neutral-400"}>Empty</span>}
                  subtitle={<span className={p.shielded ? "text-neutral-500" : undefined}>{p.note}</span>}
                />
              ) : (
                items.map((d) => {
                  const s = statusOf(d)
                  return (
                    <Row
                      key={d.id}
                      onClick={() => onOpen(d.id)}
                      icon={<DeviceIcon device={d} size={40} className={p.shielded ? "bg-white/10 ring-0" : undefined} />}
                      title={<span className={p.shielded ? "text-white" : undefined}>{d.name}</span>}
                      subtitle={
                        <span className={cn(s === "missing" && "text-red-500", (s === "warm" || s === "low") && "text-amber-600", p.shielded && "text-neutral-400")}>
                          {deviceLine(d)}
                        </span>
                      }
                      right={
                        d.battery !== null && d.inBag && !p.shielded ? (
                          <span className={cn("text-[15px] font-medium tabular-nums", s === "low" || s === "warm" ? "text-amber-600" : "text-neutral-950")}>
                            {pct(d)}%
                          </span>
                        ) : s === "missing" ? (
                          <Badge variant="brand">Missing</Badge>
                        ) : null
                      }
                      chevron
                      className={p.shielded ? "active:bg-white/5" : undefined}
                    />
                  )
                })
              )}
            </Group>
          </div>
        )
      })}
      <Footnote>Every pocket but two has a charging pad. One USB-C cable into the bag charges all of it.</Footnote>
    </div>
  )
}

function Sling() {
  const { dispatch } = useStore()
  return (
    <div className="space-y-6 pt-2">
      <div className="rounded-[28px] bg-neutral-100 p-6 text-center">
        <div className="flex justify-center">
          <BagGlyph light="off" size={64} />
        </div>
        <div className="mt-4 text-[22px] font-medium tracking-tight">Asleep.</div>
        <p className="mx-auto mt-1 max-w-[260px] text-[14px] leading-snug text-neutral-500">
          Your core is in the Backpack. Move it over and the Sling wakes up with your kit.
        </p>
        <Button className="mt-5" onClick={() => dispatch({ type: "toast", text: "Unzip the back panel. The core slides out." })}>
          <ArrowRightLeft /> Move the core
        </Button>
      </div>

      <div>
        <SectionLabel>Same core, more bags</SectionLabel>
        <Group>
          <Row title="Ready Backpack" subtitle="Core inside · paired" right={<Badge variant="ready">Active</Badge>} />
          <Row title="Ready Sling" subtitle="Paired · no core" right={<Badge variant="secondary">Asleep</Badge>} />
          <Row title="Ready Duffel" subtitle="Holds two cores for long trips" right={<ReadyMark />} />
        </Group>
        <Footnote>One core moves between Herschel bags, and partner accessories carrying the Ready mark.</Footnote>
      </div>
    </div>
  )
}
