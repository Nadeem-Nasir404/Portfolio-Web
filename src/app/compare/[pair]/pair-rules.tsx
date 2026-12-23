"use client"

import { CheckIcon } from "lucide-react"
import { useState } from "react"

import { best, rows as ruleRows, type Cell, type RowId } from "@/content/firm-rules"
import { cn } from "@/lib/utils"

type FirmCol = { id: string; name: string; cells: Partial<Record<Exclude<RowId, "price">, Cell>> }

export function PairRules({ left, right, checkedOn }: { left: FirmCol; right: FirmCol; checkedOn: string }) {
  const [onlyDiff, setOnlyDiff] = useState(false)
  const cols = [left, right]
  const visible = ruleRows.filter((row): row is Exclude<(typeof ruleRows)[number], { id: "price" }> => {
    if (row.id === "price") return false
    if (!onlyDiff) return true
    return (left.cells[row.id]?.text ?? "Not published") !== (right.cells[row.id]?.text ?? "Not published")
  })

  return (
    <section className="surface flex flex-col gap-3 rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Key rules</h2>
          <p className="text-sm text-muted-foreground">From each firm&apos;s rules sheet. Checked on {checkedOn}.</p>
        </div>
        <button
          type="button"
          aria-pressed={onlyDiff}
          onClick={() => setOnlyDiff((v) => !v)}
          className={cn(
            "min-h-11 rounded-full border px-4 text-sm",
            onlyDiff ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground",
          )}
        >
          Differences only
        </button>
      </div>
      <ul className="flex flex-col gap-3 md:hidden">
        {visible.map((row) => {
          const prefer = "prefer" in row ? row.prefer : undefined
          const top = prefer ? best(cols.map((col) => col.cells[row.id]?.value), prefer) : null
          return (
            <li key={row.id} className="surface-inset rounded-xl p-3">
              <p className="text-xs text-muted-foreground">{row.label}</p>
              <dl className="mt-2 grid gap-2">
                {cols.map((col) => {
                  const cell = col.cells[row.id]
                  const better = top !== null && cell?.value === top
                  return (
                    <div key={col.id}>
                      <dt className="text-xs text-muted-foreground">{col.name}</dt>
                      <dd className="flex items-start gap-1.5 text-sm break-words">
                        <span>{cell?.text ?? "Not published"}</span>
                        {better ? <CheckIcon aria-label="Better value" className="mt-0.5 size-3.5 shrink-0 text-primary" /> : null}
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </li>
          )
        })}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl border md:block">
        <table className="w-full min-w-[36rem] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="sticky top-0 bg-background px-3 py-2 font-medium">Rule</th>
              {cols.map((col) => (
                <th key={col.id} className="sticky top-0 bg-background px-3 py-2 font-medium">
                  {col.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const prefer = "prefer" in row ? row.prefer : undefined
              const top = prefer ? best(cols.map((col) => col.cells[row.id]?.value), prefer) : null
              return (
                <tr key={row.id} className="border-b last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-medium">
                    {row.label}
                  </th>
                  {cols.map((col) => {
                    const cell = col.cells[row.id]
                    const better = top !== null && cell?.value === top
                    return (
                      <td key={col.id} className="px-3 py-2 break-words">
                        <span className="inline-flex items-start gap-1.5">
                          <span>{cell?.text ?? "Not published"}</span>
                          {better ? <CheckIcon aria-label="Better value" className="mt-0.5 size-3.5 shrink-0 text-primary" /> : null}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
            <tr>
              <th scope="row" className="px-3 py-2 text-left font-medium">
                Source
              </th>
              {cols.map((col) => (
                <td key={col.id} className="px-3 py-2 text-xs text-muted-foreground">
                  Verified source
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground md:hidden">Verified source · checked on {checkedOn}.</p>
    </section>
  )
}
