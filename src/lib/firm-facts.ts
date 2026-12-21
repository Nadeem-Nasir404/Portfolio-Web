import type { FirmRate } from "@/lib/cashback/rates"
import { plans, planPrice, traits, type Offer } from "@/content/firm-plans"
import { checkedOn, firmRules, sizes, type Size } from "@/content/firm-rules"
import { firms, type Firm } from "@/content/site"

export { checkedOn }

export function rulesFor(id: string) {
  return firmRules.find((firm) => firm.id === id) ?? null
}

/** Lowest published price after the firm's own discount. Null when nothing is published. */
export function cheapestAfterCode(firmId: string, offer: Offer) {
  let best: { pay: number; list: number; off: number; size: Size; plan: string } | null = null
  for (const plan of plans) {
    if (plan.firm !== firmId) continue
    for (const size of sizes) {
      const price = planPrice(plan, size.id, true, offer)
      if (!price) continue
      if (!best || price.pay < best.pay) {
        best = { pay: price.pay, list: price.list, off: price.off, size: size.id, plan: plan.name }
      }
    }
  }
  return best
}

export function hasInstant(firmId: string) {
  return plans.some((plan) => plan.firm === firmId && plan.type === "instant")
}

export function hasNoDaily(firmId: string) {
  return plans.some((plan) => plan.firm === firmId && plan.daily === 0)
}

export function hasNoKyc(firmId: string) {
  return traits[firmId]?.kyc === "none"
}

/** Price after the code, then the first-purchase cashback rate. No rate means code-only. */
export function trueCost(pay: number, rate: FirmRate | null | undefined) {
  if (!rate || rate.firstBp <= 0) return { pay, cashback: null as number | null, net: pay, rateBp: 0 }
  const cashback = Math.round((pay * rate.firstBp) / 100) / 100
  return { pay, cashback, net: Math.round((pay - cashback) * 100) / 100, rateBp: rate.firstBp }
}

export function firmById(id: string) {
  return firms.find((firm) => firm.id === id) ?? null
}

/** Each unordered pair once, alphabetical by id. */
export function firmPairs() {
  const ids = firms.map((firm) => firm.id).sort()
  const pairs: { a: string; b: string; slug: string }[] = []
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      pairs.push({ a: ids[i], b: ids[j], slug: `${ids[i]}-vs-${ids[j]}` })
    }
  }
  return pairs
}

export function pairFromSlug(slug: string) {
  const ids = firms.map((firm) => firm.id).sort((a, b) => b.length - a.length)
  for (const a of ids) {
    if (!slug.startsWith(`${a}-vs-`)) continue
    const b = slug.slice(a.length + 4)
    if (!ids.includes(b) || a === b) return null
    const [left, right] = [a, b].sort()
    if (`${left}-vs-${right}` !== slug) return null
    return { a: left, b: right }
  }
  return null
}

export function kycLabel(firm: Firm) {
  const kyc = traits[firm.id]?.kyc
  if (kyc === "none") return "No KYC"
  if (kyc === "later") return "KYC required"
  return null
}

export function splitLabel(firmId: string) {
  return rulesFor(firmId)?.cells.split?.short ?? rulesFor(firmId)?.cells.split?.text ?? null
}

export function payoutLabel(firmId: string) {
  return rulesFor(firmId)?.cells.frequency?.short ?? rulesFor(firmId)?.cells.frequency?.text ?? null
}

/** "10% on every purchase", or "10% on the first purchase, then 5% after". Null when the firm pays nothing. */
export function cashbackLine(rate: FirmRate | null | undefined) {
  if (!rate || (rate.firstBp <= 0 && rate.repeatBp <= 0)) return null
  const first = rate.firstBp / 100
  const repeat = rate.repeatBp / 100
  if (rate.firstBp === rate.repeatBp) return `${first}% on every purchase at this firm.`
  if (rate.repeatBp <= 0) return `${first}% on the first purchase at this firm only.`
  return `${first}% on the first purchase at this firm, then ${repeat}% after.`
}
