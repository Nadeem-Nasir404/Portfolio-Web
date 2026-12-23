"use client"

import { useMemo, useState, useSyncExternalStore } from "react"

import { plans, planPrice } from "@/content/firm-plans"
import { sizes, type Size } from "@/content/firm-rules"
import { firms, liveOffer, type Firm } from "@/content/site"
import type { FirmRate } from "@/lib/cashback/rates"
import { trueCost } from "@/lib/firm-facts"
import { cn } from "@/lib/utils"

const noSubscribe = () => () => {}
const usd = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0 })}`

/** `rates` are the saved cashback rates by firm id, passed in from the server so they match /cashback. */
export function TrueCost({ firmId, rates }: { firmId?: string; rates: Record<string, FirmRate> }) {
  const [id, setId] = useState(firmId ?? firms[0]?.id ?? "")
  const [size, setSize] = useState<Size>("10k")
  const firm = firms.find((item) => item.id === id) ?? null
  const offer = useSyncExternalStore(noSubscribe, () => (firm ? liveOffer(firm) : null), () => null)
  const choices = useMemo(() => plans.filter((plan) => plan.firm === id && planPrice(plan, size, true, offer)), [id, size, offer])
  const [planId, setPlanId] = useState(choices[0]?.id ?? "")
  const plan = choices.find((item) => item.id === planId) ?? choices[0] ?? null
  const price = plan ? planPrice(plan, size, true, offer) : null
  const cost = price && firm ? trueCost(price.pay, rates[firm.id]) : null

  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => event.preventDefault()}>
      {firmId ? null : (
        <label className="flex flex-col gap-1 text-sm">
          Firm
          <select value={id} onChange={(event) => { setId(event.target.value); setPlanId("") }} className="h-11 rounded-lg border bg-background px-3">
            {[...firms].sort((a, b) => a.name.localeCompare(b.name)).map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
      )}
      <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
        {sizes.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={size === item.id}
            onClick={() => { setSize(item.id); setPlanId("") }}
            className={cn("min-h-11 rounded-full border px-3 text-sm", size === item.id && "border-primary bg-primary text-primary-foreground")}
          >
            {item.label}
          </button>
        ))}
      </div>
      {choices.length ? (
        <label className="flex flex-col gap-1 text-sm">
          Plan
          <select value={plan?.id ?? ""} onChange={(event) => setPlanId(event.target.value)} className="h-11 rounded-lg border bg-background px-3">
            {choices.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
      ) : (
        <p className="text-sm text-muted-foreground">No published price at this size.</p>
      )}
      {price && cost ? <CostLines price={price.pay} list={price.list} off={price.off} cost={cost} firm={firm} /> : null}
      <p className="text-xs text-muted-foreground">Cashback uses the first-purchase rate in the cashback table. A later purchase can be a different rate.</p>
    </form>
  )
}

function CostLines({
  price,
  list,
  off,
  cost,
  firm,
}: {
  price: number
  list: number
  off: number
  cost: ReturnType<typeof trueCost>
  firm: Firm | null
}) {
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-3">
      <div className="rounded-xl border px-3 py-2">
        <dt className="text-xs text-muted-foreground">After code{firm?.code ? ` (${firm.code})` : ""}</dt>
        <dd className="font-semibold tabular-nums">{usd(price)}</dd>
        {off ? <dd className="text-xs text-muted-foreground"><s>{usd(list)}</s> {off}% off</dd> : null}
      </div>
      <div className="rounded-xl border px-3 py-2">
        <dt className="text-xs text-muted-foreground">Cashback</dt>
        <dd className="font-semibold tabular-nums">{cost.cashback === null ? "No rate in the table" : usd(cost.cashback)}</dd>
        {cost.rateBp ? <dd className="text-xs text-muted-foreground">{cost.rateBp / 100}% of the price</dd> : null}
      </div>
      <div className="rounded-xl border px-3 py-2">
        <dt className="text-xs text-muted-foreground">{cost.cashback === null ? "Code only" : "After cashback"}</dt>
        <dd className="font-semibold tabular-nums">{usd(cost.net)}</dd>
      </div>
    </dl>
  )
}
