import "server-only"

import { firms } from "@/content/site"

import { db } from "./db"

export type ClickStat = { firmId: string; firmName: string; last7: number; last30: number }

/** One click on a firm's "Open with my link" (or any sponsored link to that firm). */
export async function recordClick(firmId: string, path: string) {
  const sql = await db()
  await sql`insert into cb_clicks (firm_id, path) values (${firmId}, ${path})`
  // Keep the table small: a year is plenty for trends.
  if (Math.random() < 0.02) await sql`delete from cb_clicks where at < now() - interval '400 days'`
}

/** Clicks per firm over the last 7 and 30 days, busiest first. Firms with no clicks are left out. */
export async function clickStats(): Promise<ClickStat[]> {
  const sql = await db()
  const rows = await sql<{ firm_id: string; last7: number; last30: number }[]>`
    select firm_id,
      count(*) filter (where at > now() - interval '7 days')::int as last7,
      count(*)::int as last30
    from cb_clicks
    where at > now() - interval '30 days'
    group by firm_id
  `
  return rows
    .map((r) => ({
      firmId: r.firm_id,
      firmName: firms.find((f) => f.id === r.firm_id)?.name ?? r.firm_id,
      last7: r.last7,
      last30: r.last30,
    }))
    .sort((a, b) => b.last30 - a.last30 || b.last7 - a.last7)
}
