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

const tagText = { nad: "From my X post, firm has not confirmed", math: "Calculated" }

const cellOf = (rules: FirmRules, id: RowId, size: View["size"]) =>
  id === "price" ? (rules.price[size] ?? null) : rules.cells[id]

/** Overview columns. `show` turns a cell into a few characters. */
const columns: { id: RowId; label: string; prefer?: "low" | "high"; show: (cell: Cell) => string }[] = [
  {
    id: "price",
    label: "Price",
    prefer: "low",
    show: (c) => (c?.value === undefined ? (c?.text ?? "Not stated") : `$${c.value.toLocaleString("en-US")}`),
  },
  { id: "target", label: "To pass", prefer: "low", show: (c) => (c?.value === undefined ? "?" : `${c.value}%`) },
  { id: "daily", label: "Daily loss", prefer: "high", show: (c) => c?.short ?? (c?.value === undefined ? "?" : `${c.value}%`) },
  { id: "drawdown", label: "Max loss", prefer: "high", show: (c) => (c?.value === undefined ? "?" : `${c.value}%`) },
  {
    id: "minPayout",
    label: "Min payout",
    prefer: "low",
    show: (c) => (c?.value === undefined ? "?" : c.value === 0 ? "None" : `$${c.value}`),
  },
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
      {cell.tag ? <span className="mt-1 block text-xs text-chart-4">{tagText[cell.tag]}</span> : null}
      {cell.source ? (
        <a
          href={cell.source}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block w-fit text-xs text-muted-foreground/70 underline-offset-4 hover:text-foreground hover:underline"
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

  const sortColumn = columns.find((c) => c.id === sortBy)!
  // Unknown values always go last.
  const rank = (o: Option) => {
    const value = cellOf(o.rules, sortBy, view.size)?.value
    if (value === undefined) return Infinity
    return sortColumn.prefer === "high" ? -value : value
  }
  const ranked = [...options].sort((a, b) => rank(a) - rank(b) || 0)
  const tops = columns.map((col) =>
    col.prefer ? best(options.map((o) => cellOf(o.rules, col.id, view.size)?.value), col.prefer) : null,
  )

  const picked = view.firms.flatMap((id) => options.find((o) => o.rules.id === id) ?? [])
  const shown = rows.filter(
    (row) =>
      (view.all || keyRows.includes(row.id)) &&
      (!view.diff || new Set(picked.map((p) => cellOf(p.rules, row.id, view.size)?.text ?? "")).size > 1),
  )

  const sizeLabel = sizes.find((s) => s.id === view.size)!.label
  const cell = "border-t px-3 py-3 text-left align-top sm:px-4"
  const head = "sticky left-0 z-10 w-32 bg-background sm:w-52"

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
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl">2. All firms at {sizeLabel}</h2>
        <p className="text-sm text-muted-foreground">
          Tap a column name to sort. Highlighted means best. Tap + to add a firm to the side by side below.
          <span className="sm:hidden"> Swipe the table sideways for more.</span>
        </p>
        <div className="surface overflow-x-auto rounded-3xl">
          <table className="w-full min-w-2xl border-collapse text-sm">
            <thead>
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-medium text-muted-foreground">
                  Firm
                </th>
                {columns.map((col) => (
                  <th key={col.id} scope="col" aria-sort={sortBy === col.id ? "other" : "none"} className="px-2 text-right">
                    <button
                      type="button"
                      onClick={() => setSortBy(col.id)}
                      className={cn(
                        "min-h-11 px-2 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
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
                const flags = [
                  rules.cells.pakistan?.text.startsWith("RESTRICTED") ? "Blocks Pakistan" : null,
                  /beta|code needed/i.test(rules.cells.status?.text ?? "") ? "Invite only" : null,
                ].filter(Boolean)
                return (
                  <tr key={rules.id} className={cn("border-t", on && "bg-primary/5")}>
                    <th scope="row" className="px-4 py-2 text-left font-medium">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(rules.id)}
                        className="flex min-h-11 items-center gap-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", on && "border-primary bg-primary text-primary-foreground")}>
                          {on ? <CheckIcon aria-hidden className="size-4" /> : <PlusIcon aria-hidden className="size-4" />}
                        </span>
                        <FirmLogo firm={firm} className="size-8 rounded-lg" />
                        <span>
                          {firm.name}
                          {flags.length ? (
                            <span className="block text-xs font-normal text-chart-4">{flags.join(" · ")}</span>
                          ) : null}
                        </span>
                      </button>
                    </th>
                    {columns.map((col, i) => {
                      const value = cellOf(rules, col.id, view.size)
                      return (
                        <td key={col.id} className="px-4 text-right whitespace-nowrap">
                          <span className={cn(tops[i] !== null && value?.value === tops[i] && winClass)}>
                            {col.show(value)}
                          </span>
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
        <h2 className="font-serif text-2xl">3. Side by side</h2>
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

        <div className="surface overflow-x-auto rounded-3xl">
          <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: `${8 + picked.length * 12}rem` }}>
            <caption className="sr-only">Picked firms side by side at {sizeLabel}</caption>
            <thead>
              <tr>
                <td className={head} />
                {picked.map(({ rules, firm }) => (
                  <th key={rules.id} scope="col" className="px-3 py-4 text-left align-bottom sm:px-4">
                    <FirmLogo firm={firm} />
                    <span className="mt-2 block font-serif text-xl font-black uppercase">{firm.name}</span>
                    <span className="block text-xs font-normal text-muted-foreground">{rules.plan}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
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
      </section>
    </div>
  )
}
