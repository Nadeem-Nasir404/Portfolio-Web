"use client"

import { SearchIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { PartnerCard } from "@/components/partner-card"
import { firms, type Firm, type FirmMarket } from "@/content/site"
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

type Sort = "priority" | "name"
type Filter = "all" | "featured" | "code" | FirmMarket

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "featured", label: "Featured" },
  { id: "code", label: "Has a code" },
  { id: "crypto-perps", label: "Crypto perps" },
  { id: "futures", label: "Futures" },
  { id: "cfd", label: "CFD" },
]

export function DealsExplorer({ list = firms }: { list?: Firm[] }) {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<Sort>("priority")
  const [filter, setFilter] = useState<Filter>("all")

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = list.filter((firm) => {
      if (filter === "featured" && !firm.featured) return false
      if (filter === "code" && !firm.code && !firm.refCode) return false
      if (
        filter !== "all" &&
        filter !== "featured" &&
        filter !== "code" &&
        !firm.markets.includes(filter)
      ) {
        return false
      }
      if (!needle) return true
      const haystack = [firm.name, firm.xHandle ?? "", firm.code ?? "", firm.perk]
        .join(" ")
        .toLowerCase()
      return haystack.includes(needle)
    })

    return [...filtered].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name)
      return a.priority - b.priority
    })
  }, [list, query, sort, filter])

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
            {filters.map((item) => (
              <ToggleGroupItem key={item.id} value={item.id}>
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <div className="flex flex-wrap items-center gap-3">
            <span id="sort-label" className="text-sm font-medium">
              Sort
            </span>
            <ToggleGroup
              type="single"
              value={sort}
              onValueChange={(value) => {
                if (value === "priority" || value === "name") setSort(value)
              }}
              aria-labelledby="sort-label"
              variant="outline"
              spacing={0}
            >
              <ToggleGroupItem value="priority">Priority</ToggleGroupItem>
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
