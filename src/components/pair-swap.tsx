"use client"

import { useRouter } from "next/navigation"

import { firms } from "@/content/site"

export function PairSwap({
  current,
  other,
  label,
}: {
  current: string
  other: string
  label: string
}) {
  const router = useRouter()
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-muted-foreground">
      {label}
      <select
        value={current}
        onChange={(event) => {
          const next = event.target.value
          if (next === other) return
          const [a, b] = [next, other].sort()
          router.push(`/compare/${a}-vs-${b}`)
        }}
        className="h-11 w-full rounded-md border bg-background px-2 text-sm text-foreground"
      >
        {[...firms].sort((a, b) => a.name.localeCompare(b.name)).map((firm) => (
          <option key={firm.id} value={firm.id} disabled={firm.id === other}>
            {firm.name}
          </option>
        ))}
      </select>
    </label>
  )
}
