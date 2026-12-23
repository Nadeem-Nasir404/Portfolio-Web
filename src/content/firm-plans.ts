/**
 * Every plan each firm sells, from its own site and docs, read on 15 December 2026.
 * `null` means the firm does not publish it. Never fill it from memory.
 */
import { firmRules, sizes, type Size } from "./firm-rules.ts"

export const plansCheckedOn = "15 December 2026"

export type PlanType = "instant" | "1-step" | "2-step"
type Prices = (number | null)[]

/** The nine program styles. Name matches win; the rest follow the rule clusters. */
export const planStyles = [
  { id: "turbo", label: "Turbo" },
  { id: "classic", label: "Classic" },
  { id: "pro", label: "Pro" },
  { id: "mid", label: "Mid DD" },
  { id: "wider", label: "Wider room" },
  { id: "nodaily", label: "No daily" },
  { id: "instant", label: "Instant" },
  { id: "2-step", label: "2-Step" },
  { id: "other", label: "Other" },
] as const

export type PlanStyle = (typeof planStyles)[number]["id"]

export type Plan = {
  id: string
  firm: string
  name: string
  type: PlanType
  style: PlanStyle
  /** List price in USD per entry of `sizes`. null: not sold, or not published. */
  prices: Prices
  /** Profit target in percent. 0: no target. */
  target: number | null
  targetNote?: string
  /** Daily loss limit in percent. 0: no daily limit. */
  daily: number | null
  /** What the daily limit is measured from. */
  basis: "balance" | "equity" | null
  drawdown: number | null
  drawdownType: "static" | "trailing" | null
  /** Trader's share in percent. */
  split: number | null
  /** Used when the firm's discount on this plan differs from its usual one. */
  off?: number
  source: string
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")
const unpublished: Prices = [null, null, null, null, null, null]

/** A name that already says the style. 2-Step and Instant win when a name has two of these. */
function styleFromName(name: string): PlanStyle | null {
  const n = name.toLowerCase()
  if (n.includes("2-step")) return "2-step"
  if (n.includes("instant")) return "instant"
  if (n.includes("turbo")) return "turbo"
  if (n.includes("classic")) return "classic"
  if (/\bpro\b/.test(n)) return "pro"
  return null
}

/** Plans whose names do not say the style. Keyed by id. */
const styleByRules: Record<string, PlanStyle> = {
  "goat-goat": "other",
  "vest-1-step": "nodaily",
  "hypernova-tight-risk": "turbo",
  "hypernova-low-risk": "classic",
  "hypernova-medium-risk": "wider",
  "myfundedperps-elite-3-daily": "mid",
  "myfundedperps-elite-no-daily-limit": "nodaily",
  "myfundedperps-select": "turbo",
  "myfundedperps-direct": "instant",
  "propr-1-step-max": "mid",
  "iceberg-1-step-unlimited": "classic",
  "iceberg-1-step-rwa": "pro",
  "northbook-1-step-base": "turbo",
  "northbook-1-step-prime": "wider",
}

function plan(firm: string, name: string, type: PlanType, rest: Omit<Plan, "id" | "firm" | "name" | "type" | "style">): Plan {
  const id = `${firm}-${slug(name)}`
  const style = styleFromName(name) ?? styleByRules[id]
  if (!style) throw new Error(`No program style for ${id}`)
  return { id, firm, name, type, style, ...rest }
}

/** Target, daily limit, drawdown. Most 1-step plans are balance-based and static. */
function rules(
  target: number | null,
  daily: number | null,
  drawdown: number | null,
  split: number | null,
  more: Partial<Pick<Plan, "basis" | "drawdownType" | "targetNote" | "off">> = {},
) {
  return { target, daily, drawdown, split, basis: "balance" as Plan["basis"], drawdownType: "static" as Plan["drawdownType"], ...more }
}

const goat = "https://help.goatfundedperpetuals.com/trading-rules.html"
const vest = "https://docs.vestmarkets.com/vest-capital/account-tiers.md"
const hyper = "https://hypernova.xyz/docs/rulebook"
const vanta = "https://www.vantatrading.io/rules"
const bungee = "https://www.bungee.exchange/funded-perps"
const mfp = "https://myfundedperpetuals.com/faq"
const propr = "https://www.propr.xyz/rules"
const breakout = "https://intercom.help/breakoutprop/en/articles/11643732-what-types-of-breakout-evaluations-can-i-purchase"
const iceberg = "https://docs.iceberg.cash/account-plans"
const northbook = "https://northbook.xyz/rulebook/rules"
const o2 = "https://docs.o2.app/turbo/pricing.html"

export const plans: Plan[] = [
  plan("goat", "Classic", "1-step", {
    prices: [64.44, 131.11, 308.89, 553.33, 1097.78, null],
    ...rules(10, 3, 6, 80),
    source: goat,
  }),
  plan("goat", "Turbo", "1-step", {
    prices: [31.11, 71.11, 160, 260, 482.22, null],
    ...rules(9, 3, 3, null, { basis: null, drawdownType: null }),
    source: goat,
  }),
  plan("goat", "Goat", "1-step", {
    prices: [15.56, 37.78, 86.67, 164.44, 308.89, null],
    ...rules(12, 2, 3, 60, { basis: null, drawdownType: null, targetNote: "Base build of the custom builder" }),
    source: goat,
  }),

  plan("vest", "1-Step", "1-step", {
    prices: [90, 180, 430, 850, 1790, null],
    ...rules(10, 0, 6, 80, { basis: null, targetNote: "5 to 20% selectable" }),
    source: vest,
  }),
  plan("vest", "Instant", "instant", {
    prices: [200, 400, 1000, 2000, null, null],
    ...rules(0, 0, 4, 95, { basis: null, drawdownType: null, off: 5 }),
    source: vest,
  }),

  plan("hypernova", "Tight risk", "1-step", { prices: [25, 50, 120, 200, 400, 800], ...rules(9, 3, 3, 80), source: hyper }),
  plan("hypernova", "Low risk", "1-step", { prices: [60, 110, 275, 500, 1000, 1950], ...rules(10, 3, 6, 80), source: hyper }),
  plan("hypernova", "Medium risk", "1-step", { prices: [80, 150, 365, 675, 1350, 2700], ...rules(10, 4, 7, 80), source: hyper }),

  plan("vanta", "Classic 3% daily", "1-step", { prices: [67, 127, 303, 577, 1099, null], ...rules(10, 3, 5, 100), source: vanta }),
  plan("vanta", "Classic 5% daily", "1-step", { prices: [79, 150, 358, 682, 1299, null], ...rules(10, 5, 5, 100), source: vanta }),
  plan("vanta", "Instant", "instant", {
    prices: [null, null, 750, 1500, 2999, null],
    ...rules(0, 3, 5, 80, { basis: "equity", drawdownType: "trailing" }),
    source: "https://www.vantatrading.io/instant-funded",
  }),

  plan("bungee", "Classic", "1-step", { prices: [null, 90, 240, 450, 900, null], ...rules(10, 3, 6, 80), source: bungee }),
  plan("bungee", "Pro", "1-step", { prices: [null, 70, 165, 300, 600, null], ...rules(12, 3, 5, 80), source: bungee }),
  plan("bungee", "Turbo", "1-step", { prices: [null, 45, 100, 190, 360, null], ...rules(9, 3, 3, 80), source: bungee }),

  plan("myfundedperps", "Elite 3% daily", "1-step", {
    prices: [54, 105, 274, 545, null, null],
    ...rules(10, 3, 5, 80, { basis: "equity" }),
    source: mfp,
  }),
  plan("myfundedperps", "Elite no daily limit", "1-step", {
    prices: [99, 194, 482, 959, null, null],
    ...rules(10, 0, 5, 80, { basis: null }),
    source: mfp,
  }),
  plan("myfundedperps", "Select", "1-step", { prices: [null, 40, 100, 190, 360, null], ...rules(9, 3, 3, null, { basis: "equity" }), source: mfp }),
  plan("myfundedperps", "Direct", "instant", { prices: [200, 400, 1000, null, null, null], ...rules(0, 0, 4, 95, { basis: null }), source: mfp }),

  plan("propr", "Classic 1-Step", "1-step", { prices: [60, 110, 275, 495, 999, 1998], ...rules(10, 3, 6, 80), source: propr }),
  plan("propr", "Turbo 1-Step", "1-step", { prices: [25, 50, 125, 245, 450, 899], ...rules(9, 3, 3, 80), source: propr }),
  plan("propr", "Pro 1-Step", "1-step", { prices: [45, 85, 185, 355, 699, 1399], ...rules(12, 3, 5, 80), source: propr }),
  plan("propr", "1-Step Max", "1-step", { prices: [49, 95, 249, 495, null, null], ...rules(10, 3, 5, 80), source: propr }),
  plan("propr", "Classic 2-Step", "2-step", {
    prices: [50, 100, 250, 450, 749, 1499],
    ...rules(10, 5, 8, 80, { drawdownType: "trailing", targetNote: "5% then 10%" }),
    source: propr,
  }),

  plan("breakout", "1-Step Classic", "1-step", { prices: [60, 110, 275, 495, 999, null], ...rules(10, 3, 6, 80), source: breakout }),
  plan("breakout", "1-Step Pro", "1-step", { prices: unpublished, ...rules(12, 3, 5, null, { drawdownType: null }), source: breakout }),
  plan("breakout", "1-Step Turbo", "1-step", { prices: unpublished, ...rules(9, 3, 3, null, { drawdownType: null }), source: breakout }),

  plan("iceberg", "1-Step Unlimited", "1-step", { prices: [47, 92, 237, 427, 857, null], ...rules(10, 3, 6, 80), source: iceberg }),
  plan("iceberg", "1-Step Pro", "1-step", { prices: [35, 69, 157, 297, 597, null], ...rules(12, 3, 5, 80), source: iceberg }),
  plan("iceberg", "1-Step RWA", "1-step", { prices: [39, 79, 179, 339, 679, null], ...rules(12, 3, 5, 80), source: iceberg }),
  plan("iceberg", "1-Step Turbo", "1-step", { prices: [19, 49, 119, 219, 399, null], ...rules(9, 3, 3, 80), source: iceberg }),
  plan("iceberg", "Instant Funding", "instant", { prices: [167, 337, 767, null, null, null], ...rules(0, 3, 6, 80), source: iceberg }),

  plan("northbook", "1-Step Base", "1-step", { prices: [25, 50, 120, 225, 425, null], ...rules(9, 3, 3, 80), source: northbook }),
  plan("northbook", "1-Step Classic", "1-step", { prices: [60, 105, 265, 495, 990, null], ...rules(10, 3, 6, 80), source: northbook }),
  plan("northbook", "1-Step Prime", "1-step", { prices: [85, 160, 385, null, null, null], ...rules(10, 3, 8, 80), source: northbook }),

  plan("o2", "Turbo Challenge", "1-step", {
    prices: [30, 60, null, null, null, null],
    ...rules(9, 3, 6, 100, { basis: "equity" }),
    source: "https://docs.o2.app/turbo/challenges/rules.html",
  }),
  plan("o2", "Turbo Instant", "instant", {
    prices: [150, 250, null, null, null, null],
    ...rules(9, null, 4, 100, { basis: null, targetNote: "every 30 days" }),
    source: o2,
  }),
]

/** Firm-wide facts the filters need. The wording and sources are in firm-rules. */
export const traits: Record<
  string,
  {
    kyc: "none" | "later"
    news: "yes" | "limited" | null
    payout: "instant" | "24h" | null
    allocation: number | null
    /** Taker fee in percent a side. null: the firm does not publish it. */
    taker: number | null
  }
> = {
  goat: { kyc: "later", news: "limited", payout: "24h", allocation: 200_000, taker: 0.045 },
  vest: { kyc: "later", news: null, payout: null, allocation: null, taker: null },
  hypernova: { kyc: "later", news: "yes", payout: "instant", allocation: 300_000, taker: 0.045 },
  vanta: { kyc: "later", news: "yes", payout: null, allocation: Infinity, taker: 0.03 },
  bungee: { kyc: "later", news: "yes", payout: "24h", allocation: 110_000, taker: 0.015 },
  myfundedperps: { kyc: "later", news: "limited", payout: null, allocation: 300_000, taker: 0.03 },
  propr: { kyc: "later", news: "yes", payout: "24h", allocation: 300_000, taker: null },
  breakout: { kyc: "later", news: "yes", payout: "24h", allocation: 200_000, taker: 0.04 },
  iceberg: { kyc: "none", news: "yes", payout: null, allocation: 200_000, taker: 0.045 },
  northbook: { kyc: "later", news: "yes", payout: "instant", allocation: 200_000, taker: 0.035 },
  o2: { kyc: "none", news: null, payout: "instant", allocation: null, taker: 0.025 },
}

export type Offer = { code: string; percent: number; condition?: string } | null

export type PlanPrice = {
  list: number
  /** What the buyer pays with the discount switched on. Same as list without one. */
  pay: number
  off: number
  verified: boolean
  note: string
}

/** The code to show for a plan: a running offer's own code covers 1-step (Classic) plans only. */
export function codeFor(p: Plan, offer: Offer, base: string | null) {
  return offer && p.type === "1-step" ? offer.code : base
}

/** The price of a plan at one size, or null when it isn't published. */
export function planPrice(p: Plan, size: Size, withCode: boolean, offer: Offer = null): PlanPrice | null {
  const list = p.prices[sizes.findIndex((s) => s.id === size)]
  if (list == null) return null
  const nad = firmRules.find((f) => f.id === p.firm)?.nad
  let off = withCode && nad ? (p.off ?? nad.off) : 0
  let note = off && nad?.first ? "first purchase" : ""
  let verified = off > 0 && Boolean(nad?.verified) && p.off === undefined
  // A running offer wins when it takes off more. Vanta's covers its Classic plans only.
  if (withCode && offer && offer.percent > off && p.type === "1-step") {
    off = offer.percent
    note = `with ${offer.code}${offer.condition ? ", paid in crypto" : ""}`
    verified = false
  }
  return { list, pay: Math.round(list * (100 - off)) / 100, off, verified, note }
}

export const filterDefs = [
  { id: "type", label: "Account type", options: [["instant", "Instant"], ["1-step", "1-Step"], ["2-step", "2-Step"]] },
  { id: "drawdown", label: "Drawdown", options: [["static", "Static"], ["trailing", "Trailing"]] },
  { id: "daily", label: "Daily loss", options: [["balance", "Balance-based"], ["equity", "Equity-based"], ["none", "No daily limit"]] },
  { id: "payout", label: "Payout speed", options: [["instant", "Instant"], ["24h", "Within 24h"]] },
  { id: "kyc", label: "KYC", options: [["none", "No KYC"], ["later", "KYC required"]] },
  { id: "news", label: "News trading", options: [["yes", "Allowed"], ["limited", "With limits"]] },
  { id: "capital", label: "Max allocation", options: [["100000", "$100K+"], ["200000", "$200K+"], ["300000", "$300K+"]] },
  { id: "fees", label: "Trading fees", options: [["low", "Low (0.03% or less a side)"]] },
] as const

export type FilterId = (typeof filterDefs)[number]["id"]
/** Several choices in one filter mean "any of these". Different filters all have to hold. */
export type Filters = Partial<Record<FilterId, string[]>>
/** What a plan fails on: one of the filters, or the price cap. */
export type Miss = FilterId | "price" | "style"

/** Price caps offered, in USD. */
export const pricePresets = [50, 100, 250, 500, 1000]

/** Taker fee, percent a side, at or under which the fee filter says "low". */
export const lowFee = 0.03

function fits(p: Plan, id: FilterId, value: string) {
  const t = traits[p.firm]
  switch (id) {
    case "type":
      return p.type === value
    case "drawdown":
      return p.drawdownType === value
    case "daily":
      return value === "none" ? p.daily === 0 : p.basis === value
    case "payout":
      // "Within 24h" includes the instant ones.
      return t.payout === value || (value === "24h" && t.payout === "instant")
    case "kyc":
      return t.kyc === value
    case "news":
      return t.news === value
    case "capital":
      return t.allocation !== null && t.allocation >= Number(value)
    case "fees":
      return t.taker !== null && t.taker <= lowFee
  }
}

/** The filters (and the price cap) a plan fails. Empty means it fits everything. */
export function misses(
  p: Plan,
  f: Filters,
  price: number | null = null,
  max: number | null = null,
  styles: readonly PlanStyle[] = [],
): Miss[] {
  const out: Miss[] = []
  for (const def of filterDefs) {
    const chosen = f[def.id]
    if (chosen?.length && !chosen.some((v) => fits(p, def.id, v))) out.push(def.id)
  }
  if (styles.length && !styles.includes(p.style)) out.push("style")
  if (max !== null && (price === null || price > max)) out.push("price")
  return out
}

export function matches(
  p: Plan,
  f: Filters,
  price: number | null = null,
  max: number | null = null,
  styles: readonly PlanStyle[] = [],
) {
  return misses(p, f, price, max, styles).length === 0
}

export type Mode = "table" | "grid" | "side"
export type PriceMode = "sticker" | "code" | "cashback"
export type SortMode = "az" | "price" | "split" | "discount"
export type View = {
  mode: Mode
  size: Size
  code: boolean
  filters: Filters
  styles: PlanStyle[]
  max: number | null
  picked: string[]
  priceMode: PriceMode
  sort: SortMode
  splitMin: number | null
}

export const maxPicked = 3
export const defaultView: View = {
  mode: "table",
  size: "10k",
  code: true,
  filters: {},
  styles: [],
  max: null,
  picked: [],
  priceMode: "code",
  sort: "az",
  splitMin: null,
}

const drawdownStyle = {
  tight: "turbo",
  medium: "mid",
  wide: "wider",
  nodaily: "nodaily",
} as const satisfies Record<string, PlanStyle>

/** Turns the "Find my firm" answers into a view. Only what the buyer said becomes a filter. */
export function quizView(a: {
  budget: number | null
  size: Size
  noKyc: boolean
  payout: "instant" | "24h" | null
  styles?: PlanStyle[]
  drawdown?: keyof typeof drawdownStyle | null
}): View {
  const filters: Filters = {}
  if (a.noKyc) filters.kyc = ["none"]
  if (a.payout) filters.payout = [a.payout]
  const styles = [...new Set([...(a.styles ?? []), ...(a.drawdown ? [drawdownStyle[a.drawdown]] : [])])]
  return { ...defaultView, size: a.size, max: a.budget, filters, styles }
}

/** Reads a shared link. Anything unknown falls back to the default. */
export function parseView(search: string): View {
  const q = new URLSearchParams(search)
  const filters: Filters = {}
  for (const def of filterDefs) {
    const values = (q.get(def.id)?.split(",") ?? []).filter((v) => def.options.some(([id]) => id === v))
    if (values.length) filters[def.id] = [...new Set(values)]
  }
  const picked = [...new Set(q.get("plans")?.split(",") ?? [])]
    .filter((id) => plans.some((p) => p.id === id))
    .slice(0, maxPicked)
  const styles = [...new Set((q.get("style")?.split(",") ?? []).filter((id): id is PlanStyle => planStyles.some((s) => s.id === id)))]
  const mode = q.get("view")
  const max = Number(q.get("max"))
  const price = q.get("price")
  const sort = q.get("sort")
  const splitMin = Number(q.get("split"))
  return {
    mode: mode === "grid" || mode === "side" ? mode : "table",
    size: sizes.find((s) => s.id === q.get("size"))?.id ?? defaultView.size,
    // Prices always include the discount. Old links that turned it off are ignored.
    code: true,
    filters,
    styles,
    max: pricePresets.includes(max) ? max : null,
    picked: picked.length ? picked : defaultView.picked,
    priceMode: price === "sticker" || price === "cashback" ? price : "code",
    sort: sort === "price" || sort === "split" || sort === "discount" ? sort : "az",
    splitMin: splitMin === 80 ? 80 : null,
  }
}

/** A shareable query. Defaults (table, 10K, discount on, no picks) stay out of the URL. */
export function viewQuery(view: View) {
  const q = new URLSearchParams()
  if (view.mode !== defaultView.mode) q.set("view", view.mode)
  if (view.size !== defaultView.size) q.set("size", view.size)
  if (view.picked.length) q.set("plans", view.picked.join(","))
  for (const def of filterDefs) if (view.filters[def.id]?.length) q.set(def.id, view.filters[def.id]!.join(","))
  if (view.styles.length) q.set("style", view.styles.join(","))
  if (view.max !== null) q.set("max", String(view.max))
  if (view.priceMode !== defaultView.priceMode) q.set("price", view.priceMode)
  if (view.sort !== defaultView.sort) q.set("sort", view.sort)
  if (view.splitMin !== null) q.set("split", String(view.splitMin))
  const s = q.toString()
  return s ? `?${s}` : ""
}
