import * as React from "react"
import {
  Camera,
  ChevronRight,
  CreditCard,
  Earbuds,
  Glasses,
  HardDrive,
  KeyRound,
  Laptop,
  Smartphone,
  Watch,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { statusOf, type Device, type DeviceStatus, type Kind } from "@/data"

export const KIND_ICON: Record<Kind, LucideIcon> = {
  phone: Smartphone,
  glasses: Glasses,
  earbuds: Earbuds,
  laptop: Laptop,
  watch: Watch,
  camera: Camera,
  drive: HardDrive,
  keys: KeyRound,
  cards: CreditCard,
}

const TONE: Record<DeviceStatus, string> = {
  missing: "bg-red-50 text-red-500",
  low: "bg-amber-50 text-amber-600",
  warm: "bg-amber-50 text-amber-600",
  dark: "bg-neutral-950 text-white",
  charging: "bg-white text-neutral-900 ring-1 ring-black/5",
  stowed: "bg-white text-neutral-900 ring-1 ring-black/5",
  withyou: "bg-white text-neutral-900 ring-1 ring-black/5",
}

export function DeviceIcon({
  device,
  kind,
  size = 40,
  className,
}: {
  device?: Device
  kind?: Kind
  size?: number
  className?: string
}) {
  const k = (device?.id ?? kind) as Kind
  const Icon = KIND_ICON[k]
  const tone = device ? TONE[statusOf(device)] : "bg-white text-neutral-900 ring-1 ring-black/5"
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full", tone, className)}
      style={{ width: size, height: size }}
    >
      <Icon style={{ width: size * 0.46, height: size * 0.46 }} strokeWidth={1.75} />
    </span>
  )
}

/* ---------- Battery ring ---------- */

export function BatteryRing({
  value,
  size = 44,
  stroke = 3,
  tone,
  children,
  className,
}: {
  value: number
  size?: number
  stroke?: number
  tone?: "ink" | "ready" | "attend" | "brand" | "muted"
  children?: React.ReactNode
  className?: string
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const t = tone ?? (value < 25 ? "attend" : value >= 95 ? "ready" : "ink")
  const color = {
    ink: "stroke-neutral-950",
    ready: "stroke-emerald-500",
    attend: "stroke-amber-500",
    brand: "stroke-red-400",
    muted: "stroke-neutral-300",
  }[t]
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-neutral-200" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)}
          className={cn(color, "transition-[stroke-dashoffset] duration-700 ease-out")}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{children}</span>
    </span>
  )
}

/* ---------- Bag glyph: line art after the deck’s front view, with the status light ---------- */

export type LightState = "ready" | "attend" | "brand" | "off" | "pairing"

export function BagGlyph({
  light = "ready",
  size = 140,
  className,
  glow = true,
}: {
  light?: LightState
  size?: number
  className?: string
  glow?: boolean
}) {
  const fill = {
    ready: "#00bc7d", // emerald-500
    attend: "#fd9a00", // amber-500
    brand: "#ff6467", // red-400
    off: "#d4d4d4", // neutral-300
    pairing: "#ff6467",
  }[light]
  return (
    <svg
      viewBox="0 0 160 196"
      width={size}
      height={(size * 196) / 160}
      className={cn("overflow-visible", className)}
      fill="none"
      stroke="#0a0a0a"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* handle */}
      <path d="M62 34 V26 a18 18 0 0 1 36 0 V34" />
      {/* body */}
      <rect x="18" y="34" width="124" height="154" rx="30" fill="#fff" />
      {/* top zip line */}
      <path d="M44 56 H116" stroke="#d4d4d4" strokeWidth={1.6} />
      {/* front pocket */}
      <rect x="36" y="104" width="88" height="66" rx="16" fill="#fff" />
      {/* status light */}
      {glow && light !== "off" && (
        <ellipse cx="80" cy="120" rx="22" ry="9" fill={fill} opacity={0.18} stroke="none" className={light === "pairing" ? "animate-ready-pulse" : undefined} />
      )}
      <rect
        x="69"
        y="117"
        width="22"
        height="6"
        rx="3"
        fill={fill}
        stroke="none"
        className={light === "pairing" ? "animate-ready-pulse" : undefined}
      />
    </svg>
  )
}

/* ---------- iOS-style grouped list ---------- */

export function SectionLabel({
  children,
  className,
  tone = "muted",
}: {
  children: React.ReactNode
  className?: string
  tone?: "muted" | "brand"
}) {
  return (
    <div
      className={cn(
        "px-1 pb-2 text-[11px] font-medium uppercase tracking-label",
        tone === "brand" ? "text-red-500" : "text-neutral-500",
        className
      )}
    >
      {children}
    </div>
  )
}

export function Group({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[20px] bg-neutral-100 [&>*+*]:border-t [&>*+*]:border-black/[0.06]", className)}>
      {children}
    </div>
  )
}

export function Row({
  icon,
  title,
  subtitle,
  right,
  onClick,
  chevron,
  className,
  titleClassName,
}: {
  icon?: React.ReactNode
  title: React.ReactNode
  subtitle?: React.ReactNode
  right?: React.ReactNode
  onClick?: () => void
  chevron?: boolean
  className?: string
  titleClassName?: string
}) {
  const Comp = onClick ? "button" : "div"
  return (
    <Comp
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 px-4 py-3 text-left",
        onClick && "transition-colors active:bg-neutral-200/60",
        className
      )}
    >
      {icon}
      <div className="min-w-0 flex-1">
        <div className={cn("truncate text-[15px] leading-tight font-medium text-neutral-950", titleClassName)}>{title}</div>
        {subtitle && <div className="mt-0.5 text-[13px] leading-snug text-neutral-500">{subtitle}</div>}
      </div>
      {right}
      {chevron && <ChevronRight className="size-4 shrink-0 text-neutral-300" />}
    </Comp>
  )
}

export function Footnote({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("px-1 pt-2 text-[12px] leading-snug text-neutral-500", className)}>{children}</p>
}

export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-neutral-50 px-3.5 py-3">
      <div className="text-[11px] font-medium uppercase tracking-label text-neutral-500">{label}</div>
      <div className="mt-1 text-[20px] font-medium tracking-tight text-neutral-950 tabular-nums">{value}</div>
      {sub && <div className="text-[12px] text-neutral-500">{sub}</div>}
    </div>
  )
}
