"use client"

import { ArrowUpRightIcon, CheckIcon, Columns3Icon, LayoutGridIcon, PlusIcon, TableIcon, XIcon } from "lucide-react"
import { useState, useSyncExternalStore, type ReactNode } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { FirmOffer } from "@/components/firm-offer"
import { Button } from "@/components/ui/button"
import {
  codeFor,
  filterDefs,
  matches,
  maxPicked,
  parseView,
  planPrice,
  plans,
  viewQuery,
  type Mode,
  type Plan,
  type View,
} from "@/content/firm-plans"
import { best, firmRules, rows, sizes, type Cell, type RowId } from "@/content/firm-rules"
import { firms, liveOffer, site, type Firm } from "@/content/site"
import { haptic } from "@/lib/haptic"
import { cn } from "@/lib/utils"

type Option = { plan: Plan; firm: Firm }

const options: Option[] = plans.flatMap((plan) => {
  const firm = firms.find((f) => f.id === plan.firm)
  return firm ? [{ plan, firm }] : []
})

const rulesOf = (id: string) => firmRules.find((f) => f.id === id)!

const usd = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0 })}`

const percent = (v: number | null, zero = "None") => (v === null ? "Not published" : v === 0 ? zero : `${v}%`)

/** The numbers every view shows, in one order. */
const stats = [
  { id: "target", label: "Profit target", prefer: "low", text: (p: Plan) => percent(p.target) },
  { id: "daily", label: "Daily loss", prefer: "high", text: (p: Plan) => percent(p.daily) },
  { id: "drawdown", label: "Max drawdown", prefer: "high", text: (p: Plan) => percent(p.drawdown) },
  { id: "split", label: "Profit split", prefer: "high", text: (p: Plan) => percent(p.split) },
] as const

type StatId = (typeof stats)[number]["id"]
type SortId = StatId | "price"

/** Small print under a number: how it is measured. */
const hint = (p: Plan, id: StatId) =>
  id === "daily"
    ? p.daily && p.basis
      ? `${p.basis} based`
      : ""
    : id === "drawdown"
      ? (p.drawdownType ?? "")
      : id === "target"
        ? (p.targetNote ?? "")
        : ""

/** "No daily limit" beats every number when higher is better. */
const scoreOf = (p: Plan, id: StatId) => {
  const v = p[id]
  return id === "daily" && v === 0 ? Infinity : v
}

const modes: { id: Mode; label: string; icon: typeof TableIcon }[] = [
  { id: "table", label: "Table", icon: TableIcon },
  { id: "grid", label: "Grid", icon: LayoutGridIcon },
  { id: "side", label: "Side by side", icon: Columns3Icon },
]

const noSubscribe = () => () => {}

const ring = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        haptic()
        onClick()
      }}
      className={cn(
        "flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm transition-colors",
        ring,
        on
          ? "border-primary bg-primary text-primary-foreground"
          : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}

export function CompareTable() {
  // The link's own query is the starting view; the server renders the default.
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "")
  const [chosen, setChosen] = useState<View | null>(null)
  const [sort, setSort] = useState<SortId>("price")
  const view = chosen ?? parseView(search)

  const change = (patch: Partial<View>) => {
    const next = { ...view, ...patch }
    setChosen(next)
    window.history.replaceState(null, "", viewQuery(next))
  }
  const toggle = (id: string) => {
    haptic()
    if (view.picked.includes(id)) change({ picked: view.picked.filter((x) => x !== id) })
    // A full set drops the oldest pick, so a new one always lands.
    else change({ picked: [...view.picked, id].slice(-maxPicked) })
  }

  // Time-limited offers are decided in the browser: a prerender must not read today's date.
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false)
  const priceOf = ({ plan, firm }: Option) =>
    planPrice(plan, view.size, view.code, inBrowser ? liveOffer(firm) : null)

  const shown = options.filter((o) => matches(o.plan, view.filters))
  // Unpublished values always go last.
  const rank = (o: Option) => {
    if (sort === "price") return priceOf(o)?.pay ?? Infinity
    const v = scoreOf(o.plan, sort)
    if (v === null) return Infinity
    return stats.find((s) => s.id === sort)!.prefer === "high" ? -v : v
  }
  const ranked = [...shown].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)]
    if (x !== y) return x < y ? -1 : 1
    return a.firm.priority - b.firm.priority
  })

  const picked = view.picked.flatMap((id) => options.find((o) => o.plan.id === id) ?? [])
  const activeFilters = Object.keys(view.filters).length
  const sizeLabel = sizes.find((s) => s.id === view.size)!.label

  return (
    <div className="flex flex-col gap-8">
      <section aria-label="Controls" className="surface flex flex-col gap-5 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">Account size</span>
          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
            {sizes.map((size) => (
              <Chip key={size.id} on={view.size === size.id} onClick={() => change({ size: size.id })}>
                {size.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filterDefs.map((def) => (
            <label key={def.id} className="flex min-w-0 flex-col gap-1.5 text-sm text-muted-foreground">
              {def.label}
              <select
                value={view.filters[def.id] ?? ""}
                onChange={(e) => {
                  haptic()
                  const filters = { ...view.filters }
                  if (e.target.value) filters[def.id] = e.target.value
                  else delete filters[def.id]
                  change({ filters })
                }}
                className={cn(
                  "h-11 w-full rounded-xl border bg-card px-3 text-base text-foreground sm:text-sm",
                  ring,
                  view.filters[def.id] && "border-primary",
                )}
              >
                <option value="">Any</option>
                {def.options.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button
            type="button"
            disabled={!activeFilters}
            onClick={() => change({ filters: {} })}
            className={cn("h-11 self-end rounded-xl border text-sm transition-colors hover:border-primary/40 disabled:opacity-40", ring)}
          >
            Reset filters{activeFilters ? ` (${activeFilters})` : ""}
          </button>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={view.code}
          onClick={() => {
            haptic(12)
            change({ code: !view.code })
          }}
          className={cn("flex min-h-11 w-fit items-center gap-3 rounded-full text-left text-sm font-medium", ring)}
        >
          <span aria-hidden className={cn("flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors", view.code ? "bg-primary" : "bg-muted-foreground/30")}>
            <span className={cn("size-5 rounded-full bg-background transition-transform", view.code && "translate-x-5")} />
          </span>
          Show prices with my discount (code {site.referralCode} or my link)
        </button>
        {view.code ? (
          <p className="max-w-2xl text-sm text-muted-foreground">
            A tick marks a discount verified at checkout. The others are not checked at checkout yet, so look at the
            total before paying.
          </p>
        ) : null}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {shown.length} {shown.length === 1 ? "plan" : "plans"} at {sizeLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {modes.map(({ id, label, icon: Icon }) => (
            <Chip key={id} on={view.mode === id} onClick={() => change({ mode: id })}>
              <Icon className="size-4" aria-hidden />
              {label}
              {id === "side" ? ` (${picked.length})` : ""}
            </Chip>
          ))}
        </div>
      </div>

      {view.mode === "side" ? (
        <SideBySide picked={picked} view={view} priceOf={priceOf} remove={toggle} browse={() => change({ mode: "table" })} />
      ) : ranked.length === 0 ? (
        <div className="surface flex flex-col items-start gap-3 rounded-3xl p-6">
          <p>No plan matches all of those filters.</p>
          <Button variant="outline" onClick={() => change({ filters: {} })}>
            Reset filters
          </Button>
        </div>
      ) : view.mode === "grid" ? (
        <Grid list={ranked} view={view} priceOf={priceOf} toggle={toggle} sort={sort} setSort={setSort} />
      ) : (
        <Table list={ranked} view={view} priceOf={priceOf} toggle={toggle} sort={sort} setSort={setSort} />
      )}

      {view.mode !== "side" && picked.length > 1 ? (
        <Button
          size="lg"
          className="sticky bottom-20 z-20 min-h-12 self-center rounded-full px-6 shadow-lg md:bottom-6"
          onClick={() => {
            haptic(12)
            change({ mode: "side" })
          }}
        >
          Compare {picked.length} side by side
        </Button>
      ) : null}
    </div>
  )
}

type PriceOf = (o: Option) => ReturnType<typeof planPrice>
type ListProps = {
  list: Option[]
  view: View
  priceOf: PriceOf
  toggle: (id: string) => void
  sort: SortId
  setSort: (id: SortId) => void
}

const sortable: { id: SortId; label: string }[] = [{ id: "price", label: "Price" }, ...stats]

function Price({ price, big }: { price: ReturnType<typeof planPrice>; big?: boolean }) {
  if (!price) return <span className="text-muted-foreground">Not published</span>
  return (
    <span className="block">
      <span className={cn("block tabular-nums", big ? "font-serif text-4xl tracking-tight" : "font-semibold")}>{usd(price.pay)}</span>
      {price.off ? (
        <span className="block text-xs font-normal text-muted-foreground">
          <s>{usd(price.list)}</s> <span className="text-primary">{price.off}% off</span>
          {price.verified ? <CheckIcon aria-label="verified at checkout" className="ml-1 inline size-3 text-primary" /> : null}
          {price.note ? <span className="block">{price.note}</span> : null}
        </span>
      ) : null}
    </span>
  )
}

function PickButton({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${on ? "Remove" : "Add"} ${label} ${on ? "from" : "to"} side by side`}
      onClick={onClick}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full border transition-colors",
        ring,
        on ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40",
      )}
    >
      {on ? <CheckIcon aria-hidden className="size-4" /> : <PlusIcon aria-hidden className="size-4" />}
    </button>
  )
}

function Table({ list, view, priceOf, toggle, sort, setSort }: ListProps) {
  return (
    <div className="surface overflow-x-auto rounded-3xl">
      <table className="w-full min-w-[46rem] table-fixed border-collapse text-sm tabular-nums">
        <caption className="sr-only">Prop firm plans. Select a column name to sort.</caption>
        <colgroup>
          <col className="w-36 sm:w-60" />
          {sortable.map((c) => (
            <col key={c.id} />
          ))}
          <col className="w-18" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-10 bg-background px-3 sm:px-4 py-3 text-left font-medium text-muted-foreground">
              Firm and plan
            </th>
            {sortable.map((c) => (
              <th key={c.id} scope="col" aria-sort={sort === c.id ? "other" : "none"} className="px-2 text-right">
                <button
                  type="button"
                  onClick={() => setSort(c.id)}
                  className={cn("min-h-11 font-medium", ring, sort === c.id ? "text-primary underline underline-offset-8" : "text-muted-foreground")}
                >
                  {c.label}
                </button>
              </th>
            ))}
            <th scope="col">
              <span className="sr-only">Side by side</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => (
            <tr key={o.plan.id} className="border-t transition-colors hover:bg-primary/5">
              <th scope="row" className="sticky left-0 z-10 bg-background px-3 sm:px-4 py-3 text-left align-middle">
                <span className="flex items-center gap-2 sm:gap-3">
                  <FirmLogo firm={o.firm} className="size-7 rounded-lg sm:size-10" />
                  <span className="min-w-0">
                    <span className="block leading-5 font-medium">{o.firm.name}</span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      {o.plan.name}
                      {o.plan.type === "1-step" && /1-step/i.test(o.plan.name) ? "" : ` · ${o.plan.type}`}
                    </span>
                  </span>
                </span>
              </th>
              <td className="px-2 py-3 text-right align-middle">
                <Price price={priceOf(o)} />
              </td>
              {stats.map((s) => (
                <td key={s.id} className="px-2 py-3 text-right align-middle">
                  <span className={cn("block", o.plan[s.id] === null && "text-muted-foreground")}>{s.text(o.plan)}</span>
                  <span className="block text-xs text-muted-foreground">{hint(o.plan, s.id)}</span>
                </td>
              ))}
              <td className="px-3 py-3 align-middle">
                <PickButton on={view.picked.includes(o.plan.id)} label={`${o.firm.name} ${o.plan.name}`} onClick={() => toggle(o.plan.id)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A phone would scroll through all 36 cards, so show the first dozen. */
const gridFirst = 12

function Grid({ list, view, priceOf, toggle, sort, setSort }: ListProps) {
  const [all, setAll] = useState(false)
  const shown = all ? list : list.slice(0, gridFirst)
  return (
    <div className="flex flex-col gap-4">
      <label className="flex items-center gap-2 self-end text-sm text-muted-foreground">
        Sort by
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortId)}
          className={cn("h-11 rounded-xl border bg-card px-3 text-base text-foreground sm:text-sm", ring)}
        >
          {sortable.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((o) => (
          <li key={o.plan.id} className="surface surface-hover flex flex-col gap-4 rounded-3xl p-5">
            <div className="flex items-start gap-3">
              <FirmLogo firm={o.firm} />
              <div className="min-w-0 flex-1">
                <h2 className="leading-tight font-semibold">{o.firm.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {o.plan.name} · {o.plan.type}
                </p>
              </div>
              <PickButton on={view.picked.includes(o.plan.id)} label={`${o.firm.name} ${o.plan.name}`} onClick={() => toggle(o.plan.id)} />
            </div>
            <Price price={priceOf(o)} big />
            <dl className="grid grid-cols-2 gap-2">
              {stats.map((s) => (
                <div key={s.id} className="surface-inset rounded-xl p-3">
                  <dt className="text-xs text-muted-foreground">{s.label}</dt>
                  <dd className={cn("font-medium tabular-nums", o.plan[s.id] === null && "text-sm text-muted-foreground")}>{s.text(o.plan)}</dd>
                  <dd className="text-xs text-muted-foreground">{hint(o.plan, s.id) || " "}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Trading fees:</span> {rulesOf(o.plan.firm).cells.fees?.text ?? "Not published"}
            </p>
            <Warnings firm={o.plan.firm} />
            <div className="mt-auto">
              <Start firm={o.firm} plan={o.plan} />
            </div>
          </li>
        ))}
      </ul>
      {list.length > gridFirst && !all ? (
        <Button variant="outline" size="lg" className="min-h-12 self-center" onClick={() => setAll(true)}>
          Show all {list.length} plans
        </Button>
      ) : null}
    </div>
  )
}

/** The two costliest traps up front, the rest on request. */
function Warnings({ firm }: { firm: string }) {
  const [first, second, ...rest] = rulesOf(firm).warn
  const item = (text: string) => <li key={text}>{text}</li>
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <ul className="flex list-disc flex-col gap-1 pl-4 marker:text-chart-4">{[first, second].filter(Boolean).map(item)}</ul>
      {rest.length ? (
        <details>
          <summary className={cn("inline-flex min-h-8 w-fit cursor-pointer items-center text-xs text-muted-foreground", ring)}>{rest.length} more</summary>
          <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 marker:text-chart-4">{rest.map(item)}</ul>
        </details>
      ) : null}
    </div>
  )
}

function Start({ firm, plan }: { firm: Firm; plan: Plan }) {
  const offer = useSyncExternalStore(noSubscribe, () => liveOffer(firm), () => null)
  const code = codeFor(plan, offer, firm.code)
  return (
    <div className="flex flex-col items-stretch gap-2">
      <FirmOffer firm={firm} />
      {code ? <CopyCode code={code} className="w-full justify-between" /> : null}
      <Button asChild className="min-h-11">
        <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
          Visit {firm.name}
          <ArrowUpRightIcon data-icon="inline-end" />
        </a>
      </Button>
    </div>
  )
}

/** Plan numbers come from the plan; these are the same for every plan of a firm. */
const firmRows = rows.filter((r) => !["price", "code", "target", "daily", "drawdown", "split"].includes(r.id))

function SideBySide({
  picked,
  view,
  priceOf,
  remove,
  browse,
}: {
  picked: Option[]
  view: View
  priceOf: PriceOf
  remove: (id: string) => void
  browse: () => void
}) {
  const [onlyDiff, setOnlyDiff] = useState(false)
  if (!picked.length) {
    return (
      <div className="surface flex flex-col items-start gap-3 rounded-3xl p-6">
        <p>Pick up to {maxPicked} plans with the + button, then come back here.</p>
        <Button onClick={browse}>Choose plans</Button>
      </div>
    )
  }

  const differs = (values: unknown[]) => !onlyDiff || picked.length < 2 || new Set(values).size > 1
  const cellText = (o: Option, id: RowId) => (id === "price" ? undefined : rulesOf(o.plan.firm).cells[id])
  const pays = picked.map((o) => priceOf(o)?.pay)
  const cheapest = best(pays, "low")
  const code = picked.map((o) => rulesOf(o.plan.firm).cells.code)

  const cell = "border-t px-3 py-3 text-left align-top sm:px-4"
  const head = "sticky left-0 z-10 w-28 bg-background font-medium sm:w-48"
  const win = "rounded-md bg-primary/15 px-1.5 py-0.5 font-semibold text-primary"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Highlighted: best of the plans shown.</p>
        <Chip on={onlyDiff} onClick={() => setOnlyDiff((v) => !v)}>
          Only differences
        </Chip>
      </div>
      <div className="surface overflow-x-auto rounded-3xl">
        <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: `${7 + picked.length * 11}rem` }}>
          <caption className="sr-only">Selected plans side by side</caption>
          <thead>
            <tr>
              <td className={head} />
              {picked.map(({ plan, firm }) => (
                <th key={plan.id} scope="col" className="px-3 py-4 text-left align-bottom sm:px-4">
                  <span className="flex items-start justify-between gap-2">
                    <FirmLogo firm={firm} />
                    <button
                      type="button"
                      onClick={() => remove(plan.id)}
                      aria-label={`Remove ${firm.name} ${plan.name}`}
                      className={cn("grid size-9 place-items-center rounded-full border hover:border-primary/40", ring)}
                    >
                      <XIcon aria-hidden className="size-4" />
                    </button>
                  </span>
                  <span className="mt-2 block font-serif text-lg break-words sm:text-xl">{firm.name}</span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {plan.name} · {plan.type}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {differs(pays) ? (
              <tr>
                <th scope="row" className={cn(cell, head)}>
                  Price
                </th>
                {picked.map((o) => (
                  <td key={o.plan.id} className={cell}>
                    <span className={cn("inline-block", cheapest !== null && priceOf(o)?.pay === cheapest && win)}>
                      <Price price={priceOf(o)} />
                    </span>
                  </td>
                ))}
              </tr>
            ) : null}
            {stats.map((s) => {
              if (!differs(picked.map((o) => `${s.text(o.plan)} ${hint(o.plan, s.id)}`))) return null
              const top = best(
                picked.map((o) => scoreOf(o.plan, s.id)),
                s.prefer,
              )
              return (
                <tr key={s.id}>
                  <th scope="row" className={cn(cell, head)}>
                    {s.label}
                  </th>
                  {picked.map((o) => (
                    <td key={o.plan.id} className={cell}>
                      <span className={cn(top !== null && scoreOf(o.plan, s.id) === top && win)}>{s.text(o.plan)}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{hint(o.plan, s.id)}</span>
                    </td>
                  ))}
                </tr>
              )
            })}
            {view.code && differs(code.map((c) => c?.text)) ? (
              <FirmRow label="Discount" picked={picked} cells={code} cell={cell} head={head} />
            ) : null}
            {firmRows.map((row) => {
              const cells = picked.map((o) => cellText(o, row.id) ?? null)
              if (!differs(cells.map((c) => c?.text))) return null
              return <FirmRow key={row.id} label={row.label} picked={picked} cells={cells} cell={cell} head={head} />
            })}
            <tr>
              <th scope="row" className={cn(cell, head)}>
                Watch out
              </th>
              {picked.map(({ plan }) => (
                <td key={plan.id} className={cell}>
                  <Warnings firm={plan.firm} />
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={cn(cell, head)}>
                Source
              </th>
              {picked.map(({ plan }) => (
                <td key={plan.id} className={cell}>
                  <SourceLink href={plan.source} />
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={cn(cell, head)}>
                Get started
              </th>
              {picked.map(({ plan, firm }) => (
                <td key={plan.id} className={cell}>
                  <Start firm={firm} plan={plan} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Rows below profit split are firm-wide rules, read for each firm&apos;s main plan. Check the plan you buy.
      </p>
    </div>
  )
}

function FirmRow({ label, picked, cells, cell, head }: { label: string; picked: Option[]; cells: Cell[]; cell: string; head: string }) {
  return (
    <tr>
      <th scope="row" className={cn(cell, head)}>
        {label}
      </th>
      {picked.map(({ plan }, i) => {
        const value = cells[i]
        return (
          <td key={plan.id} className={cell}>
            {value ? (
              <>
                {value.text}
                {value.tag === "conflict" ? <span className="mt-1 block text-xs text-chart-4">Official pages differ</span> : null}
                {value.source ? <SourceLink href={value.source} /> : null}
              </>
            ) : (
              <span className="text-muted-foreground">Not published</span>
            )}
          </td>
        )
      })}
    </tr>
  )
}

function SourceLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="-mb-1 block w-fit py-2 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
    >
      Source
    </a>
  )
}
