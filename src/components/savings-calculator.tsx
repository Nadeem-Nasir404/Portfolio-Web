"use client"

import { useState } from "react"

import { CopyCode } from "@/components/copy-code"
import { Button } from "@/components/ui/button"
import { firms, maxPublicDiscount, sortByDiscount } from "@/content/site"
import { savings } from "@/lib/savings"
import { cn } from "@/lib/utils"

const deals = sortByDiscount(firms).flatMap((firm) => {
  const percent = maxPublicDiscount(firm)
  return percent === null ? [] : [{ firm, percent }]
})

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)

/** The visitor supplies the price, so no firm's prices are stored or guessed here. */
export function SavingsCalculator() {
  const [id, setId] = useState(deals[0].firm.id)
  const [price, setPrice] = useState(300)
  const { firm, percent } = deals.find((d) => d.firm.id === id) ?? deals[0]
  const { save, pay } = savings(price * 100, percent)

  return (
    <div className="surface grid gap-8 rounded-3xl p-5 sm:p-8 lg:grid-cols-2">
      <div className="flex flex-col gap-6">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Firm</legend>
          {deals.map((d) => (
            <button
              key={d.firm.id}
              type="button"
              aria-pressed={d.firm.id === firm.id}
              onClick={() => setId(d.firm.id)}
              className={cn(
                "min-h-11 rounded-full border px-4 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                d.firm.id === firm.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {d.firm.name}
            </button>
          ))}
        </fieldset>
        <label className="flex flex-col gap-3">
          <span className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-muted-foreground">Challenge price</span>
            <span className="font-mono text-2xl">{money(price * 100)}</span>
          </span>
          <input
            type="range"
            min={20}
            max={1500}
            step={5}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            aria-valuetext={money(price * 100)}
            className="h-11 w-full accent-primary"
          />
        </label>
      </div>
      <div className="flex flex-col justify-between gap-5">
        <dl className="grid grid-cols-2 gap-3" aria-live="polite">
          <div className="rounded-2xl border border-primary/40 bg-primary/10 p-4">
            <dt className="text-sm text-muted-foreground">You save</dt>
            <dd className="font-serif text-3xl tracking-tight text-primary sm:text-5xl">{money(save)}</dd>
          </div>
          <div className="surface-inset rounded-2xl p-4">
            <dt className="text-sm text-muted-foreground">You pay</dt>
            <dd className="font-serif text-3xl tracking-tight sm:text-5xl">{money(pay)}</dd>
          </div>
        </dl>
        <p className="text-sm text-muted-foreground">
          {firm.name}: {firm.perk}. Check the final price at checkout.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {firm.code ? <CopyCode code={firm.code} /> : null}
          <Button asChild size="lg" className="min-h-11">
            <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
              Open with my link
            </a>
          </Button>
        </div>
      </div>
    </div>
  )
}
