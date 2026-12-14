"use client"

import { ArrowUpRightIcon, CheckIcon, PlusIcon } from "lucide-react"
import { useState, useSyncExternalStore, type ReactNode } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { Button } from "@/components/ui/button"
import {
  best,
  filters,
  firmRules,
  fits,
  keyRows,
  parseView,
  rows,
  sizes,
  viewQuery,
  type Cell,
  type FirmRules,
  type RowId,
  type View,
} from "@/content/firm-rules"
import { firms, type Firm } from "@/content/site"
import { cn } from "@/lib/utils"

type Option = { rules: FirmRules; firm: Firm }

const options: Option[] = firmRules.flatMap((rules) => {
  const firm = firms.find((f) => f.id === rules.id)
  return firm ? [{ rules, firm }] : []
})

const noSubscribe = () => () => {}

const tagText = { tested: "I tested this at checkout", conflict: "Firm's pages disagree" }

const cellOf = (rules: FirmRules, id: RowId, size: View["size"]) => (id === "price" ? rules.price[size] : rules.cells[id])

const percent = (c: Cell) => (c?.value === undefined ? "?" : `${c.value}%`)

/** Overview columns. `show` turns a cell into a few characters. */
const columns: { id: RowId; label: string; prefer: "low" | "high"; show: (cell: Cell) => string }[] = [
  { id: "price", label: "Price", prefer: "low", show: (c) => c?.text ?? "?" },
  { id: "target", label: "To pass", prefer: "low", show: percent },
  { id: "daily", label: "Daily loss", prefer: "high", show: (c) => c?.short ?? percent(c) },
  { id: "drawdown", label: "Max loss", prefer: "high", show: percent },
  { id: "split", label: "You keep", prefer: "high", show: percent },
]

/** One-tap answers above the table. */
const answers: { label: string; id: RowId; prefer: "low" | "high"; only?: (f: FirmRules) => boolean }[] = [
  { label: "Cheapest", id: "price", prefer: "low" },
  { label: "Easiest target", id: "target", prefer: "low" },
  { label: "Biggest profit share", id: "split", prefer: "high" },
  { label: "Cheapest with no daily limit", id: "price", prefer: "low", only: (f) => f.cells.daily?.value === Infinity },
]

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
        on
          ? "border-primary bg-primary text-primary-foreground"
          : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}

const winClass = "rounded-md bg-primary/15 px-1.5 py-0.5 font-semibold text-primary"

function Value({ cell, win }: { cell: Cell; win: boolean }) {
  if (!cell) return <span className="text-muted-foreground">Not stated</span>
  return (
    <>
      <span className={cn(win && winClass)}>
        {cell.text}
        {win ? <span className="sr-only"> (best of the picked firms)</span> : null}
      </span>
      {cell.note ? <span className="mt-1 block text-muted-foreground">{cell.note}</span> : null}
      {cell.tag ? (
        <span className={cn("mt-1 block text-xs", cell.tag === "tested" ? "text-primary" : "text-chart-4")}>
          {tagText[cell.tag]}
        </span>
      ) : null}
      {cell.source ? (
        <a
          href={cell.source}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block w-fit text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          source
        </a>
      ) : null}
    </>
  )
}

export function CompareTable() {
  // The link's own query is the starting view; the server renders the default.
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "")
  const [chosen, setChosen] = useState<View | null>(null)
  const [sortBy, setSortBy] = useState<RowId>("price")
  const [copied, setCopied] = useState(false)
  const view = chosen ?? parseView(search)

  const change = (patch: Partial<View>) => {
    const next = { ...view, ...patch }
    setChosen(next)
    setCopied(false)
    window.history.replaceState(null, "", viewQuery(next))
  }
  const toggle = (id: string) => {
    if (!view.firms.includes(id)) change({ firms: [...view.firms, id] })
    else if (view.firms.length > 1) change({ firms: view.firms.filter((x) => x !== id) })
  }

  const visible = options.filter((o) => fits(o.rules, view.only))
  const hidden = options.length - visible.length
  const priceOf = (o: Option) => o.rules.price[view.size]?.value
  const sellers = visible.filter((o) => priceOf(o) !== undefined)

  const sortColumn = columns.find((c) => c.id === sortBy)!
  // Firms that do not sell this size, then unknown values, go last.
  const rank = (o: Option) => {
    const value = cellOf(o.rules, sortBy, view.size)?.value
    const score = value === undefined ? Number.MAX_VALUE : sortColumn.prefer === "high" ? -value : value
    return [priceOf(o) === undefined ? 1 : 0, score]
  }
  const ranked = [...visible].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)]
    return x[0] - y[0] || (x[1] === y[1] ? 0 : x[1] < y[1] ? -1 : 1)
  })
  // Highlight only when few firms share the best value. Marking most rows says nothing.
  const tops = columns.map((col) => {
    const values = sellers.map((o) => cellOf(o.rules, col.id, view.size)?.value)
    const top = best(values, col.prefer)
    return values.filter((v) => v === top).length > values.length / 2 ? null : top
  })

  const picked = view.firms.flatMap((id) => visible.find((o) => o.rules.id === id) ?? [])
  const shown = rows.filter(
    (row) =>
      (view.all || keyRows.includes(row.id)) &&
      (!view.diff ||
        picked.length < 2 ||
        new Set(picked.map((p) => cellOf(p.rules, row.id, view.size)?.text ?? "")).size > 1),
  )

  const sizeLabel = sizes.find((s) => s.id === view.size)!.label
  const cell = "border-t px-3 py-3 text-left align-top sm:px-4"
  const head = "sticky left-0 z-10 w-28 bg-background sm:w-52"

  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl">1. Pick your account size</h2>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => (
            <Chip key={size.id} on={view.size === size.id} onClick={() => change({ size: size.id })}>
              {size.label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Narrow it down:</span>
          {filters.map((filter) => {
            const on = view.only.includes(filter.id)
            return (
              <Chip
                key={filter.id}
                on={on}
                onClick={() =>
                  change({ only: on ? view.only.filter((x) => x !== filter.id) : [...view.only, filter.id] })
                }
              >
                {filter.label}
              </Chip>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl">2. Quick answers at {sizeLabel}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {answers.map((answer) => {
            const pool = sellers.filter((o) => answer.only?.(o.rules) ?? true)
            const values = pool.flatMap((o) => cellOf(o.rules, answer.id, view.size)?.value ?? [])
            const top = values.length ? (answer.prefer === "low" ? Math.min(...values) : Math.max(...values)) : null
            const winners = pool.filter((o) => cellOf(o.rules, answer.id, view.size)?.value === top)
            const same = winners.length > 2 && winners.length === pool.length
            return (
              <li key={answer.label} className="surface flex flex-col gap-1 rounded-2xl p-4">
                <span className="text-sm text-muted-foreground">{answer.label}</span>
                {top === null ? (
                  <span className="text-sm">No firm matches</span>
                ) : (
                  <>
                    <span className="font-serif text-3xl tabular-nums">
                      {answer.id === "price" ? `$${top.toLocaleString("en-US")}` : `${top}%`}
                    </span>
                    <span className="text-sm">
                      {same ? "Same at every firm" : winners.map((w) => w.firm.name).join(", ")}
                    </span>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl">3. All firms at {sizeLabel}</h2>
        <p className="text-sm text-muted-foreground">
          Tap a column name to sort. Highlighted means best. Tap a firm to add or remove it below.
          <span className="sm:hidden"> Swipe the table sideways for more.</span>
          {hidden ? ` ${hidden} hidden by your filters.` : ""}
        </p>
        <div className="surface overflow-x-auto rounded-3xl">
          <table className="w-full border-collapse sm:min-w-2xl text-sm tabular-nums">
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-10 bg-background px-3 py-3 text-left font-medium text-muted-foreground sm:px-4">
                  Firm
                </th>
                {columns.map((col) => (
                  <th key={col.id} scope="col" aria-sort={sortBy === col.id ? "other" : "none"} className="px-0 text-right sm:px-2">
                    <button
                      type="button"
                      onClick={() => setSortBy(col.id)}
                      className={cn(
                        "min-h-11 px-1.5 font-medium sm:px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        sortBy === col.id ? "text-primary underline underline-offset-8" : "text-muted-foreground",
                      )}
                    >
                      {col.label}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ranked.map(({ rules, firm }) => {
                const on = view.firms.includes(rules.id)
                const flags = [rules.pk === "blocked" ? "Blocks Pakistan" : null, rules.invite ? "Invite only" : null]
                  .filter(Boolean)
                  .join(" · ")
                return (
                  <tr key={rules.id} className="border-t">
                    <th scope="row" className="sticky left-0 z-10 bg-background px-3 py-2 text-left font-medium sm:px-4">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(rules.id)}
                        className="flex min-h-11 items-center gap-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-3"
                      >
                        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", on && "border-primary bg-primary text-primary-foreground")}>
                          {on ? <CheckIcon aria-hidden className="size-4" /> : <PlusIcon aria-hidden className="size-4" />}
                        </span>
                        <FirmLogo firm={firm} className="hidden size-8 rounded-lg sm:flex" />
                        <span>
                          {firm.name}
                          {flags ? <span className="block text-xs font-normal text-chart-4">{flags}</span> : null}
                        </span>
                      </button>
                    </th>
                    {columns.map((col, i) => {
                      const value = cellOf(rules, col.id, view.size)
                      return (
                        <td key={col.id} className="px-1.5 py-2 text-right whitespace-nowrap sm:px-4">
                          <span className={cn(priceOf({ rules, firm }) !== undefined && tops[i] !== null && value?.value === tops[i] && winClass)}>
                            {col.show(value)}
                          </span>
                          {value?.note ? <span className="block text-xs text-muted-foreground">{value.note}</span> : null}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl">4. Side by side</h2>
        <div className="flex flex-wrap gap-2">
          <Chip on={view.all} onClick={() => change({ all: !view.all })}>
            All details
          </Chip>
          <Chip on={view.diff} onClick={() => change({ diff: !view.diff })}>
            Only differences
          </Chip>
          <Button
            variant="outline"
            className="min-h-11 rounded-full"
            onClick={() => {
              const url = `${window.location.origin}/compare${viewQuery(view)}`
              navigator.clipboard.writeText(url).then(() => setCopied(true))
            }}
          >
            {copied ? "Link copied" : "Copy link to this view"}
          </Button>
        </div>

        {picked.length < view.firms.length && picked.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {view.firms.length - picked.length} of your picks hidden by your filters.
          </p>
        ) : null}

        {picked.length === 0 ? (
          <p className="surface rounded-3xl p-6 text-sm">Tap a firm in the table above to compare it here.</p>
        ) : (
          <div className="surface overflow-x-auto rounded-3xl">
            <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: `${7 + picked.length * 11}rem` }}>
              <caption className="sr-only">Picked firms side by side at {sizeLabel}</caption>
              <thead>
                <tr>
                  <td className={head} />
                  {picked.map(({ rules, firm }) => (
                    <th key={rules.id} scope="col" className="px-3 py-4 text-left align-bottom sm:px-4">
                      <FirmLogo firm={firm} />
                      <span className="mt-2 block font-serif text-lg font-black break-words uppercase sm:text-xl">{firm.name}</span>
                      <span className="block text-xs font-normal text-muted-foreground">{rules.plan}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className={cn(cell, head, "font-medium")}>
                    Watch out
                    <span className="block text-xs font-normal text-muted-foreground">Read before you buy</span>
                  </th>
                  {picked.map(({ rules }) => (
                    <td key={rules.id} className={cell}>
                      <ul className="flex list-disc flex-col gap-1.5 pl-4 marker:text-chart-4">
                        {rules.warn.map((warning) => (
                          <li key={warning}>{warning}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                {shown.map((row) => {
                  const top =
                    "prefer" in row
                      ? best(picked.map((p) => cellOf(p.rules, row.id, view.size)?.value), row.prefer)
                      : null
                  return (
                    <tr key={row.id}>
                      <th scope="row" className={cn(cell, head, "font-medium")}>
                        {row.label}
                        {"hint" in row ? (
                          <span className="block text-xs font-normal text-muted-foreground">{row.hint}</span>
                        ) : null}
                      </th>
                      {picked.map(({ rules }) => {
                        const value = cellOf(rules, row.id, view.size)
                        return (
                          <td key={rules.id} className={cell}>
                            <Value cell={value} win={top !== null && value?.value === top} />
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
                <tr>
                  <th scope="row" className={cn(cell, head, "font-medium")}>
                    Start here
                  </th>
                  {picked.map(({ rules, firm }) => (
                    <td key={rules.id} className={cell}>
                      <div className="flex flex-col items-start gap-2">
                        {firm.code ? <CopyCode code={firm.code} /> : null}
                        <Button asChild>
                          <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
                            Open with my link
                            <ArrowUpRightIcon data-icon="inline-end" />
                          </a>
                        </Button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
