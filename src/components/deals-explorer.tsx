"use client"

import { AnimatePresence, motion } from "framer-motion"
import { SearchIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Spotlight } from "@/components/motion"
import { PartnerCard } from "@/components/partner-card"
import { partners, type Partner } from "@/content/site"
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
import { Button } from "@/components/ui/button"

type Sort = "priority" | "name"

export function DealsExplorer({ firms = partners }: { firms?: Partner[] }) {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<Sort>("priority")

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = firms.filter((firm) => {
      if (!needle) return true
      const handle = firm.xHandle?.toLowerCase() ?? ""
      return (
        firm.name.toLowerCase().includes(needle) || handle.includes(needle)
      )
    })

    return [...filtered].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name)
      return a.priority - b.priority
    })
  }, [firms, query, sort])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Field className="max-w-sm">
          <FieldLabel htmlFor="firm-filter">Filter firms</FieldLabel>
          <Input
            id="firm-filter"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or handle"
            autoComplete="off"
          />
        </Field>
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
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setQuery("")}
            >
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>No firms match</EmptyTitle>
            <EmptyDescription>
              Try another name, or clear the filter. GOAT, Vanta, and Hypernova
              are the firms listed today.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((firm) => (
              <motion.li
                key={firm.id}
                layout
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                className="min-w-0"
              >
                <Spotlight>
                  <PartnerCard partner={firm} />
                </Spotlight>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
