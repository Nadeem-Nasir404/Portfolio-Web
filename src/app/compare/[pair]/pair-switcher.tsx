"use client"

import { useRouter } from "next/navigation"

import { firms } from "@/content/site"

export function PairSwitcher({ leftId, rightId }: { leftId: string; rightId: string }) {
  const router = useRouter()

  function go(nextLeft: string, nextRight: string) {
    if (nextLeft === nextRight) return
    const [a, b] = [nextLeft, nextRight].sort()
    router.push(`/compare/${a}-vs-${b}`)
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="flex min-w-0 flex-col gap-1 text-sm">
        First firm
        <select
          value={leftId}
          onChange={(event) => go(event.target.value, rightId)}
          className="h-11 w-full min-w-0 rounded-xl border bg-background px-3"
        >
          {firms.map((firm) => (
            <option key={firm.id} value={firm.id} disabled={firm.id === rightId}>
              {firm.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm">
        Second firm
        <select
          value={rightId}
          onChange={(event) => go(leftId, event.target.value)}
          className="h-11 w-full min-w-0 rounded-xl border bg-background px-3"
        >
          {firms.map((firm) => (
            <option key={firm.id} value={firm.id} disabled={firm.id === leftId}>
              {firm.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
