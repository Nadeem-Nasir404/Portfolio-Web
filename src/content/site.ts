/**
 * Everything editable on the NadXBT site lives in this file:
 * partners, links, the referral code, stats, timeline, and tier list.
 *
 * Canonical figures. If you change one, search this file for the old wording:
 * - Trading: about 3 years, started around 2023
 * - Community: 700+ traders in The Alpha Lab
 * - X followers: ~1.6K, blue verified, @NadTrades_
 * - Location: Multan, Pakistan
 * - Code: NADXBT on most firms.
 * - Partner firms: 11. Public buyer perks only.
 * - Affiliate work: late September 2026
 * - Vanta and GOAT partnerships: December 2026
 *
 * TODO: personal referral URLs are not available yet.
 * `referralUrl` defaults to the official site. Replace it per firm
 * when Nad's own link is ready. Do not invent a URL.
 *
 * TODO: After deploy, set NEXT_PUBLIC_SITE_URL to the production domain
 * so canonical URLs and the sitemap use that host.
 */

export const site = {
  name: "NadXBT",
  legalName: "Nadeem Nasir",
  shortName: "Nad",
  emoji: "🧪",
  brand: "The Alpha Lab",
  handle: "NadTrades_",
  xUserId: "1179055602074558466",
  location: "Multan, Pakistan",
  verified: true,
  followersLabel: "~1.6K",
  yearsTrading: "3",
  yearsTradingPhrase: "about three years",
  communityLabel: "700+",
  referralCode: "NADXBT",
  contentUpdated: "2026-12-14",
  year: "2026",
  tagline: "Exploring the new era of onchain perps.",
  bio: "Exploring New Era of Onchain Perps. Partner: @VantaTrading",
  pinnedPostUrl: "https://x.com/NadTrades_/status/2108702889304797334",
  tierListTitle: "Next-gen prop firms tier list",
  tierCriteriaLine: "Ranked by rules, payouts & transparency.",
} as const

export const links = {
  x: "https://x.com/NadTrades_",
  xDm: `https://x.com/messages/compose?recipient_id=${site.xUserId}`,
  discord: "https://discord.gg/RdFetXbU4V",
  vanta: "https://x.com/VantaTrading",
  hypernova: "https://x.com/HypernovaX",
} as const

export const nav = [
  { href: "/about", label: "About" },
  { href: "/deals", label: "Deals" },
  { href: "/tier-list", label: "Tier list" },
  { href: "/lab", label: "The Lab" },
  { href: "/contact", label: "Contact" },
  { href: "/cashback", label: "Cashback" },
] as const

export const stats = [
  { id: "years", value: site.yearsTrading, label: "Years trading" },
  { id: "community", value: site.communityLabel, label: "Traders in the Lab" },
  { id: "followers", value: site.followersLabel, label: "Followers on X" },
  { id: "firms", value: "11", label: "Partner firms" },
] as const

export const approach = [
  {
    id: "order-flow",
    title: "Order flow",
    detail:
      "How participation shows up in price: who is aggressive, who is passive, and what that does to the auction.",
  },
  {
    id: "amt",
    title: "Auction market theory",
    detail:
      "Price advertises, time regulates, and value is where the market accepts business.",
  },
  {
    id: "vwap",
    title: "VWAP / value area",
    detail:
      "VWAP and the value area are the references for where trade is actually getting done.",
  },
] as const

export const markets = [
  {
    id: "crypto",
    name: "Crypto",
    detail: "Onchain perps are my main focus.",
  },
  {
    id: "nq",
    name: "NQ",
    detail: "Nasdaq futures, traded alongside crypto.",
  },
  {
    id: "gold",
    name: "Gold",
    detail: "Read the same way as crypto and NQ.",
  },
] as const

export const timeline = [
  {
    id: "start",
    when: "Around 2023",
    title: "Started trading",
    detail:
      "About three years in. Crypto, NQ, and gold, read through order flow, auction market theory, and VWAP / value area.",
  },
  {
    id: "lab",
    when: "Founded",
    title: "The Alpha Lab",
    detail:
      "A trading community that has grown to 700+ traders. The Discord is free.",
  },
  {
    id: "affiliate",
    when: "Late September 2026",
    title: "Prop firm affiliate",
    detail:
      "Started affiliate work with prop firms. The referral code across firms is NADXBT.",
  },
  {
    id: "partnerships",
    when: "December 2026",
    title: "Vanta and GOAT",
    detail:
      "Partnerships with Vanta (@VantaTrading) and GOAT. Hypernova is also a partner firm.",
  },
] as const

export type FirmMarket = "crypto-perps" | "futures" | "cfd"

export type Firm = {
  id: string
  name: string
  /** Lower numbers sort first. GOAT stays 1. */
  priority: number
  featured: boolean
  /** Only markets confirmed from the firm's own site. */
  markets: FirmMarket[]
  xHandle: string | null
  xUrl: string | null
  /** Official website. Null when it could not be confirmed. */
  officialUrl: string | null
  /**
   * TODO: replace with Nad's personal referral URL.
   * Defaults to the official site until that link exists.
   */
  referralUrl: string
  /** Path under /public. Null uses a monogram, never a made-up mark. */
  logo: string | null
  /** Public buyer perk shown on the badge. */
  perk: string
  /** Code shoppers type. Null when the firm has no public code. */
  code: string | null
  /** Extra public ref, copied separately. */
  refCode: string | null
  cta: "visit" | "dm"
  note: string
}

export const firms: Firm[] = [
  {
    id: "goat",
    name: "GOAT Funded Perps",
    priority: 1,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://www.goatfundedperpetuals.com/",
    referralUrl: "https://www.goatfundedperpetuals.com/",
    logo: "/logos/goat.png",
    perk: "10% off",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Use code NADXBT for 10% off.",
  },
  {
    id: "vanta",
    name: "Vanta Trading",
    priority: 2,
    featured: false,
    markets: [],
    xHandle: "VantaTrading",
    xUrl: links.vanta,
    officialUrl: "https://www.vantatrading.io/",
    referralUrl: "https://www.vantatrading.io/",
    logo: "/logos/vanta.png",
    perk: "DM me for perks",
    code: null,
    refCode: null,
    cta: "dm",
    note: "No public discount. DM me for the perks.",
  },
  {
    id: "hypernova",
    name: "Hypernova",
    priority: 3,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: "HypernovaX",
    xUrl: links.hypernova,
    officialUrl: "https://hypernova.xyz/",
    referralUrl: "https://hypernova.xyz/",
    logo: "/logos/hypernova.png",
    perk: "DM me for perks",
    code: null,
    refCode: null,
    cta: "dm",
    note: "S tier on my list: real money behind every payout, reserve, zero denied payouts. No public code.",
  },
  {
    id: "vest",
    name: "Vest Markets",
    priority: 4,
    featured: false,
    markets: [],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://www.vestmarkets.com/",
    referralUrl: "https://www.vestmarkets.com/",
    logo: "/logos/vest.png",
    perk: "10% off evaluations · 5% off Instant",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 10% off evaluations and 5% off Instant accounts.",
  },
  {
    id: "bungee",
    name: "Bungee",
    priority: 5,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://www.bungee.exchange/funded-perps",
    referralUrl: "https://www.bungee.exchange/funded-perps",
    logo: null,
    perk: "15% off",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 15% off. Funded perps on Bungee.",
  },
  {
    id: "myfundedperps",
    name: "MyFundedPerps",
    priority: 6,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://myfundedperpetuals.com/",
    referralUrl: "https://myfundedperpetuals.com/",
    logo: "/logos/myfundedperps.png",
    perk: "25% off",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 25% off.",
  },
  {
    id: "propr",
    name: "Propr",
    priority: 7,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://www.propr.xyz/",
    referralUrl: "https://www.propr.xyz/",
    logo: "/logos/propr.png",
    perk: "30% off first purchase",
    code: null,
    refCode: null,
    cta: "dm",
    note: "30% off your first purchase through my link. DM me and I'll send it.",
  },
  {
    id: "breakout",
    name: "Breakout",
    priority: 8,
    featured: false,
    markets: [],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://www.breakoutprop.com/",
    referralUrl: "https://www.breakoutprop.com/",
    logo: "/logos/breakout.png",
    perk: "5% off",
    code: null,
    refCode: null,
    cta: "dm",
    note: "5% off through my link. DM me and I'll send it.",
  },
  {
    id: "o2",
    name: "o2",
    priority: 9,
    featured: false,
    markets: [],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://o2.app/",
    referralUrl: "https://o2.app/",
    logo: "/logos/o2.png",
    perk: "15% off first account · 5% off after",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 15% off your first account, then 5% off.",
  },
  {
    id: "iceberg",
    name: "Iceberg",
    priority: 10,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://www.iceberg.cash/",
    referralUrl: "https://www.iceberg.cash/",
    logo: "/logos/iceberg.png",
    perk: "5% off",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 5% off.",
  },
  {
    id: "northbook",
    name: "Northbook",
    priority: 11,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://northbook.xyz/",
    referralUrl: "https://northbook.xyz/",
    logo: "/logos/northbook.png",
    perk: "10% off first purchase",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 10% off your first purchase.",
  },
]

export const partners = firms

/** Largest public percentage in the perk text. Firms with no percent sort last. */
export function maxPublicDiscount(firm: Firm) {
  const matches = firm.perk.match(/(\d+)\s*%/g)
  if (!matches) return null
  return Math.max(...matches.map((match) => Number.parseInt(match, 10)))
}

export function sortByDiscount(list: readonly Firm[]) {
  return [...list].sort((a, b) => {
    const left = maxPublicDiscount(a)
    const right = maxPublicDiscount(b)
    if (left === null && right === null) return a.name.localeCompare(b.name)
    if (left === null) return 1
    if (right === null) return -1
    if (right !== left) return right - left
    return a.name.localeCompare(b.name)
  })
}

export type TierFirm = {
  id: string
  name: string
  handle: string | null
  url: string | null
  /** True when I also earn from this firm. Shown as a "Partner" tag. */
  partner: boolean
  note: string
}

export type Tier = {
  id: "S" | "A" | "B" | "C"
  title: string
  summary: string
  firms: TierFirm[]
}

/** Only tiers with ranked firms are listed. Add A, B or C here when there are firms for them. */
export const tiers: Tier[] = [
  {
    id: "S",
    title: "The Gold Standard",
    summary: "Real money behind every payout, reserve, zero denied payouts.",
    firms: [
      {
        id: "hypernova",
        name: "Hypernova",
        handle: "HypernovaX",
        url: links.hypernova,
        partner: true,
        note: "The Gold Standard: real money behind every payout, reserve, zero denied payouts.",
      },
    ],
  },
]

export const tierCriteria = [
  {
    id: "rules",
    title: "Rules",
    detail:
      "How a firm defines a pass, a breach, and a payout. The list is about the rulebook, not a promise that an account will pass.",
  },
  {
    id: "payouts",
    title: "Payouts",
    detail:
      "Whether traders get paid, and whether there is real money behind those payouts.",
  },
  {
    id: "transparency",
    title: "Transparency",
    detail:
      "How openly the firm explains reserves, denials, and the terms you agree to.",
  },
] as const

export const labOfferings = [
  {
    id: "discord",
    title: "A free Discord",
    detail:
      "The community lives on Discord. There is no paid course on this site.",
  },
  {
    id: "size",
    title: "700+ traders",
    detail: "The Alpha Lab is the trading community, and joining it is free.",
  },
  {
    id: "markets",
    title: "The markets I trade",
    detail:
      "Onchain perps, plus NQ and gold. The same toolkit as the trading: order flow, auction market theory, and VWAP / value area.",
  },
] as const

export const faq = [
  {
    id: "free",
    question: "Is The Alpha Lab free?",
    answer:
      "Yes. The Discord is free. There is no paid course right now.",
  },
  {
    id: "join",
    question: "How do I join?",
    answer:
      "Use the Discord invite on this site. That is the front door.",
  },
  {
    id: "who",
    question: "Who runs it?",
    answer:
      "I do. I'm Nadeem Nasir (Nad, or NadXBT), based in Multan, Pakistan. Reach me on X at @NadTrades_.",
  },
  {
    id: "about",
    question: "What is the community about?",
    answer:
      "Onchain perps, and the way I trade: order flow, auction market theory, and VWAP / value area. The markets are crypto, NQ, and gold.",
  },
  {
    id: "size",
    question: "How big is it?",
    answer: "700+ traders.",
  },
  {
    id: "code",
    question: "What is the prop firm code?",
    answer:
      "NADXBT on most firms. A few firms have no public code. The Deals page has the perk for each one.",
  },
] as const

export const disclaimer =
  "Nothing on this site is financial advice. Trading crypto, futures (including NQ), and gold can lead to losing money. Signups with code NADXBT may be affiliate relationships. Read each firm's rules, fees, and payout terms before you join. Comments about a firm are opinions, not a guarantee of payouts or profits."

export function isLiveUrl(href: string) {
  return href.startsWith("https://") || href.startsWith("http://")
}

export const tierTone = {
  S: "text-chart-1 border-chart-1",
  A: "text-chart-2 border-chart-2",
  B: "text-chart-3 border-chart-3",
  C: "text-chart-4 border-chart-4",
} as const
