import { formatRate, formatUsd } from "@/lib/cashback/format"
import type { CashbackSummary, RateSettings } from "@/lib/cashback/rates"

export function ProgressMeter({
  summary,
  settings,
}: {
  summary: CashbackSummary
  settings: RateSettings
}) {
  const pct = Math.round(summary.progress * 100)
  const left = Math.max(0, summary.thresholdCents - summary.approvedTotalCents)
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground">
          {formatUsd(summary.approvedTotalCents)} of {formatUsd(summary.thresholdCents)}
        </span>
        <span className="font-mono text-xs text-primary">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Approved purchases toward the upgraded rate"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-3 overflow-hidden rounded-full border border-primary/20 bg-primary/5"
      >
        <div
          className="h-full rounded-full bg-primary shadow-[0_0_18px_-2px_var(--primary)] transition-[width] duration-700"
          style={{ width: `${Math.max(pct, summary.approvedTotalCents > 0 ? 2 : 0)}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground text-pretty">
        {summary.upgraded
          ? `Upgraded. New approved purchases earn ${formatRate(settings.upgradedRateBp)}.`
          : `${formatUsd(left)} more in approved purchases unlocks ${formatRate(settings.upgradedRateBp)} (now ${formatRate(settings.baseRateBp)}).`}
      </p>
    </div>
  )
}
