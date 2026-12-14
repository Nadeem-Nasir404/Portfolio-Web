"use client"

import { ArrowUpRightIcon } from "lucide-react"
import { useState, useSyncExternalStore, type ReactNode } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { Button } from "@/components/ui/button"
import {
  best,
  firmRules,
  groups,
  parseView,
  rows,
  sizes,
  viewQuery,
  type Cell,
  type FirmRules,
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

function toggled<T>(list: T[], item: T) {
  if (!list.includes(item)) return [...list, item]
  return list.length > 1 ? list.filter((x) => x !== item) : list
}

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

function Value({ cell, win }: { cell: Cell; win: boolean }) {
  if (!cell) return <span className="text-muted-foreground">Not stated</span>
  return (
    <>
      <span className={cn(win && "inline-block rounded-lg bg-primary/15 px-2 py-1 font-semibold text-primary")}>
        {cell.text}
        {win ? <span className="sr-only"> (best of the picked firms)</span> : null}
      </span>
      {cell.tag ? <span className="mt-1 block text-xs text-chart-4">{tagText[cell.tag]}</span> : null}
      {cell.source ? (
        <a
          href={cell.source}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block w-fit text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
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
  const [copied, setCopied] = useState(false)
  const view = chosen ?? parseView(search)

  const change = (patch: Partial<View>) => {
    const next = { ...view, ...patch }
    setChosen(next)
    setCopied(false)
    window.history.replaceState(null, "", viewQuery(next))
  }

  const picked = view.firms.flatMap((id) => options.find((o) => o.rules.id === id) ?? [])
  if (view.sort) {
    const price = (o: Option) => o.rules.price[view.size]?.value ?? Infinity
    picked.sort((a, b) => price(a) - price(b))
  }

  const cellOf = (rules: FirmRules, id: (typeof rows)[number]["id"]) =>
    id === "price" ? rules.price[view.size] : rules.cells[id]

  const shown = rows.filter(
    (row) =>
      view.groups.includes(row.group) &&
      (!view.diff || new Set(picked.map((p) => cellOf(p.rules, row.id)?.text ?? "")).size > 1),
  )

  const cell = "border-t px-3 py-3 text-left align-top sm:px-4"
  const head = "sticky left-0 z-10 w-28 bg-background sm:w-44"

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-3 text-sm text-muted-foreground">Firms ({picked.length} picked)</legend>
        {options.map(({ rules, firm }) => (
          <Chip
            key={rules.id}
            on={view.firms.includes(rules.id)}
            onClick={() => change({ firms: toggled(view.firms, rules.id) })}
          >
            <FirmLogo firm={firm} className="-ml-3 size-8 rounded-full" />
            {firm.name}
          </Chip>
        ))}
        <Button variant="ghost" className="min-h-11" onClick={() => change({ firms: options.map((o) => o.rules.id) })}>
          Pick all
        </Button>
      </fieldset>

      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-3 text-sm text-muted-foreground">Account size</legend>
          {sizes.map((size) => (
            <Chip key={size.id} on={view.size === size.id} onClick={() => change({ size: size.id })}>
              {size.label}
            </Chip>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-3 text-sm text-muted-foreground">What to show</legend>
          {groups.map((group) => (
            <Chip
              key={group.id}
              on={view.groups.includes(group.id)}
              onClick={() => change({ groups: toggled(view.groups, group.id) })}
            >
              {group.label}
            </Chip>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-3 text-sm text-muted-foreground">View</legend>
          <Chip on={view.diff} onClick={() => change({ diff: !view.diff })}>
            Only differences
          </Chip>
          <Chip on={view.sort} onClick={() => change({ sort: !view.sort })}>
            Cheapest first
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
        </fieldset>
      </div>

      <div className="surface max-h-[80vh] overflow-auto rounded-3xl" data-lenis-prevent>
        <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: `${7 + picked.length * 12}rem` }}>
          <caption className="sr-only">1-step rules side by side</caption>
          <thead className="sticky top-0 z-20 bg-background">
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
                "prefer" in row ? best(picked.map((p) => cellOf(p.rules, row.id)?.value), row.prefer) : null
              return (
                <tr key={row.id}>
                  <th scope="row" className={cn(cell, head, "font-medium text-muted-foreground")}>
                    {row.label}
                  </th>
                  {picked.map(({ rules }) => {
                    const value = cellOf(rules, row.id)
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
              <th scope="row" className={cn(cell, head, "font-medium text-muted-foreground")}>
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
      {shown.length === 0 ? <p className="text-sm text-muted-foreground">These firms match on every shown row.</p> : null}
    </div>
  )
}
