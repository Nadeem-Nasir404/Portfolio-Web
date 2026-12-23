"use client"

import Link from "next/link"
import { useMemo, useState } from "react"

import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"
import { formatDay } from "@/lib/dates"
import type { ChangeKind, ChangeRow } from "@/lib/changelog"

const labels: Record<string, string> = {
  code: "Code",
  perk: "Offer",
  offer: "Offer",
  off: "Discount",
  daily: "Daily loss",
  split: "Profit split",
  drawdown: "Drawdown",
}

const kinds: { id: ChangeKind | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "offers", label: "Offers" },
  { id: "rules", label: "Rules" },
  { id: "payouts", label: "Payouts" },
]

function show(field: string, value: string) {
  if (!value || value === "—") return "None"
  if (field === "off" && /^\d+(\.\d+)?$/.test(value)) return `${value}%`
  if (field === "offer") {
    const code = value.match(/code:\s*"([^"]+)"/)?.[1]
    const percent = value.match(/percent:\s*(\d+(?:\.\d+)?)/)?.[1]
    const until = value.match(/until:\s*"([^"]+)"/)?.[1]
    if (code && percent) return `${code}: ${percent}% off${until ? ` until ${formatDay(until)}` : ""}`
  }
  return value.replace(/\d{4}-\d{2}-\d{2}/g, (iso) => formatDay(iso))
}

const chip =
  "inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"

export function ChangesExplorer({ rows }: { rows: ChangeRow[] }) {
  const [firm, setFirm] = useState("all")
  const [kind, setKind] = useState<ChangeKind | "all">("all")
  const firmIds = [...new Set(rows.map((row) => row.firm))]
  const visible = useMemo(
    () => rows.filter((row) => (firm === "all" || row.firm === firm) && (kind === "all" || row.kind === kind)),
    [rows, firm, kind],
  )
  const groups = useMemo(() => {
    const map = new Map<string, ChangeRow[]>()
    for (const row of visible) {
      const list = map.get(row.date) ?? []
      list.push(row)
      map.set(row.date, list)
    }
    return [...map.entries()]
  }, [visible])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by firm">
          <button type="button" aria-pressed={firm === "all"} onClick={() => setFirm("all")} className={chip}>All firms</button>
          {firmIds.map((id) => {
            const item = firms.find((f) => f.id === id)
            return (
              <button key={id} type="button" aria-pressed={firm === id} onClick={() => setFirm(id)} className={chip}>
                {item?.name ?? id}
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {kinds.map((item) => (
            <button key={item.id} type="button" aria-pressed={kind === item.id} onClick={() => setKind(item.id)} className={chip}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">No changes match these filters.</p>
      ) : (
        groups.map(([date, list]) => (
          <section key={date} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold tabular-nums">{formatDay(date)}</h2>
            <ul className="flex flex-col gap-2">
              {list.map((row, index) => {
                const item = firms.find((f) => f.id === row.firm)
                return (
                  <li key={`${row.sha}-${row.firm}-${row.field}-${index}`} className="surface flex flex-col gap-2 rounded-2xl p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {item ? (
                        <Link href={`/firms/${item.id}`} className="inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline">
                          <FirmLogo firm={item} className="size-7 rounded-lg text-[10px]" />
                          {item.name}
                        </Link>
                      ) : (
                        <span className="font-medium">{row.firm}</span>
                      )}
                      <span className="rounded-full border px-2 py-1 text-xs font-medium">{labels[row.field] ?? row.field}</span>
                    </div>
                    <p className="text-sm break-words">
                      <span className="text-muted-foreground line-through">{show(row.field, row.before)}</span>
                      <span aria-hidden className="mx-2 text-muted-foreground">→</span>
                      <span className="sr-only"> changed to </span>
                      {show(row.field, row.after)}
                    </p>
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
