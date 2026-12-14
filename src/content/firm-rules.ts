/**
 * 1-step plan of each firm, item by item. Official sources only unless a cell says otherwise.
 * Source: Nad's research sheet of 14 December 2026 (firm sites, docs and official X accounts),
 * plus earlier reads of the same official pages where the sheet is silent.
 * `null` means the firm does not state it anywhere we could read. Never fill it from memory.
 */
export const checkedOn = "14 December 2026"

/** tested: we tried the code at checkout. conflict: the firm's own official pages differ. */
export type Tag = "tested" | "conflict"

export type Cell = {
  text: string
  /** Set only when the cell is one number that can be ranked. Infinity means no limit at all. */
  value?: number
  short?: string
  /** Second line, such as a sale price. */
  note?: string
  source?: string
  tag?: Tag
} | null

export const rows = [
  { id: "price", label: "Price", prefer: "low" },
  { id: "code", label: "Discount code" },
  { id: "target", label: "Profit target", prefer: "low" },
  { id: "daily", label: "Daily loss limit", prefer: "high" },
  { id: "drawdown", label: "Max drawdown", prefer: "high" },
  { id: "split", label: "Profit split", prefer: "high" },
  { id: "frequency", label: "Payout frequency" },
  { id: "minPayout", label: "Minimum payout", prefer: "low" },
  { id: "maxPayout", label: "Maximum payout" },
  { id: "payoutFee", label: "Payout fee" },
  { id: "speed", label: "Processing time" },
  { id: "method", label: "Payout method" },
  { id: "fees", label: "Trading fees" },
  { id: "refund", label: "Refunds and resets" },
  { id: "leverage", label: "Leverage" },
  { id: "news", label: "News and weekends" },
  { id: "bots", label: "Bots and copy trading" },
  { id: "days", label: "Minimum days and inactivity" },
  { id: "breach", label: "Breach conditions" },
  { id: "capital", label: "Maximum allocation" },
  { id: "kyc", label: "KYC and countries" },
  { id: "status", label: "Availability" },
] as const

export type RowId = (typeof rows)[number]["id"]

export type Size = "5k" | "10k" | "25k" | "50k" | "100k" | "200k"
export const sizes: { id: Size; label: string }[] = (["5k", "10k", "25k", "50k", "100k", "200k"] as const).map((id) => ({
  id,
  label: `$${id.toUpperCase()}`,
}))

export type FirmRules = {
  id: string
  plan: string
  /**
   * What code NADXBT takes off. Left out when the firm has no NADXBT code.
   * verified: seen at checkout. first: first purchase only.
   */
  nad?: { off: number; verified?: true; first?: true }
  /** You cannot buy without an invite. */
  invite?: true
  /** The things most likely to surprise a buyer, in plain words. */
  warn: string[]
  price: Record<Size, Cell>
  cells: Record<Exclude<RowId, "price">, Cell>
}

const c = (text: string, source?: string, value?: number, extra?: { short?: string; note?: string; tag?: Tag }): Cell => ({
  text,
  source,
  value,
  ...extra,
})

const usd = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0 })}`

/** One price list in size order. A null entry is a size the firm does not sell. */
function prices(source: string, list: (number | [number, number, string?] | null)[], saleWith = ""): FirmRules["price"] {
  return Object.fromEntries(
    sizes.map((size, i) => {
      const entry = list[i]
      if (entry == null) return [size.id, c("Not offered", source)]
      const [full, sale, label = saleWith] = Array.isArray(entry) ? entry : [entry]
      return [size.id, c(usd(full), source, full, { note: sale === undefined ? undefined : `${usd(sale)} ${label}` })]
    }),
  ) as FirmRules["price"]
}

const goat = {
  plans: "https://www.goatfundedperpetuals.com/#plans",
  rules: "https://help.goatfundedperpetuals.com/trading-rules.html",
  payouts: "https://help.goatfundedperpetuals.com/payouts.html",
  start: "https://help.goatfundedperpetuals.com/get-started.html",
  terms: "https://www.goatfundedperpetuals.com/legal/terms-and-conditions",
  refund: "https://www.goatfundedperpetuals.com/legal/refund-policy",
  checkout: "https://app.goatfundedtrader.com/checkout?workspace=perpetuals&product_id=74&variant_id=892",
}
const vestDocs = "https://docs.vestmarkets.com/"
const vest = {
  site: "https://www.vestmarkets.com/",
  overview: `${vestDocs}vest-capital/overview.md`,
  claim: `${vestDocs}vest-capital/claiming-profit.md`,
  loss: `${vestDocs}vest-capital/loss-limits.md`,
  tiers: `${vestDocs}vest-capital/account-tiers.md`,
  leverage: `${vestDocs}trading/cross-margin-and-leverage.md`,
  funding: `${vestDocs}trading/funding-mechanism.md`,
  withdraw: `${vestDocs}platform/withdrawals.md`,
  refund: `${vestDocs}resources/terms-and-privacy-policies/refund-policy.md`,
  terms: "https://next.vestmarkets.com/prop-terms-of-service",
}
const hyper = {
  rules: "https://hypernova.xyz/docs/rulebook",
  payouts: "https://hypernova.xyz/docs/payouts.md",
  faq: "https://hypernova.xyz/docs/faq.md",
  fees: "https://hypernova.xyz/docs/trading-fees.md",
  terms: "https://hypernova.xyz/docs/terms-of-use",
  markets: "https://hypernova.xyz/markets",
}
const vanta = {
  pricing: "https://www.vantatrading.io/pricing",
  rules: "https://www.vantatrading.io/rules",
  faq: "https://www.vantatrading.io/faq",
  refund: "https://www.vantatrading.io/refund-statement",
  terms: "https://www.vantatrading.io/terms-of-service",
}
const bungee = {
  home: "https://www.bungee.exchange/funded-perps",
  rules: "https://www.bungee.exchange/funded-perps/rules",
  faq: "https://www.bungee.exchange/funded-perps/faq",
  assets: "https://www.bungee.exchange/funded-perps/assets",
}
const mfp = {
  pricing: "https://myfundedperpetuals.com/#pricing",
  faq: "https://myfundedperpetuals.com/faq",
  terms: "https://myfundedperpetuals.com/terms",
  refund: "https://myfundedperpetuals.com/refund-policy",
  markets: "https://myfundedperpetuals.com/markets",
  elite: "https://docs.myfundedperpetuals.com/guides/elite-accounts.md",
}
const propr = { home: "https://www.propr.xyz/", rules: "https://www.propr.xyz/rules" }
const breakoutHelp = "https://intercom.help/breakoutprop/en/articles/"
const breakout = {
  home: "https://www.breakoutprop.com/",
  rules: "https://www.breakoutprop.com/program-rules/",
  agreement: "https://www.breakoutprop.com/breakout-evaluation-agreement/",
  fees: `${breakoutHelp}11644082-what-are-the-trading-fees-in-the-breakout-evaluation`,
  refunds: `${breakoutHelp}11644116-does-breakout-offer-refunds`,
  leverage: `${breakoutHelp}11644138-what-is-the-available-leverage`,
  news: `${breakoutHelp}11644117-can-i-trade-during-news-events-on-a-breakout-evaluation`,
  banned: `${breakoutHelp}11644090-what-trading-practices-are-prohibited-during-the-breakout-evaluation`,
  allocation: `${breakoutHelp}11647204-what-is-the-maximum-allocation-available`,
  payouts: `${breakoutHelp}11647224-when-can-i-request-a-payout-from-my-funded-account`,
  method: `${breakoutHelp}11647229-what-payout-methods-are-available`,
  min: `${breakoutHelp}11647230-what-is-the-minimum-payout-amount`,
  kyc: `${breakoutHelp}11644111-what-are-the-kyc-requirements-for-a-breakout-evaluation`,
  countries: `${breakoutHelp}11644118-which-countries-are-ineligible-for-breakout-services`,
}
const iceDocs = "https://docs.iceberg.cash/"
const ice = {
  home: "https://www.iceberg.cash/",
  plans: `${iceDocs}account-plans`,
  step: `${iceDocs}one-step-unlimited`,
  loss: `${iceDocs}loss-limits`,
  markets: `${iceDocs}markets`,
  payouts: `${iceDocs}payout-requests`,
  referrals: `${iceDocs}referrals`,
}
const north = {
  home: "https://northbook.xyz/",
  rules: "https://northbook.xyz/rulebook/rules",
  how: "https://northbook.xyz/rulebook/how-it-works",
}
const o2Docs = "https://docs.o2.app/"
const o2 = {
  pricing: `${o2Docs}turbo/pricing.html`,
  rules: `${o2Docs}turbo/challenges/rules.html`,
  faq: `${o2Docs}turbo/challenges/faq.html`,
  profits: `${o2Docs}turbo/profits.html`,
  risk: `${o2Docs}turbo/risk.html`,
  fees: `${o2Docs}fee-structure.html`,
  money: `${o2Docs}deposits-withdrawals.html`,
  terms: "https://trade.o2.app/terms-of-use",
  affiliates: "https://o2.app/affiliates",
}

const untested = "Not verified: checkout requires an account"

export const firmRules: FirmRules[] = [
  {
    id: "goat",
    nad: { off: 22, verified: true },
    plan: "1 Step Classic",
    warn: [
      "No refunds",
      "VPN and VPS use is prohibited",
      "Profit within 5 minutes of high-impact news is capped at 1%",
      "Help centre prices differ from checkout prices",
    ],
    price: prices(
      goat.plans,
      [
        [64.44, 50.26, "with NADXBT"],
        [131.11, 104.89],
        [308.89, 247.11],
        [553.33, 442.66],
        [1097.78, 878.22],
        null,
      ],
      "on sale",
    ),
    cells: {
      code: c("NADXBT: 22% off ($5K: $64.44 to $50.26). Public code GFP20: 20%", goat.checkout, undefined, {
        tag: "tested",
      }),
      refund: c("No refunds. One reset at 2% under your price, within 14 days of failing", goat.refund),
      fees: c("Crypto 0.045% a side, plus 0.0015% an hour maintenance", goat.rules),
      payoutFee: c("3% per help centre, network fee only per terms", goat.payouts, undefined, { tag: "conflict" }),
      minPayout: c("$40", goat.payouts, 40),
      maxPayout: c("No cap per request", goat.payouts),
      frequency: c("Every 24h after funding, no weekend requests", goat.payouts),
      speed: c("Within 24h", goat.payouts),
      method: c("USDC or USDT, Rise, Skrill, bank in 8 African countries. Chain not stated", goat.payouts),
      target: c("10%", goat.rules, 10),
      split: c("80% (90% paid add-on)", goat.plans, 80),
      daily: c("3% of balance, resets 5 PM EST", goat.rules, 3),
      drawdown: c("6% static", goat.rules, 6),
      leverage: c("BTC, ETH 10x, SOL 5x with boost (8x, 8x, 3x without). Most others 2x", goat.rules),
      news: c("News allowed with a 1% profit cap near red news. Weekend rule not stated", goat.rules),
      bots: c("Only bots you own the code for, no HFT. Official pages differ on copy trading", goat.terms, undefined, { tag: "conflict" }),
      days: c("No minimum days or consistency rule. Inactive accounts can be closed", goat.terms),
      breach: c("Hedging even on one account, VPN, VPS or proxy, account sharing, funding arbitrage", goat.terms),
      capital: c("$100K per account, $500K in evaluations, $200K funded", goat.rules),
      kyc: c("ID check at first payout (terms say any time)", goat.start),
      status: c("Open", goat.plans),
    },
  },
  {
    id: "vest",
    nad: { off: 10, verified: true },
    plan: "1-Step, 10% target / 6% max loss / 80% split",
    warn: [
      "No daily limit, but 6% total loss ends the account",
      "Card refunds within 3 days if unused. No crypto refunds",
      "ID may be required before purchase",
      "Official pages differ on maximum size and profit split",
    ],
    price: prices(vest.site, [90, 180, 430, 850, 1790, null]),
    cells: {
      code: c("NADXBT: 10% off 1-Step ($1,790 to $1,611), 5% off Instant", vest.site, undefined, { tag: "tested" }),
      refund: c("Card refund within 3 days if no trade. Crypto non-refundable. Reset not stated", vest.refund),
      fees: c("Maker and taker not stated. Funding charged hourly", vest.funding),
      payoutFee: c("No fee beyond your split", vest.claim),
      minPayout: c("Claim minimum not stated, withdrawal minimum 1 USDC", vest.claim),
      maxPayout: c("No claim cap, withdrawals up to $50K per 24h", vest.withdraw),
      frequency: c("Any time", vest.claim),
      speed: c("Claim 24h, then withdrawal 24h", vest.claim),
      method: c("USDC on Base or Arbitrum", vest.withdraw),
      target: c("10% (5 to 20% selectable)", vest.site, 10),
      split: c("80% (70 to 95% selectable)", vest.overview, 80, { tag: "conflict" }),
      daily: c("No daily loss limit", vest.loss, Infinity, { short: "None" }),
      drawdown: c("6% static (7% or 8% selectable)", vest.loss, 6),
      leverage: c("BTC 25x, ETH 15x, SOL 10x, HYPE 5x", vest.leverage),
      news: c("Crypto trades 24/7. News rule not stated", vest.overview),
      bots: c("No API. Copy trading not stated", vest.overview),
      days: c("No time limit. Minimum days and inactivity not stated", vest.overview),
      breach: c("Self-matching, VPN to dodge limits, several identities, latency arbitrage", vest.terms),
      capital: c("$100K largest. 10 funded and 100 evaluation accounts", vest.tiers),
      kyc: c("ID may be required before buying. Bans Cuba, North Korea, Iran, Russia, Syria, Philippines", vest.terms),
      status: c("Open", vest.site),
    },
  },
  {
    id: "hypernova",
    plan: "Low risk",
    invite: true,
    warn: [
      "Private beta, invitation required",
      "Non-refundable fee, no reset",
      "Payouts are capped at $10,000 a day",
      "Official pages differ on leverage",
    ],
    price: prices(hyper.rules, [60, 110, 275, 500, 1000, 1950]),
    cells: {
      code: c("Sign-up requires a referral code. A wallet history discount is available", hyper.faq),
      refund: c("Non-refundable once activated. No resets", hyper.terms),
      fees: c("Crypto maker 0.015%, taker 0.045%, hourly funding", hyper.fees),
      payoutFee: c("None", hyper.payouts),
      minPayout: c("No minimum", hyper.payouts, 0),
      maxPayout: c("$10,000 a day (beta cap)", hyper.payouts),
      frequency: c("Any time with no open positions, one round trip between payouts", hyper.payouts),
      speed: c("About 5 seconds", hyper.payouts),
      method: c("USDC on Arbitrum", hyper.payouts),
      target: c("10%", hyper.rules, 10),
      split: c("80% (90% with +15% add-on)", hyper.faq, 80),
      daily: c("3% of prior day close, on equity, 00:00 UTC", hyper.rules, 3),
      drawdown: c("6% static", hyper.rules, 6),
      leverage: c("BTC, ETH, SOL 10x on markets page, 5x on home page", hyper.markets, undefined, { tag: "conflict" }),
      news: c("News and weekend holding allowed", hyper.rules),
      bots: c("Your own bots and API allowed. Copy trading banned", hyper.rules),
      days: c("No minimum days, consistency or inactivity rule", hyper.rules),
      breach: c("Hedging across accounts, shared IP or device, several identities, VPN to dodge limits", hyper.rules),
      capital: c("$200K per account, $300K combined", hyper.faq),
      kyc: c("ID check before funding. Banned list gives examples only (Iran, Russia, Syria and more)", hyper.terms),
      status: c("Private beta, invite only", hyper.faq),
    },
  },
  {
    id: "vanta",
    plan: "Classic, 100% split, 3% daily",
    warn: [
      "5% maximum drawdown, below the 6% most firms offer",
      "No refund after the account opens, no reset",
      "Account closes after 60 days without a trade",
      "Payout fee, minimum and speed are not stated",
    ],
    price: prices(
      vanta.pricing,
      [
        [67, 50],
        [127, 95],
        [303, 227],
        [577, 432],
        [1099, 824],
        null,
      ],
      "with VANTA25",
    ),
    cells: {
      code: c("Public codes: VANTA25 25% off, VANTA35 35% off Classic paid in crypto. NADXBT not verified", vanta.pricing),
      refund: c("No refund once the account opens. No reset", vanta.refund),
      fees: c("Crypto 0.03% per trade, funding follows Hyperliquid", vanta.rules),
      payoutFee: null,
      minPayout: null,
      maxPayout: c("No limit stated", vanta.rules),
      frequency: c("Weekly, from the day you pass", vanta.rules),
      speed: null,
      method: c("USDC or alpha rewards, chain not stated", vanta.rules),
      target: c("10%", vanta.rules, 10),
      split: c("100% on this price. A 60% version costs about half. Scales up to $1M", vanta.pricing, 100),
      daily: c("3% or 5% (chosen), on equity, UTC day", vanta.rules, 3, { short: "3 or 5%" }),
      drawdown: c("5% static", vanta.rules, 5),
      leverage: c("BTC, ETH 7x. SOL, DOGE, XRP 4x. Others 1.5x", vanta.rules),
      news: c("News and weekend holding allowed", vanta.rules),
      bots: c("Your own bots allowed. Third-party copy trading banned", vanta.rules),
      days: c("No minimum days. Closes after 60 days idle", vanta.rules),
      breach: c("Opposing own accounts, VPN around country blocks, more than one profile", vanta.terms),
      capital: c("$100K evaluation, unlimited Classic accounts. Scales up to $1M", vanta.rules),
      kyc: c("No ID to start, ID check at scaled account. Blocks sanctioned countries", vanta.terms),
      status: c("Open", vanta.pricing),
    },
  },
  {
    id: "bungee",
    nad: { off: 15 },
    plan: "1-Step Classic",
    warn: [
      "Bots, HFT and copy trading are banned",
      "$150 minimum payout",
      "Payouts are sent to a Bungee wallet first",
      "Simulated accounts, purchased in USDC on Base",
    ],
    price: prices(bungee.home, [null, 90, 240, 450, 900, null]),
    cells: {
      code: c("A referral code gives a discount. NADXBT not verified", bungee.faq),
      refund: c("No reset. Refund not stated", bungee.rules),
      fees: c("0.015% maker and taker, hourly funding (charged only)", bungee.rules),
      payoutFee: null,
      minPayout: c("$150 after split", bungee.faq, 150),
      maxPayout: c("No cap, one claim per 24h", bungee.faq),
      frequency: c("Once per 24h", bungee.faq),
      speed: c("Target 1 business day", bungee.faq),
      method: c("Bungee Wallet, then USDC on Base or BNB Chain", bungee.faq),
      target: c("10%", bungee.rules, 10),
      split: c("80%", bungee.rules, 80),
      daily: c("3% of settled balance, on equity, 00:00 UTC", bungee.rules, 3),
      drawdown: c("6% static", bungee.rules, 6),
      leverage: c("BTC 10x, ETH 5x, SOL 3x, others 2 to 3x (home page says up to 5x)", bungee.assets, undefined, {
        tag: "conflict",
      }),
      news: c("News and weekend trading allowed", bungee.rules),
      bots: c("Bots, API and HFT banned. Copy trading needs approval", bungee.rules),
      days: c("No minimum days or consistency rule", bungee.rules),
      breach: c("Hedging across accounts, latency tricks, sharing, several identities", bungee.rules),
      capital: c("$300K in purchases, $110K funded", bungee.faq),
      kyc: c("ID check after passing. 34 countries blocked", bungee.faq),
      status: c("Open. $5K and $200K coming soon", bungee.home),
    },
  },
  {
    id: "myfundedperps",
    nad: { off: 25 },
    plan: "Elite, 3% daily, 80% split",
    warn: [
      "$100,000 lifetime payout cap",
      "Closes after 30 days without a trade (7 days when funded)",
      "Largest account is $50K",
    ],
    price: prices(
      mfp.pricing,
      [
        [54, 40],
        [105, 78],
        [274, 205],
        [545, 408],
        null,
        null,
      ],
      "with ELITE",
    ),
    cells: {
      code: c("Public code ELITE: 25% off the first two buys, then 20%. NADXBT not verified", mfp.pricing),
      refund: c("Within 48h if unused, minus $25. Crypto never. Reset price not stated", mfp.refund),
      fees: c("0.03% per fill on crypto, plus hourly swap (rates not stated)", mfp.faq),
      payoutFee: null,
      minPayout: c("$50 before split (home page says $100)", mfp.faq, 50, { tag: "conflict" }),
      maxPayout: c("$100,000 lifetime", mfp.faq),
      frequency: c("On demand, one request at a time", mfp.faq),
      speed: null,
      method: c("Rise account, or store credit with 5% extra", mfp.faq),
      target: c("10%", mfp.elite, 10),
      split: c("80% (90% at checkout, home page says up to 95%)", mfp.elite, 80),
      daily: c("3% of starting balance from start of day equity, midnight New York", mfp.elite, 3),
      drawdown: c("5% static", mfp.elite, 5),
      leverage: c("Docs say BTC 20x, markets page says 10x (ETH 8x, SOL 5x)", mfp.markets, undefined, { tag: "conflict" }),
      news: c("Free in evaluation, restricted once funded", mfp.faq),
      bots: c("Only approved API partners. Abusive bots and copying other traders banned", mfp.faq),
      days: c("No minimum days. 30 days idle fails evaluation, 7 days fails funded", mfp.faq),
      breach: c("Hedging across accounts, VPN, shared devices", mfp.terms),
      capital: c("$100K in Elite evaluations, $300K total", mfp.faq),
      kyc: c("Sumsub ID check before funding or payout", mfp.faq),
      status: c("Open", mfp.pricing),
    },
  },
  {
    id: "propr",
    plan: "Classic 1-Step",
    warn: [
      "Non-refundable once activated, no reset",
      "Official pages differ on minimum payout ($20 or $50)",
    ],
    price: prices(propr.rules, [60, 110, 275, 495, 999, 1998]),
    cells: {
      code: c("Public code MAX4 works on the Max plan only. NADXBT not verified", propr.home),
      refund: c("Non-refundable once activated. No resets", propr.rules),
      fees: c("Hyperliquid fees at cost plus funding, percent not stated", propr.rules),
      payoutFee: c("No withdrawal fee", propr.rules),
      minPayout: c("$20 (changelog says $50)", propr.rules, 20, { tag: "conflict" }),
      maxPayout: c("No cap, sweeps everything", propr.rules),
      frequency: c("On demand", propr.rules),
      speed: c("Within 24h. Home page median 9h 46m", propr.home),
      method: c("USDC, chain not stated", propr.rules),
      target: c("10%", propr.rules, 10),
      split: c("80%", propr.rules, 80),
      daily: c("3% of start of day balance, on equity, 00:00 UTC", propr.rules, 3),
      drawdown: c("6% static", propr.rules, 6),
      leverage: c("BTC, ETH, SOL 10x. Others 2x", propr.rules),
      news: c("No news limit, weekends allowed", propr.rules),
      bots: c("Bots and copy trading allowed", propr.rules),
      days: c("No minimum days or consistency rule. Inactivity not stated", propr.rules),
      breach: c("Hedging, coordinated trading, sharing, same household or IP, VPN from a banned country", propr.rules),
      capital: c("$200K in challenges, $300K funded", propr.rules),
      kyc: c("ID and selfie before funding", propr.rules),
      status: c("Open", propr.home),
    },
  },
  {
    id: "breakout",
    plan: "1-Step Classic",
    warn: [
      "Pricing page was unavailable at the last review",
      "Official pages differ on fees, leverage and daily loss",
      "Paid only in USDC on Ethereum",
      "Suspended after 90 days without a trade",
    ],
    price: {
      "5k": c("Unavailable", breakout.home),
      "10k": c("Unavailable", breakout.home),
      "25k": c("Unavailable", breakout.home),
      "50k": c("Unavailable", breakout.home),
      "100k": c("$800", breakout.home, 800, { note: "read 8 Dec" }),
      "200k": c("Not offered", breakout.home),
    },
    cells: {
      code: c(untested, breakout.home),
      refund: c("Non-refundable. No reset", breakout.refunds),
      fees: c("0.04% per order and 0.033% a day swap (agreement says 0.035% and 0.09%)", breakout.fees, undefined, {
        tag: "conflict",
      }),
      payoutFee: null,
      minPayout: c("$50 after split", breakout.min, 50),
      maxPayout: null,
      frequency: c("Any time with no open positions", breakout.payouts),
      speed: c("Approval 12 to 24h", breakout.payouts),
      method: c("USDC on Ethereum (ERC-20) only", breakout.method),
      target: c("10%", breakout.rules, 10),
      split: c("80% (90% add-on). Pages also say up to 95%", breakout.rules, 80, { tag: "conflict" }),
      daily: c("3% of balance, open trades excluded, 00:30 UTC (rules page says 4%)", breakout.rules, 3, { tag: "conflict" }),
      drawdown: c("6% static", breakout.rules, 6),
      leverage: c("Help says BTC 10x, ETH 5x, SOL 2x. Rules say BTC, ETH 5x", breakout.leverage, undefined, { tag: "conflict" }),
      news: c("News and weekend holding allowed", breakout.news),
      bots: c("Copy and signals banned. Bots not stated", breakout.banned),
      days: c("No minimum days or time limit. Suspended after 90 days idle", breakout.banned),
      breach: c("Hedging across accounts, shared household or IP, sharing, latency tricks, changing style once funded", breakout.banned),
      capital: c("$100K Classic account, $200K funded", breakout.allocation),
      kyc: c("ID check after passing", breakout.kyc),
      status: c("Open", breakout.home),
    },
  },
  {
    id: "iceberg",
    nad: { off: 5 },
    plan: "1-Step Unlimited",
    warn: [
      "Non-refundable fee",
      "Hedging across prop firms is prohibited",
      "Payout timing depends on pool liquidity",
      "No country list published",
    ],
    price: prices(ice.plans, [47, 92, 237, 427, 857, null]),
    cells: {
      code: c("5% off first buy with a referral. NADXBT not verified", ice.referrals),
      refund: c("Non-refundable. Reset not stated", ice.step),
      fees: c("Maker 0.015%, taker 0.045%, hourly funding", ice.markets),
      payoutFee: c("No separate fee", ice.payouts),
      minPayout: c("$25 before split", ice.payouts, 25),
      maxPayout: c("No maximum", ice.payouts),
      frequency: c("On demand", ice.payouts),
      speed: c("Depends on pool funds", ice.payouts),
      method: c("USDC on Arbitrum, or account credit", ice.payouts),
      target: c("10% net, open trades included", ice.step, 10),
      split: c("80%", ice.step, 80),
      daily: c("3% of UTC opening balance, on equity", ice.loss, 3),
      drawdown: c("6% static", ice.loss, 6),
      leverage: c("BTC, ETH, SOL 10x. Others 2x", ice.markets),
      news: c("News and weekend holding allowed", ice.loss),
      bots: c("Copying between users banned. Bots not stated", ice.loss),
      days: c("No minimum days or consistency rule", ice.loss),
      breach: c("Hedging (also across firms), latency, wash trading, sharing, same IP, changing strategy once funded", ice.loss),
      capital: c("$200K funded combined", ice.plans),
      kyc: c("No ID check required. Countries not stated", ice.home),
      status: c("Open", ice.plans),
    },
  },
  {
    id: "northbook",
    nad: { off: 10, first: true },
    plan: "1-Step Classic",
    invite: true,
    warn: [
      "Invite-only beta",
      "Non-refundable fee unless a paid rebate add-on is bought",
      "Leverage per coin is not published",
      "Largest account is $100K",
    ],
    price: prices(
      north.home,
      [
        [60, 54],
        [105, 94.5],
        [265, 238.5],
        [495, 445.5],
        [990, 891],
        null,
      ],
      "with BETA10",
    ),
    cells: {
      code: c("Public code BETA10 is 10% off. NADXBT not verified", north.home),
      refund: c("Non-refundable. Optional add-on returns the fee with your first payout. No reset", north.rules),
      fees: c("Maker 0.008%, taker 0.035%, plus funding", north.rules),
      payoutFee: c("No withdrawal fee", north.rules),
      minPayout: c("$10", north.rules, 10),
      maxPayout: c("Full profit sweep, no partials", north.rules),
      frequency: c("On demand", north.rules),
      speed: c("Settles on-chain right away", north.how),
      method: c("USDC, chain not stated", north.rules),
      target: c("10%", north.rules, 10),
      split: c("80% (90% add-on)", north.rules, 80),
      daily: c("3% of start of day balance, on equity, 00:00 UTC", north.rules, 3),
      drawdown: c("6% static", north.rules, 6),
      leverage: c("Not stated per coin, never above Hyperliquid", north.rules),
      news: c("News and weekend holding allowed", north.rules),
      bots: c("Bots not named, HFT banned. Copy trading allowed", north.rules),
      days: c("No minimum days, time limit or consistency rule", north.rules),
      breach: c("Cross-account hedging, group trading, sharing, account cycling, wash trading", north.rules),
      capital: c("$100K per account, $200K combined", north.rules),
      kyc: c("ID check before payout. Blocks sanctioned countries only", north.rules),
      status: c("Beta, invite only", north.home),
    },
  },
  {
    id: "o2",
    nad: { off: 15, first: true },
    plan: "Turbo Challenge (sizes $2.5K, $5K, $10K, $20K)",
    warn: [
      "Shorting limited to BTC, ETH and gold. SOL not listed",
      "Funded accounts need 9% profit and 5x volume every 30 days or may close",
      "Funded max loss is 4%, not 6%",
      "Largest account is $20K",
    ],
    price: prices(o2.pricing, [30, 60, null, null, null, null]),
    cells: {
      code: c("Invited traders get 10% off the first account. NADXBT not verified", o2.affiliates),
      refund: c("Fees not refundable. No reset", o2.terms),
      fees: c("Maker 0.01%, taker 0.025%, no funding", o2.fees),
      payoutFee: null,
      minPayout: c("No minimum", o2.profits, 0),
      maxPayout: null,
      frequency: c("Any time with all positions closed", o2.profits),
      speed: c("Not stated (no manual review)", o2.profits),
      method: c("USDC, can be bridged to Base or Ethereum", o2.money),
      target: c("9%", o2.rules, 9),
      split: c("100%", o2.profits, 100),
      daily: c("3% of account size, 00:00 UTC", o2.risk, 3),
      drawdown: c("6% static in challenge, 4% once funded", o2.risk, 6),
      leverage: c("Up to 3x in challenge, 1x funded", o2.rules),
      news: null,
      bots: c("Bots through the public API", o2.faq),
      days: c("No minimum days. Funded accounts have monthly targets", o2.rules),
      breach: c("Wash trading, VPN", o2.terms),
      capital: c("$20K. One Turbo and one challenge per wallet", o2.pricing),
      kyc: c("Phone check and self-declaration. Banned list mentioned but not published", o2.terms),
      status: c("Open, beta", o2.pricing),
    },
  },
]

/** The price cell after code NADXBT, or the list cell when there is no code or no price. */
export function priceCell(firm: FirmRules, size: Size, withCode: boolean): Cell {
  const cell = firm.price[size]
  if (!withCode || !firm.nad || cell?.value === undefined) return cell
  const { off, verified, first } = firm.nad
  const value = Math.round(cell.value * (100 - off)) / 100
  const note = `${cell.text} list, ${off}% off${first ? " first purchase" : ""}${verified ? "" : " (not verified at checkout)"}`
  return { ...cell, text: usd(value), value, note, tag: verified ? "tested" : undefined }
}

/** The best ranked value among the picked cells, or null when there is nothing to rank. */
export function best(values: (number | undefined | null)[], prefer: "low" | "high") {
  const known = values.filter((v): v is number => typeof v === "number")
  if (known.length < 2 || new Set(known).size < 2) return null
  return prefer === "low" ? Math.min(...known) : Math.max(...known)
}

export type View = { firms: string[]; size: Size; all: boolean; code: boolean }

export const defaultView: View = { firms: ["goat", "vest", "hypernova"], size: "10k", all: false, code: false }

/** Rows shown before "All details" is switched on. */
export const keyRows: RowId[] = ["price", "code", "target", "daily", "drawdown", "split", "frequency"]

const known = <T extends string>(list: string | null, allowed: readonly T[]) => [
  ...new Set((list?.split(",") ?? []).filter((x): x is T => (allowed as readonly string[]).includes(x))),
]

/** Reads a shared link. Anything unknown falls back to the default. */
export function parseView(search: string): View {
  const q = new URLSearchParams(search)
  const picked = known(q.get("firms"), firmRules.map((f) => f.id))
  return {
    firms: picked.length ? picked : defaultView.firms,
    size: sizes.find((size) => size.id === q.get("size"))?.id ?? defaultView.size,
    all: q.get("all") === "1",
    code: q.get("code") === "1",
  }
}

export function viewQuery(view: View) {
  const q = new URLSearchParams({ firms: view.firms.join(","), size: view.size })
  if (view.all) q.set("all", "1")
  if (view.code) q.set("code", "1")
  return `?${q}`
}
