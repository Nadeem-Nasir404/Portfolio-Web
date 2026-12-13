"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useState } from "react"

import { tiers, tierTone, type Tier } from "@/content/site"
import { Badge } from "@/components/ui/badge"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

const filters = ["all", "S", "A", "B", "C"] as const
type Filter = (typeof filters)[number]

export function TierBoard() {
  const [active, setActive] = useState<Filter>("all")
  const reduce = useReducedMotion()
  const visible =
    active === "all" ? tiers : tiers.filter((tier) => tier.id === active)
  const filled = visible.filter((tier) => tier.firms.some((firm) => !firm.placeholder))
  const empty = visible.filter((tier) => tier.firms.every((firm) => firm.placeholder))
  const ranked = tiers.reduce(
    (count, tier) => count + tier.firms.filter((firm) => !firm.placeholder).length,
    0,
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {ranked} firm ranked so far. A, B, and C are open slots.
        </p>
        <ToggleGroup
          type="single"
          value={active}
          onValueChange={(value) => {
            if (filters.includes(value as Filter)) setActive(value as Filter)
          }}
          aria-label="Filter by tier"
          variant="outline"
          spacing={0}
        >
          {filters.map((filter) => (
            <ToggleGroupItem key={filter} value={filter}>
              {filter === "all" ? "All" : filter}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <motion.div
        key={active}
        className="flex flex-col gap-4"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {filled.map((tier) => (
          <TierRow key={tier.id} tier={tier} />
        ))}
        {empty.length > 0 ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-dashed bg-(--surface-inset) p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              {empty.map((tier) => (
                <span
                  key={tier.id}
                  className="flex size-10 items-center justify-center rounded-lg border bg-background font-mono text-lg text-muted-foreground"
                >
                  {tier.id}
                </span>
              ))}
            </div>
            <p className="max-w-md text-sm text-muted-foreground sm:text-right">
              {empty.map((tier) => tier.id).join(", ")} tier
              {empty.length > 1 ? "s are" : " is"} not published yet. Firms go
              in once they are ranked.
            </p>
          </div>
        ) : null}
      </motion.div>
    </div>
  )
}

function TierRow({ tier }: { tier: Tier }) {
  const tone = tierTone[tier.id]

  return (
    <section
      aria-labelledby={`tier-${tier.id}`}
      className={cn("surface rounded-2xl border-l-4 p-5 md:p-6", tone)}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline gap-3">
          <p className="font-mono text-3xl tracking-tight">{tier.id}</p>
          <h2 id={`tier-${tier.id}`} className="font-serif text-2xl text-foreground md:text-3xl">
            {tier.title}
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {tier.summary}
        </p>
        <ul className="flex flex-col gap-3">
          {tier.firms.map((firm) => (
            <li
              key={firm.id}
              className={cn(
                "flex flex-col gap-2 rounded-lg border bg-background/60 p-4",
                firm.placeholder && "border-dashed",
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-foreground">{firm.name}</p>
                {firm.placeholder ? (
                  <Badge variant="outline">Placeholder</Badge>
                ) : (
                  <Badge>Ranked</Badge>
                )}
                {firm.url && firm.handle ? (
                  <a
                    href={firm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                  >
                    @{firm.handle}
                  </a>
                ) : null}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {firm.note}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
