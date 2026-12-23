"use client"

import {
  CheckIcon,
  ChevronDownIcon,
  LinkIcon,
} from "lucide-react"
import Link from "next/link"
import { useState, useSyncExternalStore } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { FindFirm } from "@/components/find-firm"
import { FirmDialog } from "@/components/firm-dialog"
import { Button } from "@/components/ui/button"
import {
  codeFor,
  matches,
  maxPicked,
  parseView,
  planPrice,
  plans,
  viewQuery,
  type Plan,
  type PriceMode,
  type SortMode,
  type View,
} from "@/content/firm-plans"
import { best, checkedOn, firmRules, rows, sizes, type RowId } from "@/content/firm-rules"
import { firms, liveOffer, type Firm } from "@/content/site"
import type { FirmRate } from "@/lib/cashback/rates"
import { payoutLabel, trueCost } from "@/lib/firm-facts"
import { haptic } from "@/lib/haptic"
import { cn } from "@/lib/utils"

type Option = { plan: Plan; firm: Firm }
type Cost = {
  list: number
  pay: number
  off: number
  cashback: number | null
  net: number
  rateBp: number
}

const options: Option[] = plans.flatMap((plan) => {
  const firm = firms.find((f) => f.id === plan.firm)
  return firm ? [{ plan, firm }] : []
})

const rulesOf = (id: string) => firmRules.find((f) => f.id === id)
const usd = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`
const percent = (v: number | null, zero = "None") => (v === null ? "Not published" : v === 0 ? zero : `${v}%`)
const noSubscribe = () => () => {}
const ring = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
const sizePills = sizes.filter((size) => size.id !== "200k")

const priceModes: { id: PriceMode; label: string }[] = [
  { id: "sticker", label: "Sticker" },
  { id: "code", label: "After Code" },
  { id: "cashback", label: "After Cashback" },
]
const sorts: { id: SortMode; label: string }[] = [
  { id: "az", label: "A–Z" },
  { id: "price", label: "Lowest Price" },
  { id: "split", label: "Highest Split" },
  { id: "discount", label: "Biggest Discount" },
]
const quickFilters = [
  { id: "1-step", label: "1-Step" },
  { id: "2-step", label: "2-Step" },
  { id: "instant", label: "Instant" },
  { id: "nodaily", label: "No Daily Loss" },
  { id: "split80", label: "80%+ Split" },
  { id: "under100", label: "Under $100" },
  { id: "under250", label: "Under $250" },
] as const

function shownPrice(cost: Cost | null, mode: PriceMode) {
  if (!cost) return null
  if (mode === "sticker") return cost.list
  if (mode === "cashback") return cost.net
  return cost.pay
}

function pairSlug(a: string, b: string) {
  const [left, right] = [a, b].sort()
  return `${left}-vs-${right}`
}

export function CompareTable({ rates }: { rates: Record<string, FirmRate> }) {
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "")
  const [chosen, setChosen] = useState<View | null>(null)
  const [firmId, setFirmId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [quiz, setQuiz] = useState(false)
  const view = chosen ?? parseView(search)
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false)

  const change = (patch: Partial<View>) => {
    const next = { ...view, ...patch }
    setChosen(next)
    window.history.replaceState(null, "", `${window.location.pathname}${viewQuery(next)}`)
  }

  const offerOf = (firm: Firm) => (inBrowser ? liveOffer(firm) : null)
  const costOf = ({ plan, firm }: Option): Cost | null => {
    const price = planPrice(plan, view.size, true, offerOf(firm))
    if (!price) return null
    const cash = trueCost(price.pay, rates[firm.id])
    return { list: price.list, pay: price.pay, off: price.off, cashback: cash.cashback, net: cash.net, rateBp: cash.rateBp }
  }
  const codeOf = ({ plan, firm }: Option) => codeFor(plan, offerOf(firm), firm.code)

  const typeOn = (id: string) => view.filters.type?.length === 1 && view.filters.type[0] === id
  const quickOn = (id: (typeof quickFilters)[number]["id"]) => {
    if (id === "1-step" || id === "2-step" || id === "instant") return typeOn(id)
    if (id === "nodaily") return view.filters.daily?.length === 1 && view.filters.daily[0] === "none"
    if (id === "split80") return view.splitMin === 80
    if (id === "under100") return view.max === 100
    return view.max === 250
  }
  const toggleQuick = (id: (typeof quickFilters)[number]["id"]) => {
    haptic()
    if (id === "1-step" || id === "2-step" || id === "instant") {
      const filters = { ...view.filters }
      if (typeOn(id)) delete filters.type
      else filters.type = [id]
      change({ filters })
      return
    }
    if (id === "nodaily") {
      const filters = { ...view.filters }
      if (quickOn("nodaily")) delete filters.daily
      else filters.daily = ["none"]
      change({ filters })
      return
    }
    if (id === "split80") {
      change({ splitMin: view.splitMin === 80 ? null : 80 })
      return
    }
    const cap = id === "under100" ? 100 : 250
    change({ max: view.max === cap ? null : cap })
  }

  const pool = options.filter((o) => {
    const cost = costOf(o)
    const price = shownPrice(cost, view.priceMode)
    if (!matches(o.plan, view.filters, price, view.max)) return false
    if (view.styles.length && !view.styles.includes(o.plan.style)) return false
    if (view.splitMin !== null && (o.plan.split === null || o.plan.split < view.splitMin)) return false
    return true
  })

  const ranked = [...pool].sort((a, b) => {
    if (view.sort === "az") {
      const names = a.firm.name.localeCompare(b.firm.name)
      return names !== 0 ? names : a.plan.name.localeCompare(b.plan.name)
    }
    if (view.sort === "price") {
      return (shownPrice(costOf(a), view.priceMode) ?? Infinity) - (shownPrice(costOf(b), view.priceMode) ?? Infinity)
    }
    if (view.sort === "split") {
      return (b.plan.split ?? -1) - (a.plan.split ?? -1)
    }
    return (costOf(b)?.off ?? -1) - (costOf(a)?.off ?? -1)
  })

  const legend = firms.find((firm) => firm.id === "legend")
  const showLegend =
    Boolean(legend) &&
    !view.filters.type?.length &&
    !view.filters.daily?.length &&
    view.splitMin === null &&
    view.max === null &&
    !view.styles.length

  const picked = view.picked.flatMap((id) => options.find((o) => o.plan.id === id) ?? [])
  const toggle = (id: string) => {
    haptic()
    if (view.picked.includes(id)) change({ picked: view.picked.filter((x) => x !== id) })
    else change({ picked: [...view.picked, id].slice(-maxPicked) })
  }

  const copyLink = async () => {
    haptic()
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${viewQuery(view)}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* The address bar already holds the same link. */
    }
  }

  const sizeLabel = sizes.find((s) => s.id === view.size)!.label
  const countLabel = `${ranked.length} ${ranked.length === 1 ? "plan" : "plans"}`

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <section aria-label="Compare controls" className="surface flex min-w-0 flex-col gap-3 rounded-2xl p-3.5 sm:p-5">
        <div className="flex flex-wrap gap-1.5">
          {sizePills.map((size) => (
            <button
              key={size.id}
              type="button"
              aria-pressed={view.size === size.id}
              onClick={() => {
                haptic()
                change({ size: size.id })
              }}
              className={cn(
                "min-h-9 rounded-full border px-3 text-xs font-medium",
                ring,
                view.size === size.id ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {size.label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={view.size === "200k"}
            onClick={() => {
              haptic()
              change({ size: "200k" })
            }}
            className={cn(
              "min-h-9 rounded-full border px-3 text-xs font-medium",
              ring,
              view.size === "200k" ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            $200K
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {quickFilters.map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={quickOn(chip.id)}
              onClick={() => toggleQuick(chip.id)}
              className={cn(
                "min-h-9 rounded-full border px-3 text-xs font-medium whitespace-nowrap",
                ring,
                quickOn(chip.id) ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap rounded-full border p-0.5">
            {priceModes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                aria-pressed={view.priceMode === mode.id}
                onClick={() => {
                  haptic()
                  change({ priceMode: mode.id })
                }}
                className={cn(
                  "min-h-9 rounded-full px-3 text-xs font-medium",
                  ring,
                  view.priceMode === mode.id ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              Sort
              <select
                value={view.sort}
                onChange={(e) => change({ sort: e.target.value as SortMode })}
                className={cn("h-9 rounded-full border bg-background px-3 text-xs text-foreground", ring)}
              >
                {sorts.map((sort) => (
                  <option key={sort.id} value={sort.id}>
                    {sort.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={copyLink}
              className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs", ring)}
            >
              <LinkIcon aria-hidden className="size-3.5" />
              {copied ? "Link copied" : "Share link"}
            </button>
            <button type="button" onClick={() => setQuiz(true)} className={cn("min-h-9 rounded-full border px-3 text-xs", ring)}>
              Find my firm
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {countLabel} at {sizeLabel}
          </p>
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-pressed={view.mode !== "side"}
              onClick={() => change({ mode: "table" })}
              className={cn("min-h-9 rounded-full border px-3 text-xs", ring, view.mode !== "side" ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground")}
            >
              Plans
            </button>
            <button
              type="button"
              aria-pressed={view.mode === "side"}
              onClick={() => change({ mode: "side" })}
              className={cn("min-h-9 rounded-full border px-3 text-xs", ring, view.mode === "side" ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground")}
            >
              Side by side{picked.length ? ` (${picked.length})` : ""}
            </button>
          </div>
        </div>
      </section>

      {view.mode === "side" ? (
        <SideBySide
          picked={picked}
          view={view}
          rates={rates}
          costOf={costOf}
          codeOf={codeOf}
          toggle={toggle}
          change={change}
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {ranked.map((o) => (
            <PlanRow
              key={o.plan.id}
              option={o}
              view={view}
              cost={costOf(o)}
              code={codeOf(o)}
              open={openId === o.plan.id}
              picked={view.picked.includes(o.plan.id)}
              onOpen={() => setOpenId((cur) => (cur === o.plan.id ? null : o.plan.id))}
              onPick={() => toggle(o.plan.id)}
              onFirm={() => setFirmId(o.firm.id)}
            />
          ))}
          {showLegend && legend ? (
            <li className="surface flex items-center gap-3 rounded-2xl px-3 py-3">
              <FirmLogo firm={legend} className="size-9 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{legend.name}</p>
                <p className="text-xs text-muted-foreground">No published plan prices</p>
              </div>
              {rates.legend?.firstBp ? (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                  {rates.legend.firstBp / 100}% cashback
                </span>
              ) : null}
              <Link href="/firms/legend" className="text-xs text-primary underline-offset-4 hover:underline">
                Firm details →
              </Link>
            </li>
          ) : null}
          {!ranked.length && !showLegend ? (
            <li className="surface rounded-2xl p-4 text-sm text-muted-foreground">No plan fits every choice. Clear a filter and try again.</li>
          ) : null}
        </ul>
      )}

      {view.mode !== "side" && picked.length > 1 ? (
        <Button
          size="lg"
          className="sticky bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-20 min-h-11 self-center rounded-full px-5 shadow-lg md:bottom-6"
          onClick={() => {
            haptic(12)
            change({ mode: "side" })
          }}
        >
          Compare {picked.length} side by side
        </Button>
      ) : null}

      <FindFirm
        open={quiz}
        onClose={() => setQuiz(false)}
        onApply={(next) => {
          change({ size: next.size, max: next.max, filters: next.filters, styles: next.styles, mode: view.mode === "side" ? "table" : view.mode })
          setQuiz(false)
        }}
      />
      <FirmDialog firmId={firmId} onClose={() => setFirmId(null)} onSwitch={setFirmId} />
    </div>
  )
}

function PlanRow({
  option,
  view,
  cost,
  code,
  open,
  picked,
  onOpen,
  onPick,
  onFirm,
}: {
  option: Option
  view: View
  cost: Cost | null
  code: string | null
  open: boolean
  picked: boolean
  onOpen: () => void
  onPick: () => void
  onFirm: () => void
}) {
  const { plan, firm } = option
  const price = shownPrice(cost, view.priceMode)
  const rules = rulesOf(firm.id)
  return (
    <li className="surface min-w-0 rounded-2xl">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          haptic()
          onOpen()
        }}
        className={cn("flex w-full min-w-0 items-center gap-2.5 px-3 py-2.5 text-left", ring)}
      >
        <FirmLogo firm={firm} className="size-9 shrink-0 rounded-lg" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{firm.name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {plan.name} · {plan.type}
          </span>
        </span>
        {cost?.rateBp ? (
          <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary sm:px-2 sm:text-[11px]">
            {cost.rateBp / 100}% cashback
          </span>
        ) : null}
        <span className="shrink-0 text-sm font-semibold tabular-nums">{price === null ? "—" : usd(price)}</span>
        <ChevronDownIcon aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="flex flex-col gap-3 border-t px-3 py-3">
          <dl className="grid grid-cols-2 gap-2">
            {[
              ["Profit Target", percent(plan.target)],
              ["Daily Loss", percent(plan.daily, "None")],
              ["Max Drawdown", percent(plan.drawdown)],
              ["Profit Split", percent(plan.split)],
              ["Payout Frequency", payoutLabel(firm.id) ?? rules?.cells.frequency?.text ?? "Not published"],
              ["KYC", rules?.cells.kyc?.short ?? rules?.cells.kyc?.text ?? "Not published"],
            ].map(([label, value]) => (
              <div key={label} className="surface-inset rounded-xl p-2.5">
                <dt className="text-[11px] text-muted-foreground">{label}</dt>
                <dd className="text-sm font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          {cost ? (
            <p className="text-xs text-muted-foreground">
              Sticker {usd(cost.list)} → After Code {usd(cost.pay)}
              {cost.cashback !== null ? ` → After Cashback ${usd(cost.net)}` : " → No cashback rate in the table"}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">No published price at this size.</p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {code ? <CopyCode compact code={code} className="w-full justify-between sm:w-auto" /> : null}
            <Button asChild className="min-h-10">
              <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
                Open {firm.name}
              </a>
            </Button>
            <Button type="button" variant={picked ? "default" : "outline"} className="min-h-10" onClick={onPick}>
              {picked ? "Selected" : "Compare"}
            </Button>
            <Link href={`/firms/${firm.id}`} className="inline-flex min-h-10 items-center text-xs text-primary underline-offset-4 hover:underline">
              Firm details →
            </Link>
            <button type="button" onClick={onFirm} className="sr-only">
              Open {firm.name} details
            </button>
          </div>
        </div>
      ) : null}
    </li>
  )
}

function SideBySide({
  picked,
  view,
  rates,
  costOf,
  codeOf,
  toggle,
  change,
}: {
  picked: Option[]
  view: View
  rates: Record<string, FirmRate>
  costOf: (o: Option) => Cost | null
  codeOf: (o: Option) => string | null
  toggle: (id: string) => void
  change: (patch: Partial<View>) => void
}) {
  const [onlyDiff, setOnlyDiff] = useState(false)

  if (!picked.length) {
    return (
      <div className="surface flex flex-col items-start gap-3 rounded-2xl p-4">
        <p className="text-sm">Pick plans with Compare, then open Side by side.</p>
        <Button className="min-h-11" onClick={() => change({ mode: "table" })}>
          Choose plans
        </Button>
      </div>
    )
  }

  const shown = picked.slice(0, 2)
  const pair = shown.length === 2 ? pairSlug(shown[0].firm.id, shown[1].firm.id) : null

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          aria-pressed={onlyDiff}
          onClick={() => setOnlyDiff((v) => !v)}
          className={cn("min-h-9 rounded-full border px-3 text-xs", ring, onlyDiff ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground")}
        >
          Differences only
        </button>
        {pair ? (
          <Link href={`/compare/${pair}`} className="text-xs text-primary underline-offset-4 hover:underline">
            Open head-to-head →
          </Link>
        ) : null}
      </div>

      <div className="md:hidden">
        <div className="mb-3 grid grid-cols-2 gap-2">
          {shown.map((o, index) => (
            <label key={`${o.plan.id}-${index}`} className="flex min-w-0 flex-col gap-1 text-xs">
              Firm
              <select
                value={o.firm.id}
                onChange={(e) => {
                  const next = options.find((item) => item.firm.id === e.target.value)
                  if (!next) return
                  const ids = shown.map((item) => item.plan.id)
                  ids[index] = next.plan.id
                  change({ picked: [...new Set(ids)].slice(0, maxPicked) })
                }}
                className={cn("h-10 w-full min-w-0 rounded-xl border bg-background px-2", ring)}
              >
                {firms.filter((firm) => options.some((item) => item.firm.id === firm.id)).map((firm) => (
                  <option key={firm.id} value={firm.id}>
                    {firm.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <MobileCompare list={shown} view={view} costOf={costOf} codeOf={codeOf} onlyDiff={onlyDiff} />
      </div>

      <div className="hidden md:block">
        <CompareGrid list={picked} view={view} costOf={costOf} codeOf={codeOf} onlyDiff={onlyDiff} rates={rates} />
      </div>

      <div className="flex flex-wrap gap-2">
        {picked.map((o) => (
          <button key={o.plan.id} type="button" onClick={() => toggle(o.plan.id)} className={cn("min-h-9 rounded-full border px-3 text-xs", ring)}>
            Remove {o.firm.name}
          </button>
        ))}
      </div>
    </div>
  )
}

function compareRows(
  list: Option[],
  view: View,
  costOf: (o: Option) => Cost | null,
  onlyDiff: boolean,
) {
  const differs = (values: string[]) => !onlyDiff || list.length < 2 || new Set(values).size > 1
  const prices = list.map((o) => shownPrice(costOf(o), view.priceMode))
  const cheapest = best(prices, "low")
  const rowsOut: { id: string; label: string; values: string[]; better: boolean[] }[] = []
  if (differs(prices.map((p) => String(p)))) {
    rowsOut.push({
      id: "price",
      label: "Price",
      values: prices.map((p) => (p === null ? "Not published" : usd(p))),
      better: prices.map((p) => cheapest !== null && p === cheapest),
    })
  }
  const planRows = [
    { id: "target", label: "Profit Target", values: list.map((o) => percent(o.plan.target)), scores: list.map((o) => o.plan.target), prefer: "low" as const },
    { id: "daily", label: "Daily Loss", values: list.map((o) => percent(o.plan.daily, "None")), scores: list.map((o) => (o.plan.daily === 0 ? Infinity : o.plan.daily)), prefer: "high" as const },
    { id: "drawdown", label: "Max Drawdown", values: list.map((o) => percent(o.plan.drawdown)), scores: list.map((o) => o.plan.drawdown), prefer: "high" as const },
    { id: "split", label: "Profit Split", values: list.map((o) => percent(o.plan.split)), scores: list.map((o) => o.plan.split), prefer: "high" as const },
    { id: "payout", label: "Payout Frequency", values: list.map((o) => payoutLabel(o.firm.id) ?? "Not published") },
    { id: "kyc", label: "KYC", values: list.map((o) => rulesOf(o.firm.id)?.cells.kyc?.text ?? "Not published") },
  ]
  for (const row of planRows) {
    if (!differs(row.values)) continue
    const top = row.prefer && row.scores ? best(row.scores, row.prefer) : null
    rowsOut.push({
      id: row.id,
      label: row.label,
      values: row.values,
      better: row.values.map((_, i) => top !== null && row.scores?.[i] === top),
    })
  }
  return rowsOut
}

function MobileCompare({
  list,
  view,
  costOf,
  codeOf,
  onlyDiff,
}: {
  list: Option[]
  view: View
  costOf: (o: Option) => Cost | null
  codeOf: (o: Option) => string | null
  onlyDiff: boolean
}) {
  const rowsOut = compareRows(list, view, costOf, onlyDiff)
  return (
    <div className="surface overflow-hidden rounded-2xl">
      <div className="sticky top-14 z-10 grid grid-cols-2 gap-2 border-b bg-background p-3">
        {list.map((o) => (
          <div key={o.plan.id} className="flex min-w-0 items-center gap-2">
            <FirmLogo firm={o.firm} className="size-8 shrink-0 rounded-lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{o.firm.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">
                {o.plan.name} · {o.plan.type}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col">
        {rowsOut.map((row) => (
          <div key={row.id} className="border-t px-3 py-2.5">
            <p className="mb-1.5 text-[11px] text-muted-foreground">{row.label}</p>
            <div className="grid grid-cols-2 gap-2">
              {row.values.map((value, i) => (
                <Better key={`${row.id}-${list[i].plan.id}`} on={row.better[i]}>
                  <span className="text-sm break-words">{value}</span>
                </Better>
              ))}
            </div>
          </div>
        ))}
        <div className="border-t px-3 py-2.5">
          <p className="mb-1.5 text-[11px] text-muted-foreground">Code</p>
          <div className="flex flex-col gap-2">
            {list.map((o) => (
              <div key={o.plan.id} className="min-w-0">
                <p className="mb-1 text-[11px] text-muted-foreground">{o.firm.name}</p>
                {codeOf(o) ? <CopyCode compact code={codeOf(o)!} className="w-full justify-between" /> : <span className="text-xs text-muted-foreground">No public code</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t px-3 py-2.5 text-xs text-muted-foreground">
          {list.map((o) => (
            <a key={o.plan.id} href={o.plan.source} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
              Verified source
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

function CompareGrid({
  list,
  view,
  costOf,
  codeOf,
  onlyDiff,
  rates,
}: {
  list: Option[]
  view: View
  costOf: (o: Option) => Cost | null
  codeOf: (o: Option) => string | null
  onlyDiff: boolean
  rates: Record<string, FirmRate>
}) {
  const differs = (values: string[]) => !onlyDiff || list.length < 2 || new Set(values).size > 1
  const prices = list.map((o) => shownPrice(costOf(o), view.priceMode))
  const cheapest = best(prices, "low")
  const ruleRows: { id: string; label: string; values: string[]; scores?: (number | null)[]; prefer?: "low" | "high" }[] = [
    { id: "target", label: "Profit Target", values: list.map((o) => percent(o.plan.target)), scores: list.map((o) => o.plan.target), prefer: "low" },
    { id: "daily", label: "Daily Loss", values: list.map((o) => percent(o.plan.daily, "None")), scores: list.map((o) => (o.plan.daily === 0 ? Infinity : o.plan.daily)), prefer: "high" },
    { id: "drawdown", label: "Max Drawdown", values: list.map((o) => percent(o.plan.drawdown)), scores: list.map((o) => o.plan.drawdown), prefer: "high" },
    { id: "split", label: "Profit Split", values: list.map((o) => percent(o.plan.split)), scores: list.map((o) => o.plan.split), prefer: "high" },
    { id: "payout", label: "Payout Frequency", values: list.map((o) => payoutLabel(o.firm.id) ?? "Not published") },
    { id: "kyc", label: "KYC", values: list.map((o) => rulesOf(o.firm.id)?.cells.kyc?.text ?? "Not published") },
  ]

  return (
    <div className="surface overflow-x-auto rounded-2xl">
      <table className="w-full min-w-[20rem] border-collapse text-sm">
        <thead>
          <tr>
            <th className="sticky top-14 left-0 z-20 bg-background px-3 py-3 text-left text-xs font-medium text-muted-foreground">Plan</th>
            {list.map((o) => (
              <th key={o.plan.id} className="sticky top-14 z-10 bg-background px-3 py-3 text-left align-bottom">
                <span className="flex items-center gap-2">
                  <FirmLogo firm={o.firm} className="size-8 rounded-lg" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{o.firm.name}</span>
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                      {o.plan.name} · {o.plan.type}
                    </span>
                  </span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {differs(prices.map((p) => String(p))) ? (
            <tr className="border-t">
              <th scope="row" className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Price
              </th>
              {list.map((o, i) => (
                <td key={o.plan.id} className="px-3 py-2.5">
                  <Better on={cheapest !== null && prices[i] === cheapest}>{prices[i] === null ? "Not published" : usd(prices[i]!)}</Better>
                  {costOf(o)?.rateBp ? <span className="mt-1 block text-[11px] text-primary">{costOf(o)!.rateBp / 100}% cashback</span> : null}
                </td>
              ))}
            </tr>
          ) : null}
          {ruleRows.map((row) => {
            if (!differs(row.values)) return null
            const top = row.prefer && row.scores ? best(row.scores, row.prefer) : null
            return (
              <tr key={row.id} className="border-t">
                <th scope="row" className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground">
                  {row.label}
                </th>
                {list.map((o, i) => (
                  <td key={o.plan.id} className="px-3 py-2.5">
                    <Better on={top !== null && row.scores?.[i] === top}>{row.values[i]}</Better>
                  </td>
                ))}
              </tr>
            )
          })}
          {rows
            .filter((row) => !["price", "code", "target", "daily", "drawdown", "split"].includes(row.id))
            .map((row) => {
              const cells = list.map((o) => rulesOf(o.firm.id)?.cells[row.id as Exclude<RowId, "price">] ?? null)
              if (!differs(cells.map((c) => c?.text ?? "Not published"))) return null
              const prefer = "prefer" in row ? row.prefer : undefined
              const top = prefer ? best(cells.map((c) => c?.value), prefer) : null
              return (
                <tr key={row.id} className="border-t">
                  <th scope="row" className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground">
                    {row.label}
                  </th>
                  {list.map((o, i) => (
                    <td key={o.plan.id} className="px-3 py-2.5 break-words">
                      <Better on={top !== null && cells[i]?.value === top}>{cells[i]?.text ?? "Not published"}</Better>
                    </td>
                  ))}
                </tr>
              )
            })}
          <tr className="border-t">
            <th scope="row" className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground">
              Code
            </th>
            {list.map((o) => (
              <td key={o.plan.id} className="px-3 py-2.5">
                {codeOf(o) ? <CopyCode compact code={codeOf(o)!} /> : <span className="text-muted-foreground">No public code</span>}
              </td>
            ))}
          </tr>
          <tr className="border-t">
            <th scope="row" className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground">
              Source
            </th>
            {list.map((o) => (
              <td key={o.plan.id} className="px-3 py-2.5 text-xs text-muted-foreground">
                <a href={o.plan.source} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  Verified source
                </a>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="sr-only">Cashback uses the first-purchase rate. Checked on {checkedOn}.</p>
      <span className="hidden">{Object.keys(rates).length}</span>
    </div>
  )
}

function Better({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-start gap-1.5">
      <span>{children}</span>
      {on ? <CheckIcon aria-label="Better value" className="mt-0.5 size-3.5 shrink-0 text-primary" /> : null}
    </span>
  )
}
