import { SparklesIcon } from "lucide-react"

import { formatRate, formatUsd } from "@/lib/cashback/format"
import type { CashbackSummary, RateSettings } from "@/lib/cashback/rates"
import { cn } from "@/lib/utils"

import { Fill } from "./motion"

export function ProgressMeter({ summary, settings }: { summary: CashbackSummary; settings: RateSettings }) {
  const pct = Math.round(summary.progress * 100)
  const left = Math.max(0, summary.thresholdCents - summary.approvedTotalCents)
  const shown = Math.max(pct, summary.approvedTotalCents > 0 ? 3 : 0)
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-end justify-between gap-3">
        <p className="text-sm">
          <span className="font-medium">{formatUsd(summary.approvedTotalCents)}</span>
          <span className="text-muted-foreground"> of {formatUsd(summary.thresholdCents)} approved</span>
        </p>
        <span className="font-mono text-xs text-primary">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Approved purchases toward the higher rate"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="relative h-3.5 overflow-hidden rounded-full border border-primary/20 bg-primary/5"
      >
        <Fill
          pct={shown}
          className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-primary/70 via-primary to-primary shadow-[0_0_20px_-2px_var(--primary)] after:absolute after:inset-0 after:animate-[cb-shimmer_2.4s_ease-in-out_infinite] after:bg-gradient-to-r after:from-transparent after:via-white/35 after:to-transparent motion-reduce:after:hidden"
        />
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className={cn(!summary.upgraded && "text-foreground")}>{formatRate(settings.baseRateBp)} now</span>
        <span className={cn("flex items-center gap-1", summary.upgraded && "text-primary")}>
          <SparklesIcon className="size-3" aria-hidden />
          {formatRate(settings.upgradedRateBp)} at {formatUsd(summary.thresholdCents)}
        </span>
      </div>
      <p className="text-xs text-muted-foreground text-pretty">
        {summary.upgraded
          ? `Unlocked. Every new approved purchase earns ${formatRate(settings.upgradedRateBp)}.`
          : `${formatUsd(left)} more in approved purchases unlocks ${formatRate(settings.upgradedRateBp)}.`}
      </p>
    </div>
  )
}
