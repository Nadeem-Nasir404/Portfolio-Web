"use client"

import { ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useState } from "react"

import { FirmLogo } from "@/components/firm-logo"
import { FirmOffer } from "@/components/firm-offer"
import { Modal } from "@/components/modal"
import { Button } from "@/components/ui/button"
import { plans, plansCheckedOn } from "@/content/firm-plans"
import { checkedOn, firmRules, rows, sizes } from "@/content/firm-rules"
import { firms } from "@/content/site"
import { cn } from "@/lib/utils"

const tabs = ["Plans", "Rules", "Warnings", "Links"] as const
type Tab = (typeof tabs)[number]

const ring = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
const usd = (v: number) => `$${v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0 })}`
const pct = (v: number | null, zero: string) => (v === null ? "Not published" : v === 0 ? zero : `${v}%`)

/** Every firm that has a plan, in site order, for the previous and next buttons. */
const order = firms.filter((f) => plans.some((p) => p.firm === f.id)).sort((a, b) => a.priority - b.priority)

export function FirmDialog({ firmId, onClose, onSwitch }: { firmId: string | null; onClose: () => void; onSwitch: (id: string) => void }) {
  const [tab, setTab] = useState<Tab>("Plans")
  const firm = firms.find((f) => f.id === firmId) ?? null
  const rules = firmRules.find((f) => f.id === firmId)
  const index = firm ? order.findIndex((f) => f.id === firm.id) : -1
  const go = (step: number) => {
    const next = order[(index + step + order.length) % order.length]
    setTab("Plans")
    onSwitch(next.id)
  }

  return (
    <Modal open={Boolean(firm && rules)} onClose={onClose} title={firm?.name ?? "Firm"} wide>
      {firm && rules ? (
        <div className="flex flex-col gap-5 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <FirmLogo firm={firm} />
            <p className="min-w-0 flex-1 text-sm text-muted-foreground">{firm.note}</p>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous firm" onClick={() => go(-1)} className={cn("grid size-11 place-items-center rounded-full border hover:border-primary/40", ring)}>
                <ChevronLeftIcon aria-hidden className="size-4" />
              </button>
              <button type="button" aria-label="Next firm" onClick={() => go(1)} className={cn("grid size-11 place-items-center rounded-full border hover:border-primary/40", ring)}>
                <ChevronRightIcon aria-hidden className="size-4" />
              </button>
            </div>
          </div>

          <div role="tablist" aria-label="About this firm" className="flex gap-2 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full border px-4 text-sm transition-colors",
                  ring,
                  tab === t ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div role="tabpanel" className="flex flex-col gap-4">
            {tab === "Plans" ? (
              <>
                <div className="overflow-x-auto rounded-2xl border">
                  <table className="w-full min-w-[34rem] border-collapse text-sm tabular-nums">
                    <caption className="sr-only">List prices by account size</caption>
                    <thead>
                      <tr className="text-left text-muted-foreground">
                        <th scope="col" className="px-3 py-2 font-medium">Plan</th>
                        {sizes.map((s) => (
                          <th key={s.id} scope="col" className="px-2 py-2 text-right font-medium">{s.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {plans
                        .filter((p) => p.firm === firm.id)
                        .map((p) => (
                          <tr key={p.id} className="border-t align-top">
                            <th scope="row" className="px-3 py-2 text-left font-medium">
                              {p.name}
                              <span className="block text-xs font-normal text-muted-foreground">
                                {p.type} · target {pct(p.target, "none")} · daily {pct(p.daily, "none")} · drawdown {pct(p.drawdown, "none")}
                                {p.drawdownType ? ` ${p.drawdownType}` : ""} · split {pct(p.split, "none")}
                              </span>
                            </th>
                            {p.prices.map((v, i) => (
                              <td key={sizes[i].id} className={cn("px-2 py-2 text-right", v === null && "text-muted-foreground")}>
                                {v === null ? "–" : usd(v)}
                              </td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-muted-foreground">
                  List prices in USD, read {plansCheckedOn}. A dash means the firm does not sell that size or does not publish the price.
                </p>
              </>
            ) : null}

            {tab === "Rules" ? (
              <>
                <dl className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2">
                  {rows
                    .filter((r) => r.id !== "price" && r.id !== "code")
                    .map((r) => {
                      const cell = rules.cells[r.id as keyof typeof rules.cells]
                      return (
                        <div key={r.id} className="bg-background p-3">
                          <dt className="text-xs text-muted-foreground">{r.label}</dt>
                          <dd className={cn("text-sm", !cell && "text-muted-foreground")}>
                            {cell ? cell.text : "Not published"}
                            {cell?.tag === "conflict" ? <span className="block text-xs text-chart-4">Official pages differ</span> : null}
                            {cell?.source ? (
                              <a href={cell.source} target="_blank" rel="noopener noreferrer" className="block w-fit py-1 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                                Source
                              </a>
                            ) : null}
                          </dd>
                        </div>
                      )
                    })}
                </dl>
                <p className="text-xs text-muted-foreground">Rules are read for the main plan ({rules.plan}), checked {checkedOn}.</p>
              </>
            ) : null}

            {tab === "Warnings" ? (
              <>
                <ul className="flex list-disc flex-col gap-2 pl-5 text-sm marker:text-chart-4">
                  {rules.warn.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
                <div className="surface-inset flex flex-col gap-2 rounded-2xl p-4 text-sm">
                  <p className="font-medium">Discount</p>
                  <p className="text-muted-foreground">{rules.cells.code?.text ?? "No public discount published."}</p>
                  <FirmOffer firm={firm} />
                  {firm.code ? (
                    <p>
                      Code <span className="font-mono font-semibold">{firm.code}</span>
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}

            {tab === "Links" ? (
              <ul className="flex flex-col gap-2 text-sm">
                {[
                  { label: "Visit with my link", href: firm.referralUrl, rel: "sponsored noopener noreferrer" },
                  firm.officialUrl ? { label: "Official website", href: firm.officialUrl, rel: "noopener noreferrer" } : null,
                  firm.xUrl ? { label: `X: ${firm.xHandle ?? "official account"}`, href: firm.xUrl, rel: "noopener noreferrer" } : null,
                  ...[...new Set(plans.filter((p) => p.firm === firm.id).map((p) => p.source))].map((href) => ({ label: `Plan source: ${new URL(href).hostname}`, href, rel: "noopener noreferrer" })),
                ].flatMap((l) =>
                  l ? (
                    <li key={l.href + l.label}>
                      <a href={l.href} target="_blank" rel={l.rel} className={cn("flex min-h-11 items-center justify-between gap-2 rounded-xl border px-4 hover:border-primary/40", ring)}>
                        {l.label}
                        <ArrowUpRightIcon aria-hidden className="size-4 shrink-0" />
                      </a>
                    </li>
                  ) : [],
                )}
              </ul>
            ) : null}
          </div>

          <Button asChild className="min-h-12">
            <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
              Visit {firm.name}
              <ArrowUpRightIcon data-icon="inline-end" />
            </a>
          </Button>
        </div>
      ) : null}
    </Modal>
  )
}
