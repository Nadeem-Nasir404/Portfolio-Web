export type EntryStatus = "pending" | "approved" | "rejected"

export type RateSettings = {
  baseRateBp: number
  upgradedRateBp: number
  thresholdCents: number
}

export type RateInput = {
  id: string
  purchaseDate: string // YYYY-MM-DD
  createdAt: string | Date
  amountPaidCents: number
  status: EntryStatus
  /** Set when the cashback is marked paid. A paid entry keeps these whatever changes later. */
  paidRateBp?: number | null
  paidCashbackCents?: number | null
}

export type RatedEntry<T extends RateInput> = T & {
  /** Approved purchases (cents) ordered before this entry. */
  approvedBeforeCents: number
  /** Rate this entry earns, or would earn if approved. */
  rateBp: number
  /** Cashback owed for this entry. Zero unless approved. */
  cashbackCents: number
}

export type CashbackSummary = {
  approvedTotalCents: number
  cashbackDueCents: number
  thresholdCents: number
  progress: number // 0..1
  upgraded: boolean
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

export function cashbackFor(amountCents: number, rateBp: number) {
  return Math.round((amountCents * rateBp) / 10_000)
}

/**
 * Rates one buyer's entries. An entry gets the base rate while the approved
 * purchases ordered before it are below the threshold, and the upgraded rate
 * after that, so the purchase that crosses the threshold stays at base.
 * Returned in purchase order.
 */
export function rateEntries<T extends RateInput>(
  entries: readonly T[],
  settings: RateSettings,
): RatedEntry<T>[] {
  const sorted = [...entries].sort(compareEntries)
  let approvedBefore = 0
  return sorted.map((entry) => {
    const rateBp =
      entry.paidRateBp ??
      (approvedBefore < settings.thresholdCents ? settings.baseRateBp : settings.upgradedRateBp)
    const approved = entry.status === "approved"
    const rated = {
      ...entry,
      approvedBeforeCents: approvedBefore,
      rateBp,
      cashbackCents: approved ? (entry.paidCashbackCents ?? cashbackFor(entry.amountPaidCents, rateBp)) : 0,
    }
    if (approved) approvedBefore += entry.amountPaidCents
    return rated
  })
}

export function summarize(
  rated: readonly RatedEntry<RateInput>[],
  settings: RateSettings,
): CashbackSummary {
  let approvedTotalCents = 0
  let cashbackDueCents = 0
  for (const e of rated) {
    if (e.status !== "approved") continue
    approvedTotalCents += e.amountPaidCents
    cashbackDueCents += e.cashbackCents
  }
  const progress =
    settings.thresholdCents > 0 ? Math.min(1, approvedTotalCents / settings.thresholdCents) : 1
  return {
    approvedTotalCents,
    cashbackDueCents,
    thresholdCents: settings.thresholdCents,
    progress,
    upgraded: approvedTotalCents >= settings.thresholdCents,
  }
}
