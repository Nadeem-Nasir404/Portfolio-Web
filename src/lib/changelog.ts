import changes from "@/content/firm-changelog.json"
import { firms } from "@/content/site"

export type ChangeKind = "offers" | "rules" | "payouts"

export type ChangeRow = {
  date: string
  sha: string
  firm: string
  field: string
  before: string
  after: string
  kind: ChangeKind
}

const live = new Set(firms.map((firm) => firm.id))

const kindOf = (field: string): ChangeKind => {
  if (field === "perk" || field === "off" || field === "offer" || field === "code") return "offers"
  if (field === "split" || field === "daily" || field === "drawdown") return "rules"
  return "payouts"
}

function blank(value: string) {
  return !value || value === "—" || value === "-"
}

/** Live firms only, no first-time setup rows, and one row when perk and discount changed together. */
export function publicChanges(): ChangeRow[] {
  const rows = (changes as Omit<ChangeRow, "kind">[]).filter((row) => live.has(row.firm) && !blank(row.before))
  const merged = new Set<string>()
  const out: ChangeRow[] = []
  for (const row of rows) {
    const key = `${row.sha}:${row.firm}`
    if (row.field === "off" && rows.some((other) => other.sha === row.sha && other.firm === row.firm && other.field === "perk")) {
      continue
    }
    if (row.field === "perk" && rows.some((other) => other.sha === row.sha && other.firm === row.firm && other.field === "off")) {
      if (merged.has(key)) continue
      merged.add(key)
    }
    out.push({ ...row, kind: kindOf(row.field) })
  }
  return out
}

export function firmChangedRecently(firmId: string, today: string) {
  const cutoff = new Date(`${today}T00:00:00Z`)
  cutoff.setUTCDate(cutoff.getUTCDate() - 30)
  const min = cutoff.toISOString().slice(0, 10)
  return publicChanges().some((row) => row.firm === firmId && row.date >= min)
}
