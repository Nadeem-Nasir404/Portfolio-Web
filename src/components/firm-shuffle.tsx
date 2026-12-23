"use client"

import { useEffect, useState } from "react"

import { PartnerCard } from "@/components/partner-card"
import { firms, type Firm } from "@/content/site"

function byName(list: readonly Firm[]) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name))
}

/** Alphabetical on the server, then a fresh shuffle after mount so hydration matches. */
export function FirmShuffle() {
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
          <PartnerCard firm={firm} anchor={false} />
        </li>
      ))}
    </ul>
  )
}
