import { firms, liveOffer, type Firm } from "../content/site.ts"

export type TimedPromo = {
  firm: Firm
  code: string
  percent: number
  until: string
  condition?: string
}

/** UTC end of an offer day, matching `liveOffer` (that calendar day included). */
export function offerEndsAt(until: string) {
  return new Date(`${until}T23:59:59.999Z`).getTime()
}

export function isRealUntil(until: string | undefined | null): until is string {
  if (!until || !/^\d{4}-\d{2}-\d{2}$/.test(until)) return false
  const time = Date.parse(`${until}T00:00:00Z`)
  return Number.isFinite(time)
}

/**
 * Timed offers already stored on a firm, still live on `now`.
 * Firms without a real `until` date are left out. Order is by firm name.
 */
export function liveTimedPromos(now: Date | string = new Date(), list: readonly Firm[] = firms): TimedPromo[] {
  return list
    .flatMap((firm) => {
      const offer = liveOffer(firm, now)
      if (!offer || !isRealUntil(offer.until)) return []
      return [{ firm, code: offer.code, percent: offer.percent, until: offer.until, condition: offer.condition }]
    })
    .sort((a, b) => a.firm.name.localeCompare(b.firm.name))
}

let cachedDay = ""
let cachedPromos: TimedPromo[] = []

/** Stable client snapshot for useSyncExternalStore. Rechecks when the UTC day changes. */
export function liveTimedPromosSnapshot() {
  const day = new Date().toISOString().slice(0, 10)
  if (day !== cachedDay) {
    cachedDay = day
    cachedPromos = liveTimedPromos(day)
  }
  return cachedPromos
}

export const emptyPromos: TimedPromo[] = []

export function countdownParts(until: string, now = Date.now()) {
  const left = offerEndsAt(until) - now
  if (left <= 0) return null
  const days = Math.floor(left / 86_400_000)
  const hours = Math.floor((left % 86_400_000) / 3_600_000)
  const minutes = Math.floor((left % 3_600_000) / 60_000)
  return { days, hours, minutes, label: `${days}d ${hours}h ${minutes}m left` }
}
