"use client"

import { useState, useSyncExternalStore } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { Button } from "@/components/ui/button"
import { codeFor, planPrice, plans, plansCheckedOn } from "@/content/firm-plans"
import { sizes } from "@/content/firm-rules"
import { firms, liveOffer, type Firm } from "@/content/site"
import { haptic } from "@/lib/haptic"
import { cn } from "@/lib/utils"

const noSubscribe = () => () => {}
const usd = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`

/** A firm's plans that have a discounted price at one size or more. */
function dealsFor(firm: Firm, inBrowser: boolean) {
  const offer = inBrowser ? liveOffer(firm) : null
  return plans
    .filter((plan) => plan.firm === firm.id)
    .flatMap((plan) => {
      const prices = sizes.flatMap((size) => {
        const price = planPrice(plan, size.id, true, offer)
        return price?.off ? [{ ...price, size: size.label }] : []
      })
      return prices.length ? [{ plan, prices }] : []
    })
}

export function SavingsCalculator() {
  // Time-limited offers are decided in the browser, so a built page never shows an ended one.
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false)
  const list = [...firms]
    .sort((a, b) => a.priority - b.priority)
    .flatMap((firm) => {
      const deals = dealsFor(firm, inBrowser)
      return deals.length ? [{ firm, deals }] : []
    })

  const [id, setId] = useState("goat")
  const [planId, setPlanId] = useState("")
  const [step, setStep] = useState(1)

  const { firm, deals } = list.find((d) => d.firm.id === id) ?? list[0]
  const { plan, prices } = deals.find((d) => d.plan.id === planId) ?? deals[0]
  const at = Math.min(step, prices.length - 1)
  const price = prices[at]
  const save = Math.round((price.list - price.pay) * 100) / 100
  const code = codeFor(plan, inBrowser ? liveOffer(firm) : null, firm.code)

  return (
    <div className="surface flex min-w-0 flex-col gap-3 rounded-2xl p-3 sm:gap-6 sm:p-6">
      <fieldset className="grid grid-cols-6 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
        <legend className="sr-only">Firm</legend>
        {list.map((d) => (
          <button
            key={d.firm.id}
            type="button"
            aria-pressed={d.firm.id === firm.id}
            aria-label={d.firm.name}
            title={d.firm.name}
            onClick={() => {
              haptic()
              setId(d.firm.id)
            }}
            className={cn(
              "grid aspect-square min-h-11 place-items-center rounded-xl border p-1 outline-none transition-[border-color,background-color,transform] focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 sm:size-16 sm:rounded-2xl",
              d.firm.id === firm.id ? "border-primary bg-primary/15" : "hover:border-primary/40",
            )}
          >
            <FirmLogo firm={d.firm} className="size-full max-h-8 max-w-8 rounded-lg sm:max-h-12 sm:max-w-12 sm:rounded-xl" />
          </button>
        ))}
      </fieldset>

      <div className="grid gap-3 lg:grid-cols-2 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-3 sm:gap-5">
          <h3 className="text-lg font-semibold sm:text-xl">{firm.name}</h3>
          {deals.length > 1 ? (
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {deals.map((d) => (
                <button
                  key={d.plan.id}
                  type="button"
                  aria-pressed={d.plan.id === plan.id}
                  onClick={() => {
                    haptic()
                    setPlanId(d.plan.id)
                  }}
                  className={cn(
                    "min-h-11 rounded-full border px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-4",
                    d.plan.id === plan.id ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground",
                  )}
                >
                  {d.plan.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{plan.name}</p>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-muted-foreground">Account size</span>
              <span className="font-mono text-xl tabular-nums sm:text-2xl">{price.size}</span>
            </span>
            {prices.length > 1 ? (
              <>
                <input
                  type="range"
                  min={0}
                  max={prices.length - 1}
                  value={at}
                  onChange={(e) => {
                    haptic()
                    setStep(Number(e.target.value))
                  }}
                  aria-valuetext={price.size}
                  className="h-11 min-h-11 w-full accent-primary"
                />
                <span aria-hidden className="flex justify-between gap-1 text-[11px] text-muted-foreground sm:text-xs">
                  {prices.map((p) => (
                    <span key={p.size} className="min-w-0 truncate">{p.size}</span>
                  ))}
                </span>
              </>
            ) : (
              <span className="text-xs text-muted-foreground">Only this size has a published price.</span>
            )}
          </label>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-3 sm:gap-4">
          <dl className="grid grid-cols-2 gap-2 sm:gap-3" aria-live="polite">
            <div className="rounded-xl border border-primary/40 bg-primary/10 p-3 sm:rounded-2xl sm:p-4">
              <dt className="text-xs text-muted-foreground sm:text-sm">You save</dt>
              <dd className="text-xl font-semibold tracking-tight text-primary tabular-nums sm:text-4xl">{usd(save)}</dd>
              <dd className="text-xs text-primary">{price.off}% off</dd>
            </div>
            <div className="surface-inset rounded-xl p-3 sm:rounded-2xl sm:p-4">
              <dt className="text-xs text-muted-foreground sm:text-sm">You pay</dt>
              <dd className="text-xl font-semibold tracking-tight tabular-nums sm:text-4xl">{usd(price.pay)}</dd>
              <dd className="text-xs text-muted-foreground">
                <s>{usd(price.list)}</s>
              </dd>
            </div>
          </dl>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {price.note ? `Discount ${price.note}. ` : ""}
            {price.verified ? "Verified at checkout. " : "Check the total at checkout. "}
            Prices read {plansCheckedOn}.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            {code ? <CopyCode code={code} className="w-full justify-between sm:w-auto sm:justify-start" /> : null}
            <Button asChild size="lg" className="min-h-12 w-full sm:w-auto">
              <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer" onClick={() => haptic(12)}>
                Open {firm.name}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
