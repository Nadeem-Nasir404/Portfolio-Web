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

/** Keep logo rows even: 5 columns for 10 firms, 6 for 12, and a balanced fallback otherwise. */
function logoColumnCount(count: number) {
  if (count <= 1) return 1
  if (count <= 6) return count
  if (count % 5 === 0) return 5
  if (count % 6 === 0) return 6
  if (count % 4 === 0) return 4
  return count <= 10 ? 5 : 6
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
  const cols = logoColumnCount(list.length)

  return (
    <div className="surface flex min-w-0 flex-col gap-2.5 rounded-2xl p-3.5 sm:gap-6 sm:rounded-3xl sm:p-6">
      <fieldset className="min-w-0">
        <legend className="sr-only">Firm</legend>
        <div
          className={cn(
            "grid w-full justify-items-center gap-2 sm:w-fit sm:justify-items-stretch",
            cols === 1 && "grid-cols-1",
            cols === 2 && "grid-cols-2",
            cols === 3 && "grid-cols-3",
            cols === 4 && "grid-cols-4",
            cols === 5 && "grid-cols-5",
            cols === 6 && "grid-cols-6",
          )}
        >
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
                "grid aspect-square h-auto w-full max-h-11 max-w-11 place-items-center rounded-xl border p-0.5 outline-none transition-[border-color,background-color,transform] focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 sm:size-14 sm:max-h-none sm:max-w-none sm:rounded-2xl sm:p-1",
                d.firm.id === firm.id
                  ? "border-primary bg-primary/15 ring-2 ring-primary"
                  : "border-border hover:border-primary/40",
              )}
            >
              <FirmLogo firm={d.firm} className="size-[78%] max-h-8 max-w-8 rounded-lg sm:size-10 sm:max-h-10 sm:max-w-10 sm:rounded-xl" />
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-2.5 lg:grid-cols-2 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-2.5 sm:gap-5">
          <h3 className="text-base font-bold sm:text-xl">{firm.name}</h3>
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
                    "rounded-full border px-3 py-1 text-xs outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-11 sm:px-4 sm:py-2 sm:text-sm",
                    d.plan.id === plan.id ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground",
                  )}
                >
                  {d.plan.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground sm:text-sm">{plan.name}</p>
          )}
          <label className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-xs text-muted-foreground">Account size</span>
              <span className="text-lg font-bold tabular-nums sm:text-2xl">{price.size}</span>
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
                  className="h-8 w-full accent-primary sm:h-11"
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

        <div className="flex min-w-0 flex-col justify-between gap-2.5 sm:gap-4">
          <dl className="grid grid-cols-2 gap-2" aria-live="polite">
            <div className="rounded-xl border border-primary/40 bg-primary/10 p-2.5 sm:rounded-2xl sm:p-4">
              <dt className="text-xs text-muted-foreground">You save</dt>
              <dd className="text-xl font-bold tracking-tight text-primary tabular-nums sm:text-4xl">{usd(save)}</dd>
              <dd className="text-[11px] text-primary sm:text-xs">{price.off}% off</dd>
            </div>
            <div className="surface-inset rounded-xl p-2.5 sm:rounded-2xl sm:p-4">
              <dt className="text-xs text-muted-foreground">You pay</dt>
              <dd className="text-xl font-bold tracking-tight tabular-nums sm:text-4xl">{usd(price.pay)}</dd>
              <dd className="text-[11px] text-muted-foreground sm:text-xs">
                <s>{usd(price.list)}</s>
              </dd>
            </div>
          </dl>
          <p className="text-[11px] text-muted-foreground sm:text-sm">
            {price.note ? `Discount ${price.note}. ` : ""}
            {price.verified ? "Verified at checkout. " : "Check the total at checkout. "}
            Prices read {plansCheckedOn}.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            {code ? <CopyCode compact code={code} className="w-full justify-between sm:w-auto sm:justify-start" /> : null}
            <Button asChild size="lg" className="h-10 min-h-10 w-full sm:h-11 sm:min-h-11 sm:w-auto">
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
