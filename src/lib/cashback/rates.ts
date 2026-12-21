export type EntryStatus = "pending" | "approved" | "rejected"

export type FirmRate = { firstBp: number; repeatBp: number }

/** Keyed by firmKey(name). A firm that isn't listed earns nothing. */
export type RateSettings = { firms: Record<string, FirmRate> }

/** Entries store the firm's name as typed or read, so match on letters and digits only. */
export const firmKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "")

export type RateInput = {
  id: string
  purchaseDate: string // YYYY-MM-DD
  createdAt: string | Date
  firm: string
  amountPaidCents: number
  status: EntryStatus
  /** Set when the cashback is marked paid. A paid entry keeps these whatever changes later. */
  paidRateBp?: number | null
  paidCashbackCents?: number | null
}

export type RatedEntry<T extends RateInput> = T & {
  /** True when this is the buyer's first approved purchase at this firm. */
  first: boolean
  /** Rate this entry earns, or would earn if approved. */
  rateBp: number
  /** Cashback owed for this entry. Zero unless approved. */
  cashbackCents: number
}

export type CashbackSummary = {
  approvedTotalCents: number
  cashbackDueCents: number
}

function time(value: string | Date) {
  return value instanceof Date ? value.getTime() : new Date(value).getTime()
}

/** Purchase date, then creation time, then id so ties are stable. */
export function compareEntries(a: RateInput, b: RateInput) {
  if (a.purchaseDate !== b.purchaseDate) return a.purchaseDate < b.purchaseDate ? -1 : 1
  const t = time(a.createdAt) - time(b.createdAt)
  if (t !== 0) return t
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}

/**
 * Applies a buyer's own rate exceptions on top of the firm rates. Keyed by firmKey(name).
 * An exception replaces that firm's rate for this buyer on every buy that pays something,
 * first and later alike. A 0% rate stays 0%, so a firm that only pays on the first buy
 * still pays nothing on later ones. Other firms keep their normal rates.
 */
export function withBuyerRates(settings: RateSettings, exceptions: Record<string, number> | null | undefined): RateSettings {
  if (!exceptions || Object.keys(exceptions).length === 0) return settings
  const firms = { ...settings.firms }
  for (const [key, bp] of Object.entries(exceptions)) {
    const rate = firms[key]
    if (!rate) continue
    firms[key] = { firstBp: rate.firstBp > 0 ? bp : 0, repeatBp: rate.repeatBp > 0 ? bp : 0 }
  }
  return { firms }
}

export function cashbackFor(amountCents: number, rateBp: number) {
  return Math.round((amountCents * rateBp) / 10_000)
}

/**
 * Rates one buyer's entries. Each firm has a rate for the first approved purchase there
 * and one for later ones. A paid entry anywhere in the history uses up "first" for its
 * firm, so a back-dated purchase can't earn the first-purchase rate a second time.
 * Returned in purchase order.
 */
export function rateEntries<T extends RateInput>(
  entries: readonly T[],
  settings: RateSettings,
): RatedEntry<T>[] {
  const sorted = [...entries].sort(compareEntries)
  const used = new Set(sorted.filter((e) => e.paidRateBp != null).map((e) => firmKey(e.firm)))
  return sorted.map((entry) => {
    const key = firmKey(entry.firm)
    const first = !used.has(key)
    const rate = settings.firms[key]
    const rateBp = entry.paidRateBp ?? (rate ? (first ? rate.firstBp : rate.repeatBp) : 0)
    const approved = entry.status === "approved"
    if (approved) used.add(key)
    return {
      ...entry,
      first,
      rateBp,
      cashbackCents: approved ? (entry.paidCashbackCents ?? cashbackFor(entry.amountPaidCents, rateBp)) : 0,
    }
  })
}

/**
 * What each pending entry would earn if it is approved, by entry id.
 * Pending entries are rated as if approved, so a second pending buy at the same firm gets
 * the repeat rate instead of the first-purchase rate a second time.
 */
export function pendingEstimates<T extends RateInput>(
  entries: readonly T[],
  settings: RateSettings,
): Map<string, { rateBp: number; cashbackCents: number }> {
  const pending = new Set(entries.filter((e) => e.status === "pending").map((e) => e.id))
  const out = new Map<string, { rateBp: number; cashbackCents: number }>()
  if (pending.size === 0) return out
  const asApproved = entries.map((e) => (pending.has(e.id) ? { ...e, status: "approved" as const } : e))
  for (const e of rateEntries(asApproved, settings)) {
    if (pending.has(e.id)) out.set(e.id, { rateBp: e.rateBp, cashbackCents: e.cashbackCents })
  }
  return out
}

/** What the buyer's pending entries would earn if each one is approved. */
export function pendingCashbackCents<T extends RateInput>(entries: readonly T[], settings: RateSettings): number {
  let sum = 0
  for (const v of pendingEstimates(entries, settings).values()) sum += v.cashbackCents
  return sum
}

/**
 * The rate a new purchase at this firm would earn: the first-purchase rate until the buyer has
 * an approved, paid or pending purchase there, then the repeat rate.
 */
export function nextRateBp(
  entries: readonly Pick<RateInput, "firm" | "status">[],
  settings: RateSettings,
  firm: string,
): number {
  const key = firmKey(firm)
  const rate = settings.firms[key]
  if (!key || !rate) return 0
  const used = entries.some((e) => e.status !== "rejected" && firmKey(e.firm) === key)
  return used ? rate.repeatBp : rate.firstBp
}

export function summarize(rated: readonly RatedEntry<RateInput>[]): CashbackSummary {
  let approvedTotalCents = 0
  let cashbackDueCents = 0
  for (const e of rated) {
    if (e.status !== "approved") continue
    approvedTotalCents += e.amountPaidCents
    cashbackDueCents += e.cashbackCents
  }
  return { approvedTotalCents, cashbackDueCents }
}
