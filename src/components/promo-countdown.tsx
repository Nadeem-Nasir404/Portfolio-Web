"use client"

import { useEffect, useState, useSyncExternalStore } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { Button } from "@/components/ui/button"
import { countdownParts, emptyPromos, liveTimedPromosSnapshot, type TimedPromo } from "@/lib/promos"
import { cn } from "@/lib/utils"

const noSubscribe = () => () => {}

function LiveCountdown({ until }: { until: string }) {
  const [label, setLabel] = useState<string | null>(null)

  useEffect(() => {
    const tick = () => setLabel(countdownParts(until)?.label ?? null)
    tick()
    const timer = window.setInterval(tick, 15_000)
    return () => window.clearInterval(timer)
  }, [until])

  if (!label) return null
  return (
    <span className="font-mono text-xs font-medium text-primary tabular-nums" aria-live="polite">
      {label}
    </span>
  )
}

function PromoCard({ promo, compact }: { promo: TimedPromo; compact: boolean }) {
  const highlight = `${promo.percent}% off${promo.condition ? ` · ${promo.condition}` : ""}`
  return (
    <article
      className={cn(
        "surface flex min-w-0 flex-col gap-3 rounded-2xl p-3 sm:p-4",
        compact && "sm:flex-row sm:items-center sm:gap-4",
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <FirmLogo firm={promo.firm} className="size-10 rounded-xl ring-1 ring-foreground/10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{promo.firm.name}</p>
          <p className="text-xs text-muted-foreground text-pretty">{highlight}</p>
        </div>
      </div>
      <div className={cn("flex min-w-0 flex-col gap-2", compact ? "sm:ml-auto sm:flex-row sm:items-center" : "sm:flex-row sm:flex-wrap sm:items-center")}>
        <LiveCountdown until={promo.until} />
        <CopyCode compact code={promo.code} className="w-full justify-between sm:w-auto sm:justify-start" />
        <Button asChild size="lg" variant="outline" className="min-h-11 w-full sm:w-auto">
          <a href={promo.firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
            Open {promo.firm.name}
          </a>
        </Button>
      </div>
    </article>
  )
}

/** Live timed offers from firm data. Hidden when none are still open. */
export function PromoCountdownStrip({ compact = false }: { compact?: boolean }) {
  const promos = useSyncExternalStore(noSubscribe, liveTimedPromosSnapshot, () => emptyPromos)
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const timer = window.setInterval(tick, 15_000)
    return () => window.clearInterval(timer)
  }, [])

  const open = now === null ? promos : promos.filter((promo) => countdownParts(promo.until, now))
  if (!open.length) return null

  return (
    <section aria-label="Active timed offers" className="min-w-0">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-xs font-medium text-primary">Active timed offers</p>
        <p className="text-xs text-muted-foreground">Only codes with an end date already in the firm data.</p>
      </div>
      <ul className={cn("grid min-w-0 gap-3", open.length > 1 && "md:grid-cols-2")}>
        {open.map((promo) => (
          <li key={`${promo.firm.id}-${promo.code}`} className="min-w-0">
            <PromoCard promo={promo} compact={compact} />
          </li>
        ))}
      </ul>
    </section>
  )
}
