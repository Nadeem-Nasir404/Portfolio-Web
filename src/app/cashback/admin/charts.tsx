"use client"

import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import type { AdminEntry } from "./entries-panel"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export function AdminCharts({ entries }: { entries: AdminEntry[] }) {
  const approved = entries.filter((e) => e.status === "approved")
  const byMonth = new Map<string, { owed: number; paid: number }>()
  for (const e of approved) {
    const id = e.purchaseDate.slice(0, 7)
    const row = byMonth.get(id) ?? { owed: 0, paid: 0 }
    row.owed += e.cashbackCents
    if (e.paidAt) row.paid += e.cashbackCents
    byMonth.set(id, row)
  }
  const area = [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([id, row]) => ({
      label: months[Number(id.slice(5)) - 1] ?? id,
      owed: row.owed / 100,
      paid: row.paid / 100,
    }))
  const firms = new Map<string, number>()
  for (const e of entries) firms.set(e.firm || "Unknown", (firms.get(e.firm || "Unknown") ?? 0) + 1)
  const bars = [...firms.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, claims]) => ({ name, claims }))

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="surface rounded-3xl p-4">
        <h2 className="mb-3 font-serif text-2xl">Cashback over time</h2>
        {area.length === 0 ? (
          <p className="text-sm text-muted-foreground">No approved purchases yet.</p>
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={area}>
                <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="owed" name="Owed" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} />
                <Area type="monotone" dataKey="paid" name="Paid" stroke="var(--chart-3)" fill="var(--chart-3)" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
      <section className="surface rounded-3xl p-4">
        <h2 className="mb-3 font-serif text-2xl">Claims by firm</h2>
        {bars.length === 0 ? (
          <p className="text-sm text-muted-foreground">No claims yet.</p>
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bars}>
                <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} interval={0} />
                <YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="claims" fill="var(--gradient-bold-from)" radius={6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  )
}
