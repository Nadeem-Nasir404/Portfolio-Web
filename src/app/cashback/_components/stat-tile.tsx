import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

const tones = {
  neutral: "bg-muted text-muted-foreground",
  good: "bg-success/15 text-success",
  warn: "bg-warning/15 text-warning",
  accent: "bg-primary/15 text-primary",
  bad: "bg-destructive/15 text-destructive",
} as const

/** Compact admin stat: icon chip, label, one big number and a short note. */
export function StatTile({
  icon,
  label,
  value,
  note,
  tone = "neutral",
  className,
}: {
  icon: ReactNode
  label: string
  value: ReactNode
  note?: string
  tone?: keyof typeof tones
  className?: string
}) {
  return (
    <div className={cn("surface flex min-w-0 flex-col gap-3 rounded-2xl p-4", className)}>
      <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4", tones[tone])} aria-hidden>
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </div>
      <p className="truncate text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      {note ? <p className="-mt-1.5 truncate text-xs text-muted-foreground">{note}</p> : null}
    </div>
  )
}
