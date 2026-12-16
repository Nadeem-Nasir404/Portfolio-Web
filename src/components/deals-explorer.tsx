"use client"

import { SearchIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { PartnerCard } from "@/components/partner-card"
import { firms, liveOffer, sortByDiscount, type Firm, type FirmMarket } from "@/content/site"
import { hasInstant, hasNoDaily, hasNoKyc } from "@/lib/firm-facts"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Sort = "discount" | "name"
type Filter = "all" | "code" | FirmMarket
type Chip = "instant" | "nodaily" | "nokyc" | "hascode"

const chipTests: { id: Chip; label: string; test: (firm: Firm, today: string) => boolean }[] = [
  { id: "instant", label: "Instant", test: (firm) => hasInstant(firm.id) },
  { id: "nodaily", label: "No daily limit", test: (firm) => hasNoDaily(firm.id) },
  { id: "nokyc", label: "No KYC", test: (firm) => hasNoKyc(firm.id) },
  { id: "hascode", label: "Has code", test: (firm, today) => Boolean(firm.code || firm.refCode || liveOffer(firm, today)) },
]

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "code", label: "Has a code" },
  { id: "crypto-perps", label: "Crypto perps" },
  { id: "futures", label: "Futures" },
  { id: "cfd", label: "CFD" },
]

export function DealsExplorer({ list = firms, today }: { list?: readonly Firm[]; today: string }) {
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
      <div className="flex flex-col gap-4">
        <Field className="max-w-sm">
          <FieldLabel htmlFor="firm-filter">Search firms</FieldLabel>
          <Input
            id="firm-filter"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, code, or handle"
            autoComplete="off"
          />
        </Field>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <ToggleGroup
            type="single"
            value={filter}
            onValueChange={(value) => {
              if (filters.some((item) => item.id === value)) setFilter(value as Filter)
            }}
            aria-label="Filter firms"
            variant="outline"
            spacing={0}
            className="flex-wrap"
          >
            {filters
              .filter(({ id }) => id === "all" || id === "code" || list.some((f) => f.markets.includes(id)))
              .map((item) => (
              <ToggleGroupItem key={item.id} value={item.id}>
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <div className="flex gap-2 overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)]">
            {chipTests.map((chip) => {
              const on = chips.includes(chip.id)
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChips((cur) => (on ? cur.filter((id) => id !== chip.id) : [...cur, chip.id]))}
                  className={`min-h-11 shrink-0 rounded-full border px-3 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : ""}`}
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span id="sort-label" className="text-sm font-medium">
              Sort
            </span>
            <ToggleGroup
              type="single"
              value={sort}
              onValueChange={(value) => {
                if (value === "discount" || value === "name") setSort(value)
              }}
              aria-labelledby="sort-label"
              variant="outline"
              spacing={0}
            >
              <ToggleGroupItem value="discount">Discount</ToggleGroupItem>
              <ToggleGroupItem value="name">Name</ToggleGroupItem>
            </ToggleGroup>
            {query ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => setQuery("")}>
                Clear
              </Button>
            ) : null}
          </div>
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
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((firm) => (
            <li key={firm.id} className="min-w-0">
              <PartnerCard firm={firm} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
