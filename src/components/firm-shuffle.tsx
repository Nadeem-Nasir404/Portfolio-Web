"use client"

import { useEffect, useState } from "react"

import { PartnerCard } from "@/components/partner-card"
import { firms, type Firm } from "@/content/site"
import { formatRate } from "@/lib/cashback/format"
import type { FirmRate } from "@/lib/cashback/rates"

function byName(list: readonly Firm[]) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name))
}

/** Alphabetical on the server, then a fresh shuffle after mount so hydration matches. */
export function FirmShuffle({ rates = {} }: { rates?: Record<string, FirmRate> }) {
  const [list, setList] = useState<Firm[]>(() => byName(firms))
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const next = [...firms]
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        const swap = next[i]
        next[i] = next[j]
        next[j] = swap
      }
      setList(next)
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((firm) => (
        <li key={firm.id} className="min-w-0">
          <PartnerCard firm={firm} anchor={false} cashback={rates[firm.id]?.firstBp ? formatRate(rates[firm.id].firstBp) : null} />
        </li>
      ))}
    </ul>
  )
}
