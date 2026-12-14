"use client"

import { ArrowUpRightIcon, CheckIcon, PlusIcon } from "lucide-react"
import { useState, useSyncExternalStore, type ReactNode } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { Button } from "@/components/ui/button"
import {
  best,
  firmRules,
  keyRows,
  parseView,
  priceCell,
  rows,
  sizes,
  viewQuery,
  type Cell,
  type FirmRules,
  type RowId,
  type View,
} from "@/content/firm-rules"
import { firms, site, type Firm } from "@/content/site"
import { cn } from "@/lib/utils"

type Option = { rules: FirmRules; firm: Firm }

const options: Option[] = firmRules.flatMap((rules) => {
  const firm = firms.find((f) => f.id === rules.id)
  return firm ? [{ rules, firm }] : []
})

const noSubscribe = () => () => {}

const tagText = { tested: "Verified at checkout", conflict: "Official pages differ" }

const cellOf = (rules: FirmRules, id: RowId, view: View) =>
  id === "price" ? priceCell(rules, view.size, view.code) : rules.cells[id]

const percent = (c: Cell) => (c?.value === undefined ? "n/a" : `${c.value}%`)

/** Overview columns. `show` turns a cell into a few characters. */
const columns: { id: RowId; label: string; prefer: "low" | "high"; show: (cell: Cell) => string }[] = [
  { id: "price", label: "Price", prefer: "low", show: (c) => c?.text ?? "n/a" },
  { id: "target", label: "Profit target", prefer: "low", show: percent },
  { id: "daily", label: "Daily limit", prefer: "high", show: (c) => c?.short ?? percent(c) },
  { id: "drawdown", label: "Max drawdown", prefer: "high", show: percent },
  { id: "split", label: "Profit split", prefer: "high", show: percent },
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

const money = (c: Cell) => c?.text ?? "n/a"

/** Second line under a price. Always one line, so every row is the same height. */
function PriceLine({ rules, view }: { rules: FirmRules; view: View }) {
  const list = rules.price[view.size]
  if (list?.value === undefined) return "\u00a0"
  if (!view.code) return list.note ?? "\u00a0"
  if (!rules.nad) return "No code discount"
  return (
    <>
      <s>{money(list)}</s> {rules.nad.off}% off
      {rules.nad.verified ? <CheckIcon aria-label="verified at checkout" className="ml-1 inline size-3 text-primary" /> : null}
    </>
  )
}

const winClass = "rounded-md bg-primary/15 px-1.5 py-0.5 font-semibold text-primary"

function Value({ cell, win }: { cell: Cell; win: boolean }) {
  if (!cell) return <span className="text-muted-foreground">Not stated</span>
  return (
    <>
      <span className={cn(win && winClass)}>
        {cell.text}
        {win ? <span className="sr-only"> (best of the selected firms)</span> : null}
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
          Source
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
  const view = chosen ?? parseView(search)

  const change = (patch: Partial<View>) => {
    const next = { ...view, ...patch }
    setChosen(next)
    window.history.replaceState(null, "", viewQuery(next))
  }
  const toggle = (id: string) => {
    if (!view.firms.includes(id)) change({ firms: [...view.firms, id] })
    else if (view.firms.length > 1) change({ firms: view.firms.filter((x) => x !== id) })
  }

  const priceOf = (o: Option) => cellOf(o.rules, "price", view)?.value
  const sellers = options.filter((o) => priceOf(o) !== undefined)

  const sortColumn = columns.find((c) => c.id === sortBy)!
  // Firms that do not sell this size, then unknown values, go last.
  const rank = (o: Option) => {
    const value = cellOf(o.rules, sortBy, view)?.value
    const score = value === undefined ? Number.MAX_VALUE : sortColumn.prefer === "high" ? -value : value
    return [priceOf(o) === undefined ? 1 : 0, score]
  }
  const ranked = [...options].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)]
    return x[0] - y[0] || (x[1] === y[1] ? 0 : x[1] < y[1] ? -1 : 1)
  })
  // Highlight only when few firms share the best value. Marking most rows says nothing.
  const tops = columns.map((col) => {
    const values = sellers.map((o) => cellOf(o.rules, col.id, view)?.value)
    const top = best(values, col.prefer)
    return values.filter((v) => v === top).length > values.length / 2 ? null : top
  })

  const picked = view.firms.flatMap((id) => options.find((o) => o.rules.id === id) ?? [])
  const shown = rows.filter((row) => view.all || keyRows.includes(row.id))

  const sizeLabel = sizes.find((s) => s.id === view.size)!.label
  const cell = "border-t px-3 py-3 text-left align-top sm:px-4"
  const head = "sticky left-0 z-10 w-28 bg-background sm:w-52"

  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl">Account size</h2>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => (
            <Chip key={size.id} on={view.size === size.id} onClick={() => change({ size: size.id })}>
              {size.label}
            </Chip>
          ))}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={view.code}
          onClick={() => change({ code: !view.code })}
          className="flex min-h-11 w-fit items-center gap-3 rounded-full text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span aria-hidden className={cn("flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors", view.code ? "bg-primary" : "bg-muted-foreground/30")}>
            <span className={cn("size-5 rounded-full bg-background transition-transform", view.code && "translate-x-5")} />
          </span>
          Show prices with code {site.referralCode}
        </button>
        {view.code ? (
          <p className="max-w-2xl text-sm text-muted-foreground">
            A tick marks a discount verified at checkout. The other rates are published code rates that have not been
            verified, so check the total before paying. Some apply to the first purchase only.
          </p>
        ) : null}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl">Overview at {sizeLabel}</h2>
        <p className="text-sm text-muted-foreground">
          Select a column to sort. Select a firm to add it to the detailed comparison.
          <span className="sm:hidden"> Swipe the table to see more.</span>
        </p>
        <div className="surface overflow-x-auto rounded-3xl">
          <table className="w-full border-collapse text-sm tabular-nums sm:min-w-2xl">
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
                        "min-h-11 px-1.5 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-2",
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
                return (
                  <tr key={rules.id} className="border-t">
                    <th scope="row" className="sticky left-0 z-10 bg-background px-3 py-2 text-left align-top font-medium sm:px-4">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(rules.id)}
                        className="flex h-11 items-center gap-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-3"
                      >
                        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", on && "border-primary bg-primary text-primary-foreground")}>
                          {on ? <CheckIcon aria-hidden className="size-4" /> : <PlusIcon aria-hidden className="size-4" />}
                        </span>
                        <FirmLogo firm={firm} className="hidden size-8 rounded-lg sm:flex" />
                        <span>
                          <span className="block leading-5">{firm.name}</span>
                          <span className="block text-xs leading-4 font-normal text-muted-foreground">
                            {rules.invite ? "Invite only" : "\u00a0"}
                          </span>
                        </span>
                      </button>
                    </th>
                    {columns.map((col, i) => {
                      const value = cellOf(rules, col.id, view)
                      const win = priceOf({ rules, firm }) !== undefined && tops[i] !== null && value?.value === tops[i]
                      return (
                        <td key={col.id} className="px-1.5 py-3 text-right align-top whitespace-nowrap sm:px-4">
                          {/* The negative margin cancels the highlight's padding, so numbers stay in one column. */}
                          <span className={cn("block leading-5", win && "font-semibold text-primary")}>
                            <span className={cn(win && "-mx-1.5 rounded-md bg-primary/15 px-1.5 py-0.5")}>{col.show(value)}</span>
                          </span>
                          {col.id === "price" ? (
                            <span className="block text-xs leading-4 text-muted-foreground">
                              <PriceLine rules={rules} view={view} />
                            </span>
                          ) : null}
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">Detailed comparison</h2>
          <Chip on={view.all} onClick={() => change({ all: !view.all })}>
            All details
          </Chip>
        </div>

        <div className="surface overflow-x-auto rounded-3xl">
          <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: `${7 + picked.length * 11}rem` }}>
            <caption className="sr-only">Selected firms compared at {sizeLabel}</caption>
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
              {shown.map((row) => {
                const top =
                  "prefer" in row ? best(picked.map((p) => cellOf(p.rules, row.id, view)?.value), row.prefer) : null
                return (
                  <tr key={row.id}>
                    <th scope="row" className={cn(cell, head, "font-medium")}>
                      {row.label}
                    </th>
                    {picked.map(({ rules }) => {
                      const value = cellOf(rules, row.id, view)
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
                  Key restrictions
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
              <tr>
                <th scope="row" className={cn(cell, head, "font-medium")}>
                  Get started
                </th>
                {picked.map(({ rules, firm }) => (
                  <td key={rules.id} className={cell}>
                    <div className="flex flex-col items-start gap-2">
                      {firm.code ? <CopyCode code={firm.code} /> : null}
                      <Button asChild>
                        <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
                          Visit firm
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
      </section>
    </div>
  )
}
