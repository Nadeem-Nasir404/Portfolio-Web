/**
 * 1-step plan of each firm, item by item. Official sources only unless a cell says otherwise.
 * Sources: Nad's verification sheet of 8 December 2026 (seven firms) and reads of the
 * official sites on 14 December 2026 (Vanta, MyFundedPerps, Iceberg and $10K prices).
 * `null` means the firm does not state it anywhere we could read. Never fill it from memory.
 * o2 is left out: nothing on its site could be read.
 */
export const checkedOn = "14 December 2026"

/** nad: from Nad's own X post, not confirmed by the firm. math: we calculated it. */
export type Tag = "nad" | "math"

export type Cell = {
  text: string
  /** Set only when the cell is one number that can be ranked. */
  value?: number
  short?: string
  source?: string
  tag?: Tag
} | null

export const groups = [
  { id: "price", label: "Price" },
  { id: "payouts", label: "Payouts" },
  { id: "rules", label: "Trading rules" },
  { id: "access", label: "Limits and access" },
] as const

export type GroupId = (typeof groups)[number]["id"]

export const rows = [
  { id: "price", group: "price", label: "List price", hint: "What you pay once", prefer: "low" },
  { id: "code", group: "price", label: "With my code", hint: "Discount you get" },
  { id: "refund", group: "price", label: "Refund and reset", hint: "Money back or retry" },
  { id: "fees", group: "price", label: "Trading fees" },
  { id: "payoutFee", group: "payouts", label: "Payout fee" },
  { id: "minPayout", group: "payouts", label: "Minimum payout", prefer: "low" },
  { id: "maxPayout", group: "payouts", label: "Maximum payout" },
  { id: "frequency", group: "payouts", label: "How often", hint: "When you can withdraw" },
  { id: "speed", group: "payouts", label: "Processing time" },
  { id: "method", group: "payouts", label: "Method and chain" },
  { id: "target", group: "rules", label: "Profit target", hint: "Profit needed to pass", prefer: "low" },
  { id: "split", group: "rules", label: "Profit split and scaling", hint: "Your share of profit" },
  { id: "daily", group: "rules", label: "Daily loss limit", hint: "Most you can lose in a day", prefer: "high" },
  { id: "drawdown", group: "rules", label: "Max drawdown", hint: "Most you can lose in total", prefer: "high" },
  { id: "leverage", group: "rules", label: "Max leverage" },
  { id: "news", group: "rules", label: "News and weekend" },
  { id: "bots", group: "rules", label: "Bots and copy trading" },
  { id: "days", group: "rules", label: "Min days and consistency" },
  { id: "breach", group: "rules", label: "Rules that can breach you" },
  { id: "capital", group: "access", label: "Max account and capital" },
  { id: "kyc", group: "access", label: "KYC and countries" },
  { id: "pakistan", group: "access", label: "Pakistan", hint: "Can you join from Pakistan" },
  { id: "status", group: "access", label: "Open now?" },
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
  /** A size missing here has no price we could read. */
  price: Partial<Record<Size, Cell>>
  cells: Record<Exclude<RowId, "price">, Cell>
}

/** Short form for the overview table. */
const s = (short: string, cell: Cell): Cell => cell && { ...cell, short }

const c = (text: string, source?: string, value?: number, tag?: Tag): Cell => ({ text, source, value, tag })

const breakout = {
  price: "https://www.breakoutprop.com/pricing/",
  help: "https://intercom.help/breakoutprop/en/articles/",
  rules: "https://www.breakoutprop.com/okf/program-rules.md",
  x: "https://x.com/breakoutprop/status/2126775638644166841",
}
const bungee = {
  products: "https://dtf.socket.tech/v1/products",
  markets: "https://dtf.socket.tech/v1/markets",
  book: "https://app.bungee.exchange/funded-perps",
  x: "https://x.com/BungeeExchange/status/2117912522359541768",
}
const propr = {
  rules: "https://www.propr.xyz/rules",
  payouts: "https://www.propr.xyz/faq/payouts",
  facts: "https://www.propr.xyz/facts",
  post: "https://x.com/NadTrades_/status/2113783329757823267",
}
const goatHelp = "https://help.goatfundedperpetuals.com/en/articles/"
const goatList = "https://gft.tradetechsolutions.app/checkout/list/products/?workspace=perpetuals"
const north = {
  site: "https://northbook.xyz/",
  rules: "https://northbook.xyz/rulebook/rules",
  x: "https://x.com/northbookprop/status/2125197749595557945",
}
const hyper = {
  rules: "https://hypernova.xyz/docs/rulebook",
  payouts: "https://hypernova.xyz/docs/payouts",
  faq: "https://hypernova.xyz/docs/faq",
  fees: "https://hypernova.xyz/docs/trading-fees",
  terms: "https://hypernova.xyz/docs/terms-of-use",
}
const vestDocs = "https://docs.vestmarkets.com/"
const vest = {
  catalog: "https://api-gateway.hz.vestmarkets.com/v3/payments/catalog",
  claim: `${vestDocs}vest-capital/claiming-profit`,
  loss: `${vestDocs}vest-capital/loss-limits`,
  news: `${vestDocs}trading/temporary-leverage-limits-tll`,
  terms: "https://next.vestmarkets.com/prop-terms-of-service",
}
const vanta = {
  rules: "https://www.vantatrading.io/rules",
  faq: "https://www.vantatrading.io/faq",
  home: "https://vantatrading.io/",
  tos: "https://www.vantatrading.io/terms-of-service",
}
const mfp = { home: "https://myfundedperpetuals.com/", faq: "https://myfundedperpetuals.com/faq" }
const ice = {
  home: "https://iceberg.cash/",
  plans: "https://docs.iceberg.cash/account-plans",
  loss: "https://docs.iceberg.cash/loss-limits",
  markets: "https://docs.iceberg.cash/markets",
  payouts: "https://docs.iceberg.cash/payout-requests",
  step: "https://docs.iceberg.cash/one-step-unlimited",
}

export const firmRules: FirmRules[] = [
  {
    id: "hypernova",
    plan: "Low risk",
    price: {
      "5k": c("$60", hyper.rules, 60),
      "10k": c("$110", hyper.rules, 110),
      "25k": c("$275", hyper.rules, 275),
      "50k": c("$500", hyper.rules, 500),
      "100k": c("$1,000", hyper.rules, 1000),
      "200k": c("$1,950", hyper.rules, 1950),
    },
    cells: {
      code: c("No public discount code. A wallet history discount exists, percent not stated", "https://x.com/HypernovaX/status/2120928045095886988"),
      refund: c("No resets, you buy again. Refund not stated", hyper.faq),
      fees: c("Crypto maker 0.015%, taker 0.045%", hyper.fees),
      payoutFee: c("None, Hypernova pays gas", hyper.payouts),
      minPayout: c("No minimum", hyper.payouts, 0),
      maxPayout: c("$10,000 a day (beta cap)", hyper.payouts),
      frequency: c("Any time, one round trip trade between payouts", hyper.payouts),
      speed: c("Average 6.4s click to wallet (November, 1,621 payouts)", "https://x.com/HypernovaX/status/2127839224544043131"),
      method: c("USDC on Arbitrum", hyper.payouts),
      target: c("10%", hyper.rules, 10),
      split: c("80% (90% with +15% add-on). Scaling not stated", hyper.faq),
      daily: c("3% of prior day closing balance, on equity, 00:00 UTC", hyper.rules, 3),
      drawdown: c("6% static", hyper.rules, 6),
      leverage: c("BTC, ETH, SOL 10x. Alts not stated", hyper.faq),
      news: c("News and weekend holding allowed", hyper.rules),
      bots: c("Bots allowed. Copy and signals banned", hyper.rules),
      days: c("None stated", hyper.rules),
      breach: c("Cross-account hedging, strategy switching, VPN from a banned country", hyper.rules),
      capital: c("$300K combined, $200K per account", hyper.faq),
      kyc: c("KYC before funded agreement and payouts. OFAC list countries blocked", hyper.terms),
      pakistan: c("Not on the banned list", hyper.terms),
      status: c("Private beta, code needed", hyper.faq),
    },
  },
  {
    id: "propr",
    plan: "Classic 1-Step",
    price: {
      "5k": c("$60", propr.rules, 60),
      "10k": c("$110", propr.rules, 110),
      "25k": c("$275", propr.rules, 275),
      "50k": c("$495", propr.rules, 495),
      "100k": c("$999", propr.rules, 999),
      "200k": c("$1,998", propr.rules, 1998),
    },
    cells: {
      code: c("15% off through my link", propr.post, undefined, "nad"),
      refund: c("Non-refundable once activated. No resets", propr.rules),
      fees: c("Hyperliquid maker and taker at cost, exact percent not stated", propr.rules),
      payoutFee: c("No withdrawal fee", propr.payouts),
      minPayout: c("$20", propr.payouts, 20),
      maxPayout: c("No cap, full sweep", propr.payouts),
      frequency: c("On demand", propr.payouts),
      speed: c("Within 24h. Median 7h 4m (last 7 days, 593 payouts)", propr.facts),
      method: c("USDC onchain, chain not stated", propr.payouts),
      target: c("10%", propr.rules, 10),
      split: c("80%. No scaling", propr.rules),
      daily: c("3% of start of day balance, on equity, 00:00 UTC", propr.rules, 3),
      drawdown: c("6% static", propr.rules, 6),
      leverage: c("BTC, ETH, SOL 10x. Other crypto 2x", propr.rules),
      news: c("No news or weekend limits", propr.rules),
      bots: c("Bots and copy trading allowed", propr.rules),
      days: c("None", propr.rules),
      breach: c("Hedging across accounts or correlated, shared device or IP, account cycling, VPN from a banned country", propr.rules),
      capital: c("$200K in challenges, $300K funded", propr.rules),
      kyc: c("KYC before the funded account", propr.rules),
      pakistan: c("RESTRICTED", propr.rules),
      status: c("Open", propr.rules),
    },
  },
  {
    id: "myfundedperps",
    plan: "Elite ($10K). No Elite at $100K",
    price: {
      "5k": c("$54", mfp.home, 54),
      "10k": c("$105", mfp.home, 105),
      "25k": c("$274", mfp.home, 274),
      "50k": c("$545", mfp.home, 545),
      "100k": c("Not sold", mfp.home),
      "200k": c("Not sold", mfp.home),
    },
    cells: {
      code: c("Firm's public code is ELITE: 25% off the first two buys, then 20%", mfp.home),
      refund: c("48h refund if no trades, minus $25. Crypto is non-refundable", mfp.faq),
      fees: c("0.03% crypto, maker and taker (0.01% with add-on)", mfp.faq),
      payoutFee: null,
      minPayout: c("$50 before split", mfp.faq, 50),
      maxPayout: c("$100,000 lifetime across accounts, per request not stated", mfp.faq),
      frequency: c("Any time, one request at a time", mfp.faq),
      speed: null,
      method: c("Cash to a Rise account, or store credit", mfp.faq),
      target: c("10% (Select is 9%)", mfp.faq, 10),
      split: c("80% (90% at checkout). Scaling not stated", mfp.faq),
      daily: c("Optional 3% of starting balance, resets midnight New York", mfp.faq, 3),
      drawdown: c("5% static (Select 3%)", mfp.faq, 5),
      leverage: c("BTC 20x, total exposure capped at 40x", mfp.faq),
      news: c("Free in evaluation. Funded news fills get flagged. 24/7 markets can be held over weekends", mfp.faq),
      bots: c("Bots via the official API. Copying other people banned", mfp.faq),
      days: c("None. Fails after 30 days with no trade in evaluation", mfp.faq),
      breach: c("Cross-account hedging, account or device sharing, VPN to hide location, HFT, account cycling", mfp.faq),
      capital: c("$100K evaluations per plan, $300K funded total", mfp.faq),
      kyc: c("Sumsub ID check after passing", mfp.faq),
      pakistan: c("RESTRICTED: cannot register, buy, trade or get paid", mfp.faq),
      status: c("Open (Elite and Select)", mfp.faq),
    },
  },
  {
    id: "vanta",
    plan: "Classic, 100% split, 3% daily",
    price: {
      "10k": c("$127", vanta.rules, 127),
      "100k": c("$1,099", vanta.rules, 1099),
    },
    cells: {
      code: c("Public codes on the site: VANTA25 25% off, VANTA35 35% off with crypto", vanta.home),
      refund: c("Refund only before the account opens. You can start a new one any time", vanta.tos),
      fees: c("Crypto 0.03% per trade, spreads from Hyperliquid", vanta.rules),
      payoutFee: null,
      minPayout: c("No minimum", vanta.rules, 0),
      maxPayout: c("No cap stated", vanta.rules),
      frequency: c("Weekly", vanta.rules),
      speed: null,
      method: c("USDC or Vanta Network alpha rewards, chain not stated", vanta.rules),
      target: c("10%", vanta.rules, 10),
      split: c("60 to 100%, chosen at purchase. Scales to a bigger account after passing", vanta.rules),
      daily: s("3 or 5%", c("3% or 5% on equity, UTC day", vanta.rules)),
      drawdown: c("5% static", vanta.rules, 5),
      leverage: c("BTC, ETH 7x. SOL, XRP, DOGE 4x. Others 1.5x", vanta.rules),
      news: c("News and weekend holding allowed", vanta.rules),
      bots: c("Own bots allowed. Signals and copy trading banned", vanta.rules),
      days: c("None. One trade needed every 60 days", vanta.rules),
      breach: c("VPN to get around country blocks, duplicate profiles, mirrored or opposing own accounts", vanta.tos),
      capital: c("$100K per account, no limit on active Classic accounts", vanta.rules),
      kyc: c("No ID to start, ID check at scaled account. Blocks sanctioned countries", vanta.tos),
      pakistan: null,
      status: c("Open", vanta.home),
    },
  },
  {
    id: "bungee",
    plan: "1-Step Classic",
    price: {
      "10k": c("$90", bungee.products, 90),
      "25k": c("$240", bungee.products, 240),
      "50k": c("$450", bungee.products, 450),
      "100k": c("$900", bungee.products, 900),
      "5k": c("Not sold", bungee.products),
      "200k": c("Not sold", bungee.products),
    },
    cells: {
      code: c("10% off with NADXBT", bungee.products),
      refund: c("No resets. Refund not stated", bungee.book),
      fees: c("0.015% maker and taker, funding paid hourly", bungee.markets),
      payoutFee: c("No fee stated", bungee.book),
      minPayout: c("$150 after split", bungee.book, 150),
      maxPayout: c("No dollar cap, one claim per 24h", bungee.book),
      frequency: c("Once per 24h", bungee.book),
      speed: c("Target 1 business day, not guaranteed", bungee.book),
      method: c("USDC on Base or BNB Chain", bungee.book),
      target: c("10%", bungee.products, 10),
      split: c("80%. Scaling not stated", bungee.products),
      daily: c("3% of settled balance at 00:00 UTC, on equity", bungee.book, 3),
      drawdown: c("6% static", bungee.book, 6),
      leverage: c("BTC 10x, ETH 5x, SOL, XRP 3x, most others 2x", bungee.markets),
      news: c("News not stated (trading around news can count as scalping). Weekend not stated", bungee.book),
      bots: c("Bots, HFT, scalping and copy trading banned", bungee.book),
      days: c("No minimum days", bungee.products),
      breach: c("Opposite positions across accounts, scalping, HFT, bots", bungee.book),
      capital: c("$300K evaluations, $110K funded", bungee.book),
      kyc: c("KYC after passing. Country list not stated", bungee.book),
      pakistan: null,
      status: c("Open", bungee.x),
    },
  },
  {
    id: "goat",
    plan: "1 Step Classic",
    price: {
      "5k": c("$64.44 (help page: $58)", goatList, 64.44),
      "10k": c("$131.11 (help page: $118)", goatList, 131.11),
      "25k": c("$308.89 (help page: $278)", goatList, 308.89),
      "50k": c("$553.33 (help page: $498)", goatList, 553.33),
      "100k": c("$1,097.78 (help page: $988)", goatList, 1097.78),
      "200k": c("Not sold", goatList),
    },
    cells: {
      code: c("22% off (NADXBT works at checkout, percent not shown)", "https://x.com/GoatFundedPerps/status/2128944168873734524", undefined, "nad"),
      refund: c("No refund. One reset at 2% under what you paid, within 14 days", `${goatHelp}18451900-can-i-get-a-refund-or-reset-my-account`),
      fees: c("Taker 0.045% a side, maker not stated, 0.0015% an hour maintenance", `${goatHelp}18450646-trading-and-maintenance-fees`),
      payoutFee: c("3%", `${goatHelp}18450655-how-payouts-work`),
      minPayout: c("$40", `${goatHelp}18450655-how-payouts-work`, 40),
      maxPayout: c("No cap", `${goatHelp}18450655-how-payouts-work`),
      frequency: c("Every 24h after funding, no weekend requests", `${goatHelp}18450655-how-payouts-work`),
      speed: c("Paid within 24h", `${goatHelp}18450655-how-payouts-work`),
      method: c("Rise, crypto, Skrill, bank in some African countries", `${goatHelp}18450655-how-payouts-work`),
      target: c("10% on closed balance", `${goatHelp}18450640-classic-challenge-rules`, 10),
      split: c("80% (90% for 20% more)", `${goatHelp}18450640-classic-challenge-rules`),
      daily: c("3% of balance at 5 PM EST (3 AM PKT)", `${goatHelp}18450640-classic-challenge-rules`, 3),
      drawdown: c("6% static", `${goatHelp}18450640-classic-challenge-rules`, 6),
      leverage: c("Boosted: BTC, ETH 10x, other crypto 2x", `${goatHelp}18450645-leverage-and-maximum-position-size`),
      news: c("1% profit cap per news release. Weekend not stated", `${goatHelp}18450647-is-news-trading-allowed`),
      bots: c("Copy trading allowed, bots only with your own source code", `${goatHelp}18450649-copy-trading-eas-and-automation`),
      days: c("None", `${goatHelp}18470077-is-there-a-consistency-rule-minimum-trading-days-or-an-equity-based-daily-drawdown`),
      breach: c("Any VPN or VPS, hedging even inside one account", `${goatHelp}18453153-vpns-vpss-and-ip-address-changes`),
      capital: c("$500K evaluations, $200K funded", `${goatHelp}18450652-maximum-allocation`),
      kyc: c("KYC at first payout", `${goatHelp}18451901-identity-verification-kyc`),
      pakistan: c("Allowed, funded capped at $100K", `${goatHelp}18450652-maximum-allocation`),
      status: c("Open", goatList),
    },
  },
  {
    id: "breakout",
    plan: "1-Step Classic",
    price: {
      "100k": c("$800", breakout.price, 800),
    },
    cells: {
      code: c("5% referral discount", breakout.x),
      refund: c("No refunds. Reset fee not stated", `${breakout.help}11644116-does-breakout-offer-refunds`),
      fees: c("0.04% per order on crypto plus swap fee", `${breakout.help}11644082-what-are-the-trading-fees-in-the-breakout-evaluation`),
      payoutFee: null,
      minPayout: c("$50 after split", `${breakout.help}11647230-what-is-the-minimum-payout-amount`, 50),
      maxPayout: null,
      frequency: c("Any time, positions must be closed", `${breakout.help}11647224-when-can-i-request-a-payout-from-my-funded-account`),
      speed: c("Approval can take 12 to 24h, usually quicker", `${breakout.help}11647224-when-can-i-request-a-payout-from-my-funded-account`),
      method: c("USDC on Ethereum (ERC-20) only", `${breakout.help}11647229-what-payout-methods-are-available`),
      target: c("10%", breakout.price, 10),
      split: c("80% (90% with paid upgrade). Scaling not stated", breakout.price),
      daily: c("3% of balance on equity, resets 00:30 UTC", breakout.rules, 3),
      drawdown: c("6% static", breakout.rules, 6),
      leverage: c("BTC 10x, ETH and majors 5x, SOL, XRP, BNB 2x", `${breakout.help}11644138-what-is-the-available-leverage`),
      news: c("News and weekend holding allowed", `${breakout.help}11644117-can-i-trade-during-news-events-on-a-breakout-evaluation`),
      bots: c("Copy trading banned, bots not stated", `${breakout.help}11647201-what-trading-practices-are-prohibited-in-my-funded-account`),
      days: c("None stated", breakout.rules),
      breach: c("Hedging across accounts, shared household or IP, strategy switching, pass services", `${breakout.help}11647201-what-trading-practices-are-prohibited-in-my-funded-account`),
      capital: c("$200K funded, several evaluations allowed", `${breakout.help}11647204-what-is-the-maximum-allocation-available`),
      kyc: c("Sumsub KYC before funded account and payouts", `${breakout.help}11647237-what-are-the-kyc-requirements-for-funded-accounts`),
      pakistan: c("Not on the banned list", `${breakout.help}11644118-which-countries-are-ineligible-for-breakout-services`),
      status: c("Open", breakout.price),
    },
  },
  {
    id: "iceberg",
    plan: "1-Step Unlimited",
    price: {
      "5k": c("$47", ice.plans, 47),
      "10k": c("$92", ice.plans, 92),
      "25k": c("$237", ice.plans, 237),
      "50k": c("$427", ice.plans, 427),
      "100k": c("$857", ice.plans, 857),
      "200k": c("Not sold", ice.plans),
    },
    cells: {
      code: c("5% off your first buy through my link", ice.home),
      refund: c("Non-refundable. No paid reset stated", ice.loss),
      fees: c("Maker 0.015%, taker 0.045%, plus hourly funding", ice.markets),
      payoutFee: c("Only the 20% split is stated, wallet fees not given", "https://docs.iceberg.cash/usdc-checkout"),
      minPayout: c("$25 before split", ice.payouts, 25),
      maxPayout: c("No 5% cap", ice.payouts),
      frequency: c("On demand, no cooldown", ice.payouts),
      speed: c("Not stated, depends on pool funds", ice.payouts),
      method: c("USDC on Arbitrum One, or account credit", ice.payouts),
      target: c("10% net", ice.step, 10),
      split: c("80%. Scaling not stated", ice.step),
      daily: c("3% of UTC opening balance, on equity, 00:00 UTC", ice.loss, 3),
      drawdown: c("6% static", ice.loss, 6),
      leverage: c("BTC, ETH, SOL 10x, most alts 2x", ice.markets),
      news: c("News, overnight and weekend holding allowed", ice.loss),
      bots: c("Copying between users banned, bots not stated", ice.loss),
      days: c("None", ice.loss),
      breach: c("Hedging (also across other prop firms), shared device or IP, wash trading, strategy switching", ice.loss),
      capital: c("$200K funded combined", ice.plans),
      kyc: c("Timing and countries not stated", ice.home),
      pakistan: null,
      status: c("Open", ice.plans),
    },
  },
  {
    id: "northbook",
    plan: "1-Step Classic",
    price: {
      "100k": c("$990", north.site, 990),
    },
    cells: {
      code: c("Public code BETA10 is 10% off. NADXBT 20% is from my post", north.x),
      refund: c("Non-refundable once activated. No resets", north.rules),
      fees: c("Maker 0.008%, taker 0.035%", north.rules),
      payoutFee: c("None listed", north.rules),
      minPayout: c("$10", north.rules, 10),
      maxPayout: c("Full profit sweep, cap not stated", north.rules),
      frequency: c("On demand, 14 day lock if a payout is rejected", north.rules),
      speed: null,
      method: c("USDC onchain, chain not stated", north.rules),
      target: c("10%", north.rules, 10),
      split: c("80% (90% add-on). Scaling not stated", north.rules),
      daily: c("3% of start of day balance, 00:00 UTC", north.rules, 3),
      drawdown: c("6% static", north.rules, 6),
      leverage: c("Per pair caps in the terminal, numbers not stated", north.rules),
      news: c("News and weekend holding allowed", north.rules),
      bots: c("Bots and copy trading allowed, HFT banned", north.rules),
      days: c("None, no consistency rule", north.rules),
      breach: c("Cross-account hedging", north.rules),
      capital: c("$200K", north.rules),
      kyc: c("KYC before payout, only OFAC countries blocked", north.rules),
      pakistan: c("Not listed", north.rules),
      status: c("Invite-only beta", north.x),
    },
  },
  {
    id: "vest",
    plan: "1-Step Customizer, 10% / 6% / 80%",
    price: {
      "5k": c("$90 (listed as Silver plan)", vest.catalog, 90),
      "10k": c("$180 (listed as Gold plan)", vest.catalog, 180),
      "100k": c("$1,790", vest.catalog, 1790),
    },
    cells: {
      code: c("10% off", "https://x.com/NadTrades_/status/2125003651207020687", undefined, "nad"),
      refund: c("Card refund in 3 days if no trade, crypto non-refundable", `${vestDocs}resources/terms-and-privacy-policies/refund-policy`),
      fees: c("Maker 0%, taker 0.01% on crypto", "https://docs.vestmarkets.com/trading/markets"),
      payoutFee: c("No claim or withdrawal fee", vest.claim),
      minPayout: c("$1", vest.claim, 1),
      maxPayout: c("No claim cap, withdrawals $50K per 24h", vest.claim),
      frequency: c("Any time", vest.claim),
      speed: c("Claim 24h plus withdrawal 24h", vest.claim),
      method: c("USDC on Base or Arbitrum", `${vestDocs}platform/withdrawals`),
      target: c("10%", vest.catalog, 10),
      split: c("80%. Scaling not stated", vest.catalog),
      daily: s("None", c("No daily limit (optional soft limit)", vest.loss)),
      drawdown: c("6% static", vest.loss, 6),
      leverage: c("Docs: BTC 25x, ETH 15x. Catalog says 5x, they disagree", `${vestDocs}trading/cross-margin-and-leverage`),
      news: c("Both allowed, leverage cut for a while", vest.news),
      bots: c("No API, scalping allowed, copy not stated", `${vestDocs}trading/markets`),
      days: c("None stated", `${vestDocs}vest-capital/overview`),
      breach: c("VPN to dodge limits, collusion, multiple identities, self-matching", vest.terms),
      capital: c("10 funded, 100 evaluations", `${vestDocs}vest-capital/account-tiers`),
      kyc: c("KYC needed before buying 100K. Bans Cuba, North Korea, Iran, Russia, Syria, Philippines", vest.terms),
      pakistan: c("Not listed", vest.terms),
      status: c("Open", vest.catalog),
    },
  },
]

/** The best ranked value among the picked cells, or null when there is nothing to rank. */
export function best(values: (number | undefined | null)[], prefer: "low" | "high") {
  const known = values.filter((v): v is number => typeof v === "number")
  if (known.length < 2 || new Set(known).size < 2) return null
  return prefer === "low" ? Math.min(...known) : Math.max(...known)
}

export type View = { firms: string[]; size: Size; all: boolean; diff: boolean }

export const defaultView: View = { firms: ["hypernova", "propr", "goat"], size: "10k", all: false, diff: false }

/** Rows shown before "All details" is switched on. */
export const keyRows: RowId[] = ["price", "code", "target", "daily", "drawdown", "split", "frequency", "pakistan", "status"]

const known = <T extends string>(list: string | null, allowed: readonly T[]) =>
  (list?.split(",") ?? []).filter((x): x is T => (allowed as readonly string[]).includes(x))

/** Reads a shared link. Anything unknown falls back to the default. */
export function parseView(search: string): View {
  const q = new URLSearchParams(search)
  const picked = known(q.get("firms"), firmRules.map((f) => f.id))
  return {
    firms: picked.length ? [...new Set(picked)] : defaultView.firms,
    size: sizes.find((size) => size.id === q.get("size"))?.id ?? defaultView.size,
    all: q.get("all") === "1",
    diff: q.get("diff") === "1",
  }
}

export function viewQuery(view: View) {
  const q = new URLSearchParams({ firms: view.firms.join(","), size: view.size })
  if (view.all) q.set("all", "1")
  if (view.diff) q.set("diff", "1")
  return `?${q}`
}
