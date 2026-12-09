import * as React from "react"
import { Plane, Thermometer, Wrench } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Screen } from "@/components/shell"
import { BatteryRing, Group, Row, SectionLabel, Stat } from "@/components/kit"
import { cn } from "@/lib/utils"
import { useDevices, useStore } from "@/store"
import { chargeOrder, statusOf } from "@/data"
import { CareSheet, DeviceSheet, pct } from "@/screens/sheets"

export function Core() {
  const { state } = useStore()
  const devices = useDevices()
  const [care, setCare] = React.useState(false)
  const [sheet, setSheet] = React.useState<string | null>(null)
  const { core } = state
  const order = chargeOrder(devices)
  const warm = devices.filter((d) => statusOf(d) === "warm")
  const whLeft = Math.round((core.charge / 100) * core.wh)
  const phoneFulls = Math.max(1, Math.round(whLeft / 15))

  return (
    <>
      <Screen eyebrow="Ready Core" compactTitle="Core" title="One core" accent={<span className="text-red-400">.</span>}>
        <p className="mt-2 text-[15px] text-neutral-500">Removable. Under 100 Wh. Charges everything in the bag.</p>

        <div className="mt-5 flex flex-col items-center rounded-[28px] bg-neutral-100 px-5 pt-7 pb-5">
          <BatteryRing value={core.charge} size={176} stroke={10} tone={core.plugged ? "ready" : "ink"}>
            <div className="text-center">
              <div className="text-[44px] leading-none font-medium tracking-display tabular-nums">
                {core.charge}
                <span className="text-[22px] text-neutral-400">%</span>
              </div>
              <div className="mt-1 text-[12px] text-neutral-500 tabular-nums">{whLeft} of {core.wh} Wh</div>
            </div>
          </BatteryRing>
          <div className="mt-5 text-center text-[14px] text-neutral-600">
            {core.plugged ? (
              <>Charging from the wall · <span className="font-medium text-neutral-950">65 W</span></>
            ) : (
              <>
                Powering {order.filter((d) => statusOf(d) !== "warm").length} devices · about{" "}
                <span className="font-medium text-neutral-950">{phoneFulls} phone charges</span> left
              </>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Stat label="Health" value={`${core.health}%`} sub={`${core.cycles} cycles`} />
          <Stat
            label="Thermal"
            value={`${core.temp}°`}
            sub={warm.length ? `${warm.length} waiting to cool` : "All cool"}
          />
        </div>

        <div className="mt-6">
          <SectionLabel>Charge order · coolest first</SectionLabel>
          <Group>
            {order.length === 0 && <Row title="Nothing needs charging" subtitle="Everything is stowed" />}
            {order.map((d, i) => {
              const s = statusOf(d)
              return (
                <Row
                  key={d.id}
                  onClick={() => setSheet(d.id)}
                  icon={<span className={cn("w-5 text-[17px] font-medium tabular-nums", s === "warm" ? "text-neutral-300" : "text-red-400")}>{i + 1}</span>}
                  title={d.name}
                  subtitle={
                    <span className={cn("flex items-center gap-1", s === "warm" && "text-amber-600")}>
                      <Thermometer className="size-3" />
                      {Math.round(d.temp ?? 0)}°{s === "warm" ? " · paused until it cools" : d.boosting ? " · boosted" : ""}
                    </span>
                  }
                  right={<span className="text-[15px] font-medium tabular-nums">{pct(d)}%</span>}
                  chevron
                />
              )
            })}
          </Group>
        </div>

        <div className="mt-6 rounded-[24px] bg-neutral-950 p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-full bg-white/10">
              <Plane className="size-5" />
            </span>
            <Badge className="bg-emerald-500/15 text-emerald-300">Carry-on OK</Badge>
          </div>
          <div className="mt-4 text-[22px] leading-tight font-medium tracking-tight">Flies with you.</div>
          <p className="mt-1 text-[13px] leading-snug text-neutral-400">
            {core.wh} Wh, under the 100 Wh limit, and certified to UN38.3. Keep the bag with you on the plane. Never check it.
          </p>
        </div>

        <div className="mt-3">
          <Group>
            <Row
              onClick={() => setCare(true)}
              icon={<Wrench className="size-5" strokeWidth={1.75} />}
              title="Repair and upgrades"
              subtitle="Swap the core with one zipper"
              chevron
            />
          </Group>
        </div>
      </Screen>
      <CareSheet open={care} onOpenChange={setCare} />
      <DeviceSheet id={sheet} onClose={() => setSheet(null)} />
    </>
  )
}
