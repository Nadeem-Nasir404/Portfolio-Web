import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** A dashboard card: icon chip and title on one line, an optional action on the right, then the body. */
export function Panel({
  id,
  icon,
  title,
  hint,
  action,
  className,
  children,
}: {
  id?: string
  icon: ReactNode
  title: string
  hint?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id ? `${id}-heading` : undefined} id={id} className={cn("surface scroll-mt-28 flex flex-col gap-5 rounded-2xl p-5 sm:p-6", className)}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4" aria-hidden>
            {icon}
          </span>
          <div className="min-w-0">
            <h2 id={id ? `${id}-heading` : undefined} className="truncate text-sm font-medium">
              {title}
            </h2>
            {hint ? <p className="truncate text-xs text-muted-foreground">{hint}</p> : null}
          </div>
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

const tones = {
  neutral: "bg-muted text-muted-foreground",
  good: "bg-success/15 text-success",
  warn: "bg-warning/15 text-warning",
  accent: "bg-primary/15 text-primary",
} as const

/** Small rounded status chip, like the +6% pills in the reference dashboards. */
export function Pill({ tone = "neutral", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>
}
