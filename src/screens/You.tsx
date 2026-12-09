import * as React from "react"
import { BookOpen, Check, Lock, Package, RotateCcw, Wrench } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Screen } from "@/components/shell"
import { DeviceIcon, Footnote, Group, Row, SectionLabel } from "@/components/kit"
import { useStore } from "@/store"
import { SCENES, type Scene } from "@/data"
import { CareSheet, KitSheet, ManualSheet, PrivacySheet } from "@/screens/sheets"
import type { Settings } from "@/store"

export function You() {
  const { state, dispatch } = useStore()
  const [kit, setKit] = React.useState(false)
  const [privacy, setPrivacy] = React.useState(false)
  const [care, setCare] = React.useState(false)
  const [manual, setManual] = React.useState(false)

  const toggle = (key: keyof Settings) => (v: boolean) => dispatch({ type: "setting", key, value: v })

  return (
    <>
      <Screen compactTitle="You" title="You" accent={<span className="text-red-400">.</span>}>
        <div className="mt-5 rounded-[28px] bg-neutral-100 p-5">
          <div className="text-[11px] font-medium uppercase tracking-label text-neutral-500">This week</div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              [state.checks, "door checks"],
              [state.nudges, state.nudges === 1 ? "nudge" : "nudges"],
              [0, "chargers carried"],
            ].map(([v, l]) => (
              <div key={String(l)}>
                <div className="text-[30px] leading-none font-medium tracking-display tabular-nums">{v}</div>
                <div className="mt-1 text-[12px] leading-tight text-neutral-500">{l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <SectionLabel>What you carry</SectionLabel>
          <Group>
            <Row
              onClick={() => setKit(true)}
              title={
                <span className="flex -space-x-1.5">
                  {state.kit.map((k) => (
                    <DeviceIcon key={k} kind={k} size={30} className="ring-2 ring-neutral-100" />
                  ))}
                </span>
              }
              subtitle={`${state.kit.length} things · edit your kit`}
              chevron
            />
          </Group>
        </div>

        <div className="mt-6">
          <SectionLabel>Door check</SectionLabel>
          <Group>
            <Row
              title="Only at the door"
              subtitle="One quiet check when you leave"
              right={<Switch checked={state.settings.doorOnly} onCheckedChange={toggle("doorOnly")} />}
            />
            <Row
              title="Walk-away alerts"
              subtitle="If something essential stays behind"
              right={<Switch checked={state.settings.walkAway} onCheckedChange={toggle("walkAway")} />}
            />
            <Row
              title="Beep from the bag"
              subtitle="For when your phone is on silent"
              right={<Switch checked={state.settings.beep} onCheckedChange={toggle("beep")} />}
            />
            <Row
              title="Status light"
              subtitle="Green: ready. Amber: something’s missing."
              right={<Switch checked={state.settings.light} onCheckedChange={toggle("light")} />}
            />
          </Group>
          <Footnote>The bag takes care of the kit. It doesn’t manage you. Turn any of this off.</Footnote>
        </div>

        <div className="mt-6">
          <SectionLabel>Dark pocket</SectionLabel>
          <Group>
            <Row
              title="Let devices go dark"
              subtitle={state.settings.darkDevices ? "Drop a device in to take it off the grid" : "Cards only"}
              right={<Switch checked={state.settings.darkDevices} onCheckedChange={toggle("darkDevices")} />}
            />
          </Group>
          <Footnote>
            Anything in the dark pocket can’t ring or be found, including by Find My. The bag’s own tracker stays outside it.
          </Footnote>
        </div>

        <div className="mt-6">
          <SectionLabel>Privacy and networks</SectionLabel>
          <Group>
            <Row onClick={() => setPrivacy(true)} icon={<Lock className="size-5" strokeWidth={1.75} />} title="Data stays on this phone" subtitle="See what the bag knows" chevron />
            <Row title="Find My" subtitle="Certified" right={<Check className="size-4 text-emerald-500" strokeWidth={2.5} />} />
            <Row title="Find Hub" subtitle="Certified" right={<Check className="size-4 text-emerald-500" strokeWidth={2.5} />} />
          </Group>
        </div>

        <div className="mt-6">
          <SectionLabel>Care</SectionLabel>
          <Group>
            <Row onClick={() => setCare(true)} icon={<Wrench className="size-5" strokeWidth={1.75} />} title="Repair and upgrades" subtitle="Core swaps, trade-ins, modules" chevron />
            <Row onClick={() => setCare(true)} icon={<Package className="size-5" strokeWidth={1.75} />} title="Modules" subtitle="Ready-certified inserts and pouches" chevron />
            <Row onClick={() => setManual(true)} icon={<BookOpen className="size-5" strokeWidth={1.75} />} title="User’s manual" subtitle="Setup, charging, flying, privacy, repair" chevron />
          </Group>
        </div>

        <div className="mt-8">
          <SectionLabel tone="brand">Prototype</SectionLabel>
          <Tabs value={state.scene} onValueChange={(v) => dispatch({ type: "scene", scene: v as Scene })}>
            <TabsList className="h-auto">
              {SCENES.map((s) => (
                <TabsTrigger key={s.id} value={s.id} className="flex-col gap-0 py-1.5 leading-tight">
                  <span className="tabular-nums">{s.time}</span>
                  <span className="text-[10px] font-normal text-neutral-500">{s.place}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Group className="mt-2">
            <Row onClick={() => dispatch({ type: "restart" })} icon={<RotateCcw className="size-5" strokeWidth={1.75} />} title="Start over from pairing" chevron />
          </Group>
          <Footnote className="pb-2 text-center">Herschel Supply Co. · Ready app 4.2 · A 2031 concept</Footnote>
        </div>
      </Screen>

      <KitSheet open={kit} onOpenChange={setKit} />
      <PrivacySheet open={privacy} onOpenChange={setPrivacy} />
      <CareSheet open={care} onOpenChange={setCare} />
      <ManualSheet open={manual} onOpenChange={setManual} />
    </>
  )
}
