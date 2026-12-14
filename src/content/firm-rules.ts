/**
 * Rules for each firm's main 1-step plan at $10K, read from the firm's own site or docs.
 * Null means not found there. Never fill a gap from memory or a review site.
 * Recheck the source and move `checkedOn` when you change a value.
 */
export const checkedOn = "14 December 2026"

/** `value` is set only when the cell is a single number that can be ranked. */
export type Cell = { text: string; value?: number } | null

export type FirmRules = {
  id: string
  plan: string
  /** List price in cents for a $10K account, before any discount. */
  feeCents: number | null
  /** Shown instead of a single price when the price depends on an option. */
  feeText?: string
  target: Cell
  daily: Cell
  drawdown: Cell
  split: Cell
  payout: Cell
  source: string
}

const pct = (value: number, text = `${value}%`): Cell => ({ text, value })
const words = (text: string): Cell => ({ text })

export const firmRules: FirmRules[] = [
  {
    id: "hypernova",
    plan: "Low tier",
    feeCents: 11000,
    target: pct(10),
    daily: pct(3),
    drawdown: pct(6, "6% static"),
    split: pct(80, "80% (90% add-on)"),
    payout: words("On demand, USDC"),
    source: "https://hypernova.xyz/docs/rulebook",
  },
  {
    id: "propr",
    plan: "Classic 1-Step",
    feeCents: 11000,
    target: pct(10),
    daily: pct(3),
    drawdown: pct(6, "6% static"),
    split: pct(80),
    payout: words("On demand, $20 minimum, USDC"),
    source: "https://www.propr.xyz/rules",
  },
  {
    id: "myfundedperps",
    plan: "Elite",
    feeCents: 10500,
    target: pct(10),
    daily: pct(3, "3% (option)"),
    drawdown: pct(5, "5% static"),
    split: words("Up to 90%"),
    payout: words("On demand, $100 minimum"),
    source: "https://myfundedperpetuals.com/",
  },
  {
    id: "vanta",
    plan: "Classic",
    feeCents: null,
    feeText: "$64 to $127, by split (3% daily limit)",
    target: pct(10),
    daily: words("3% or 5%, you choose"),
    drawdown: pct(5, "5% static"),
    split: words("60 to 100%, you choose"),
    payout: words("Weekly, USDC"),
    source: "https://www.vantatrading.io/rules",
  },
  {
    id: "bungee",
    plan: "1-Step Classic",
    feeCents: null,
    target: pct(10),
    daily: pct(3),
    drawdown: pct(6, "6% static"),
    split: pct(80),
    payout: null,
    source: "https://www.bungee.exchange/funded-perps/rules",
  },
  {
    id: "goat",
    plan: "Classic",
    feeCents: null,
    target: pct(10),
    daily: pct(3),
    drawdown: pct(6, "6% static"),
    split: pct(80, "80% (90% option)"),
    payout: words("Every 24 hours, $40 minimum"),
    source: "https://help.goatfundedperpetuals.com/trading-rules.html",
  },
  {
    id: "iceberg",
    plan: "1-Step Unlimited",
    feeCents: null,
    target: pct(10),
    daily: pct(3),
    drawdown: pct(6, "6% static"),
    split: pct(80),
    payout: words("On demand, $25 minimum, USDC"),
    source: "https://docs.iceberg.cash/loss-limits",
  },
  {
    id: "northbook",
    plan: "Classic",
    feeCents: null,
    target: pct(10),
    daily: pct(3),
    drawdown: pct(6, "6% static"),
    split: words("Up to 90%"),
    payout: words("On demand, USDC"),
    source: "https://northbook.xyz/rulebook",
  },
  {
    id: "vest",
    plan: "Evaluation",
    feeCents: null,
    target: words("5 to 20%, you choose"),
    daily: words("None"),
    drawdown: words("6 to 8% static, you choose"),
    split: words("70 to 95%"),
    payout: words("On demand, USDC"),
    source: "https://docs.vestmarkets.com/vest-capital/overview.md",
  },
]

/** The best ranked value among the picked cells, or null when there is nothing to rank. */
export function best(values: (number | undefined | null)[], prefer: "low" | "high") {
  const known = values.filter((v): v is number => typeof v === "number")
  if (known.length < 2 || new Set(known).size < 2) return null
  return prefer === "low" ? Math.min(...known) : Math.max(...known)
}
