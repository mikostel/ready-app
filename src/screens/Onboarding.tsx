import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { Bell, Lock, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BagGlyph } from "@/components/kit"
import { useTopInset } from "@/components/shell"
import { useStore } from "@/store"
import { KitPicker } from "@/screens/sheets"

type Step = "welcome" | "pair" | "kit" | "promise"

export function Onboarding() {
  const { state, dispatch } = useStore()
  const [step, setStep] = React.useState<Step>("welcome")
  const [found, setFound] = React.useState(false)
  const top = useTopInset()

  React.useEffect(() => {
    if (step !== "pair") return
    setFound(false)
    const t = setTimeout(() => setFound(true), 2200)
    return () => clearTimeout(t)
  }, [step])

  return (
    <div className="absolute inset-0 flex flex-col bg-white" style={{ paddingTop: top }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-1 flex-col px-6 pt-10 pb-12"
        >
          {step === "welcome" && (
            <>
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-semibold tracking-tight">
                  Herschel <span className="font-normal text-neutral-400">Supply Co.</span>
                </div>
                <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-500">2031 concept</span>
              </div>
              <div className="flex flex-1 flex-col justify-center">
                <h1 className="text-[46px] leading-[1] font-medium tracking-display">
                  What you carry <span className="text-red-400">takes care of</span> what’s inside it.
                </h1>
                <p className="mt-5 max-w-[280px] text-[16px] leading-snug text-neutral-500">
                  Your Ready backpack keeps every device charged and tells you before you leave if something’s missing.
                </p>
              </div>
              <Button size="lg" onClick={() => setStep("pair")}>
                Pair your bag
              </Button>
            </>
          )}

          {step === "pair" && (
            <>
              <Dots n={0} />
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="relative flex size-[220px] items-center justify-center">
                  {!found && (
                    <>
                      <span className="absolute size-24 rounded-full bg-red-400/20 animate-ready-ring" />
                      <span className="absolute size-24 rounded-full bg-red-400/20 animate-ready-ring [animation-delay:0.9s]" />
                    </>
                  )}
                  <motion.div animate={{ scale: found ? 1 : 0.96 }}>
                    <BagGlyph light={found ? "ready" : "pairing"} size={118} />
                  </motion.div>
                </div>
                <h2 className="mt-6 text-[30px] leading-tight font-medium tracking-display">
                  {found ? "Ready Backpack found." : "Hold your phone near the light."}
                </h2>
                <p className="mt-2 text-[15px] text-neutral-500">
                  {found ? "Classic · Black · Core 96 Wh" : "It blinks while it looks for you."}
                </p>
              </div>
              <Button size="lg" disabled={!found} onClick={() => setStep("kit")}>
                {found ? "Pair" : "Looking…"}
              </Button>
            </>
          )}

          {step === "kit" && (
            <>
              <Dots n={1} />
              <h2 className="mt-6 text-[32px] leading-[1.05] font-medium tracking-display">
                What do you carry
                <br />
                most days<span className="text-red-400">?</span>
              </h2>
              <p className="mt-2 text-[15px] text-neutral-500">Pick anything. The pockets learn the rest.</p>
              <div className="mt-6 flex-1">
                <KitPicker value={state.kit} onToggle={(k) => dispatch({ type: "toggleKit", kind: k })} />
              </div>
              <Button size="lg" disabled={state.kit.length === 0} onClick={() => setStep("promise")}>
                Continue
              </Button>
            </>
          )}

          {step === "promise" && (
            <>
              <Dots n={2} />
              <h2 className="mt-6 text-[32px] leading-[1.05] font-medium tracking-display">
                Three promises<span className="text-red-400">.</span>
              </h2>
              <div className="mt-8 flex-1 space-y-6">
                {[
                  { icon: Bell, t: "One quiet check at the door.", s: "No nagging all day. Only if you walk away from something." },
                  { icon: Zap, t: "Everything charges, coolest first.", s: "One cable at night. Nothing gets warm in the bag." },
                  { icon: Lock, t: "Data stays on your phone.", s: "No account, no cloud, nothing sold." },
                ].map(({ icon: Icon, t, s }, i) => (
                  <motion.div
                    key={t}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.12 }}
                    className="flex gap-4"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-neutral-100">
                      <Icon className="size-5" strokeWidth={1.75} />
                    </span>
                    <div>
                      <div className="text-[17px] font-medium">{t}</div>
                      <div className="mt-0.5 text-[14px] leading-snug text-neutral-500">{s}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <Button size="lg" onClick={() => dispatch({ type: "finishOnboarding" })}>
                Start
              </Button>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Dots({ n }: { n: number }) {
  return (
    <div className="flex gap-1.5">
      {[0, 1, 2].map((i) => (
        <span key={i} className={`h-1 rounded-full transition-all ${i === n ? "w-6 bg-neutral-950" : "w-1.5 bg-neutral-200"}`} />
      ))}
    </div>
  )
}
