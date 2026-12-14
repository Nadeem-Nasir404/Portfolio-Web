"use client"

import { ArrowUpRightIcon } from "lucide-react"
import { useState, type ReactNode } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { Button } from "@/components/ui/button"
import { best, firmRules, type FirmRules } from "@/content/firm-rules"
import { firms, maxPublicDiscount } from "@/content/site"
import { savings } from "@/lib/savings"
import { cn } from "@/lib/utils"

const MAX = 3

const options = firmRules.flatMap((rules) => {
  const firm = firms.find((f) => f.id === rules.id)
  return firm ? [{ rules, firm, discount: maxPublicDiscount(firm) }] : []
})

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)

type Row = { label: string; key: "target" | "daily" | "drawdown" | "split" | "payout"; prefer?: "low" | "high" }

const rows: Row[] = [
  { label: "Profit target", key: "target", prefer: "low" },
  { label: "Daily loss limit", key: "daily", prefer: "high" },
  { label: "Max drawdown", key: "drawdown", prefer: "high" },
  { label: "Profit split", key: "split", prefer: "high" },
  { label: "Payout", key: "payout" },
]

const unknown = <span className="text-muted-foreground">Check on firm&apos;s site</span>

function Value({ win, children }: { win: boolean; children: ReactNode }) {
  return win ? (
    <span className="inline-block rounded-lg bg-primary/15 px-2 py-1 font-semibold text-primary">
      {children}
      <span className="sr-only"> (best of the picked firms)</span>
    </span>
  ) : (
    <>{children}</>
  )
}

export function CompareTable() {
  const [ids, setIds] = useState(() => options.slice(0, MAX).map((o) => o.rules.id))
  const picked = ids.flatMap((id) => options.find((o) => o.rules.id === id) ?? [])

  // A fourth pick replaces the oldest; the last firm can't be removed.
  const toggle = (id: string) =>
    setIds((now) =>
      now.includes(id) ? (now.length > 1 ? now.filter((x) => x !== id) : now) : [...now, id].slice(-MAX),
    )

  // Rank what the buyer pays with my code, not the list price.
  const pay = (cents: number, discount: number | null) => (discount === null ? cents : savings(cents, discount).pay)
  const bestFee = best(
    picked.map((p) => (p.rules.feeCents === null ? null : pay(p.rules.feeCents, p.discount))),
    "low",
  )
  const cell = "border-t px-3 py-3 text-left align-top sm:px-4"
  const head = cn(cell, "sticky left-0 z-10 w-28 bg-background font-medium text-muted-foreground sm:w-44")

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-3 text-sm text-muted-foreground">Pick up to {MAX} firms</legend>
        {options.map(({ rules, firm }) => (
          <button
            key={rules.id}
            type="button"
            aria-pressed={ids.includes(rules.id)}
            onClick={() => toggle(rules.id)}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-full border py-1 pr-4 pl-1.5 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
              ids.includes(rules.id)
                ? "border-primary bg-primary text-primary-foreground"
                : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            <FirmLogo firm={firm} className="size-8 rounded-full" />
            {firm.name}
          </button>
        ))}
      </fieldset>

      <div className="surface overflow-x-auto rounded-3xl">
        <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: `${7 + picked.length * 11}rem` }}>
          <caption className="sr-only">Rules side by side for a $10K account</caption>
          <thead>
            <tr>
              <td className="sticky left-0 z-10 w-28 bg-background sm:w-44" />
              {picked.map(({ rules, firm }) => (
                <th key={rules.id} scope="col" className="px-3 py-4 text-left align-bottom sm:px-4">
                  <FirmLogo firm={firm} />
                  <span className="mt-2 block font-serif text-2xl font-black uppercase">{firm.name}</span>
                  <span className="block text-xs font-normal text-muted-foreground">{rules.plan}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className={head}>
                $10K fee
              </th>
              {picked.map(({ rules, firm, discount }) => (
                <td key={rules.id} className={cell}>
                  {rules.feeCents === null ? (
                    (rules.feeText ?? unknown)
                  ) : (
                    <>
                      <Value win={pay(rules.feeCents, discount) === bestFee}>
                        {money(pay(rules.feeCents, discount))}
                      </Value>
                      {discount === null ? null : (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          List {money(rules.feeCents)}, with {firm.perk}
                        </span>
                      )}
                    </>
                  )}
                </td>
              ))}
            </tr>
            {rows.map(({ label, key, prefer }) => {
              const top = prefer ? best(picked.map((p) => p.rules[key]?.value), prefer) : null
              return (
                <tr key={key}>
                  <th scope="row" className={head}>
                    {label}
                  </th>
                  {picked.map(({ rules }) => (
                    <td key={rules.id} className={cell}>
                      {rules[key] ? (
                        <Value win={top !== null && rules[key].value === top}>{rules[key].text}</Value>
                      ) : (
                        unknown
                      )}
                    </td>
                  ))}
                </tr>
              )
            })}
            <tr>
              <th scope="row" className={head}>
                My code
              </th>
              {picked.map((p) => (
                <Action key={p.rules.id} rules={p.rules} className={cell} />
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Action({ rules, className }: { rules: FirmRules; className: string }) {
  const firm = firms.find((f) => f.id === rules.id)!
  return (
    <td className={className}>
      <div className="flex flex-col items-start gap-2">
        <span className="font-medium">{firm.perk}</span>
        {firm.code ? <CopyCode code={firm.code} /> : null}
        <Button asChild>
          <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
            Open with my link
            <ArrowUpRightIcon data-icon="inline-end" />
          </a>
        </Button>
        <a
          href={rules.source}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Rules source
        </a>
      </div>
    </td>
  )
}
