"use client"

import { SearchIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { PartnerCard } from "@/components/partner-card"
import { firms, sortByDiscount, type Firm, type FirmMarket } from "@/content/site"
import { formatRate } from "@/lib/cashback/format"
import type { FirmRate } from "@/lib/cashback/rates"
import { hasInstant, hasNoDaily, hasNoKyc } from "@/lib/firm-facts"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type Sort = "discount" | "name"
type Filter = "all" | "code" | FirmMarket
type Chip = "instant" | "nodaily" | "nokyc"

const chipTests: { id: Chip; label: string; test: (firm: Firm, today: string) => boolean }[] = [
  { id: "instant", label: "Instant", test: (firm) => hasInstant(firm.id) },
  { id: "nodaily", label: "No daily limit", test: (firm) => hasNoDaily(firm.id) },
  { id: "nokyc", label: "No KYC", test: (firm) => hasNoKyc(firm.id) },
]

const pill =
  "inline-flex min-h-11 shrink-0 items-center rounded-full border bg-background px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "code", label: "Has a code" },
  { id: "crypto-perps", label: "Crypto perps" },
  { id: "futures", label: "Futures" },
  { id: "cfd", label: "CFD" },
]

export function DealsExplorer({ list = firms, today, rates = {} }: { list?: readonly Firm[]; today: string; rates?: Record<string, FirmRate> }) {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<Sort>("name")
  const [filter, setFilter] = useState<Filter>("all")
  const [chips, setChips] = useState<Chip[]>([])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = list.filter((firm) => {
      if (filter === "code" && !firm.code && !firm.refCode) return false
      if (filter !== "all" && filter !== "code" && !firm.markets.includes(filter)) {
        return false
      }
      if (chips.some((id) => !chipTests.find((chip) => chip.id === id)!.test(firm, today))) return false
      if (!needle) return true
      const haystack = [firm.name, firm.xHandle ?? "", firm.code ?? "", firm.perk]
        .join(" ")
        .toLowerCase()
      return haystack.includes(needle)
    })

    if (sort === "name") {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    }
    return sortByDiscount(filtered, today)
  }, [list, query, sort, filter, chips, today])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Field className="w-full max-w-md">
            <FieldLabel htmlFor="firm-filter">Search firms</FieldLabel>
            <Input
              id="firm-filter"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, code, or handle"
              autoComplete="off"
              className="h-11 text-base sm:text-sm"
            />
          </Field>
          <div role="group" aria-label="Sort firms" className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort</span>
            {(["discount", "name"] as const).map((id) => (
              <button key={id} type="button" aria-pressed={sort === id} onClick={() => setSort(id)} className={pill}>
                {id === "discount" ? "Discount" : "Name"}
              </button>
            ))}
          </div>
        </div>
        <div
          role="group"
          aria-label="Filter firms"
          className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {filters
            .filter(({ id }) => id === "all" || id === "code" || list.some((f) => f.markets.includes(id)))
            .map((item) => (
              <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)} className={pill}>
                {item.label}
              </button>
            ))}
          <span aria-hidden className="mx-1 w-px shrink-0 self-stretch bg-border" />
          {chipTests.map((chip) => {
            const on = chips.includes(chip.id)
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={on}
                onClick={() => setChips((cur) => (on ? cur.filter((id) => id !== chip.id) : [...cur, chip.id]))}
                className={pill}
              >
                {chip.label}
              </button>
            )
          })}
          {query || chips.length || filter !== "all" ? (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setChips([])
                setFilter("all")
              }}
              className="min-h-11 shrink-0 px-3 text-sm text-primary underline-offset-4 hover:underline"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {visible.length} of {list.length} firms
      </p>

      <h2 className="sr-only">Firms</h2>

      {visible.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>No firms match</EmptyTitle>
            <EmptyDescription>
              Try another name, or switch the filter back to All.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((firm) => (
            <li key={firm.id} className="min-w-0">
              <PartnerCard firm={firm} cashback={rates[firm.id]?.firstBp ? formatRate(rates[firm.id].firstBp) : null} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
