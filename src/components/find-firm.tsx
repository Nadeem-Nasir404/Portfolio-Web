"use client"

import { useState, type ReactNode } from "react"

import { Modal } from "@/components/modal"
import { Button } from "@/components/ui/button"
import { planStyles, pricePresets, quizView, type PlanStyle, type View } from "@/content/firm-plans"
import { sizes, type Size } from "@/content/firm-rules"
import { haptic } from "@/lib/haptic"
import { cn } from "@/lib/utils"

function Pick({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        haptic()
        onClick()
      }}
      className={cn(
        "min-h-11 rounded-full border px-4 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
        on ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}

/** Six questions in one screen. Only the answers given become filters. */
export function FindFirm({ open, onClose, onApply }: { open: boolean; onClose: () => void; onApply: (view: View) => void }) {
  const [budget, setBudget] = useState<number | null>(null)
  const [size, setSize] = useState<Size>("10k")
  const [noKyc, setNoKyc] = useState(false)
  const [payout, setPayout] = useState<"instant" | "24h" | null>(null)
  const [styles, setStyles] = useState<PlanStyle[]>([])
  const [drawdown, setDrawdown] = useState<"tight" | "medium" | "wide" | "nodaily" | null>(null)
  const toggleStyle = (id: PlanStyle) => setStyles((cur) => (cur.includes(id) ? cur.filter((s) => s !== id) : [...cur, id]))

  return (
    <Modal open={open} onClose={onClose} title="Find my firm" variant="sheet">
      <form
        className="flex flex-col gap-6 p-4 sm:p-6"
        onSubmit={(e) => {
          e.preventDefault()
          onApply(quizView({ budget, size, noKyc, payout, styles, drawdown }))
        }}
      >
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">What is the most you want to pay?</legend>
          <div className="flex flex-wrap gap-2">
            <Pick on={budget === null} onClick={() => setBudget(null)}>Any</Pick>
            {pricePresets.map((v) => (
              <Pick key={v} on={budget === v} onClick={() => setBudget(v)}>{`Up to $${v.toLocaleString("en-US")}`}</Pick>
            ))}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Which account size?</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <Pick key={s.id} on={size === s.id} onClick={() => setSize(s.id)}>{s.label}</Pick>
            ))}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Program style</legend>
          <div className="flex flex-wrap gap-2">
            {planStyles.map((s) => (
              <Pick key={s.id} on={styles.includes(s.id)} onClick={() => toggleStyle(s.id)}>
                {s.label}
              </Pick>
            ))}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Drawdown room</legend>
          <div className="flex flex-wrap gap-2">
            <Pick on={drawdown === null} onClick={() => setDrawdown(null)}>Any</Pick>
            <Pick on={drawdown === "tight"} onClick={() => setDrawdown("tight")}>Tight</Pick>
            <Pick on={drawdown === "medium"} onClick={() => setDrawdown("medium")}>Medium</Pick>
            <Pick on={drawdown === "wide"} onClick={() => setDrawdown("wide")}>Wide</Pick>
            <Pick on={drawdown === "nodaily"} onClick={() => setDrawdown("nodaily")}>No daily</Pick>
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">ID check (KYC)</legend>
          <div className="flex flex-wrap gap-2">
            <Pick on={!noKyc} onClick={() => setNoKyc(false)}>Fine with it</Pick>
            <Pick on={noKyc} onClick={() => setNoKyc(true)}>I want no KYC</Pick>
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">How fast should payouts be?</legend>
          <div className="flex flex-wrap gap-2">
            <Pick on={payout === null} onClick={() => setPayout(null)}>Any</Pick>
            <Pick on={payout === "24h"} onClick={() => setPayout("24h")}>Within 24h</Pick>
            <Pick on={payout === "instant"} onClick={() => setPayout("instant")}>Instant</Pick>
          </div>
        </fieldset>
        <Button type="submit" size="lg" className="min-h-12">
          Show my matches
        </Button>
      </form>
    </Modal>
  )
}
