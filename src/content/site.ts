/**
 * Everything editable on the NadXBT site lives in this file:
 * partners, links, the referral code, stats, timeline, and tier list.
 *
 * Canonical figures. If you change one, search this file for the old wording:
 * - Trading: 4+ years
 * - Community: 1000+ members on Discord
 * - X followers: ~1.6K, blue verified, @NadTrades_
 * - Code: NADXBT on most firms.
 * - Partner firms: 12. Public buyer perks only.
 * - Affiliate work: late September 2026
 * - Vanta and GOAT partnerships: December 2026
 *
 * `referralUrl` is Nad's own link for that firm. `officialUrl` is the firm's site.
 * Do not invent a URL.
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
  verified: true,
  followersLabel: "~1.6K",
  yearsTrading: "4+",
  yearsTradingPhrase: "4+ years",
  communityLabel: "1000+",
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

/** Main funnel. Cashback stays public, but it is rendered last as its own pill. */
export const nav = [
  { href: "/", label: "Home" },
  { href: "/deals", label: "Deals" },
  { href: "/compare", label: "Compare" },
  { href: "/cost", label: "True cost" },
  { href: "/risk", label: "Risk" },
  { href: "/changes", label: "Changes" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const

export const cashbackLink = { href: "/cashback", label: "Cashback" } as const

export const stats = [
  { id: "years", value: site.yearsTrading, label: "Years trading" },
  { id: "community", value: site.communityLabel, label: "Traders in the Lab" },
  { id: "followers", value: site.followersLabel, label: "Followers on X" },
  { id: "firms", value: "12", label: "Partner firms" },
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
    when: "4+ years ago",
    title: "Started trading",
    detail:
      "Over four years in. Crypto, NQ, and gold, read through order flow, auction market theory, and VWAP / value area.",
  },
  {
    id: "lab",
    when: "Founded",
    title: "The Alpha Lab",
    detail:
      "A trading community that has grown to 1000+ traders. The Discord is free.",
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
  /** Nad's referral link. */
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
  /** A time-limited code. Hidden after `until` (that day included, UTC). */
  offer?: { code: string; percent: number; until: string; condition?: string }
}

export function liveOffer(firm: Pick<Firm, "offer">, now: Date | string = new Date()) {
  const day = typeof now === "string" ? now : now.toISOString().slice(0, 10)
  return firm.offer && day <= firm.offer.until ? firm.offer : null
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
    referralUrl: "https://app.goatfundedtrader.com/sign-up?referral_id=825f80b0b32f",
    logo: "/logos/goat.png",
    perk: "22% off",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Use code NADXBT for 22% off.",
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
    referralUrl: "https://vantatrading.io/?ref=nadxbt",
    logo: "/logos/vanta.png",
    perk: "DM me for perks",
    code: null,
    refCode: null,
    cta: "visit",
    note: "Ask me for other perks.",
    offer: { code: "VANTA35", percent: 35, until: "2026-12-24", condition: "Classic plans paid in crypto" },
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
    referralUrl: "https://hn.xyz/r/nadxbt",
    logo: "/logos/hypernova.png",
    perk: "DM me for perks",
    code: null,
    refCode: null,
    cta: "visit",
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
    referralUrl: "https://next.vestmarkets.com/r/f9nadxbt",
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
    referralUrl: "https://bungee.exchange/dashboard/evaluations?ref=NADXBT",
    logo: "/logos/bungee.png",
    perk: "10% off",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 10% off. Funded perps on Bungee.",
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
    referralUrl: "https://myfundedperpetuals.com/@NADXBT",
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
    referralUrl: "https://app.propr.xyz/r/NADXBT",
    logo: "/logos/propr.png",
    perk: "30% off first purchase",
    code: null,
    refCode: null,
    cta: "visit",
    note: "30% off your first purchase through my link.",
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
    referralUrl: "https://www.breakoutprop.com/join/nadxbt",
    logo: "/logos/breakout.png",
    perk: "5% off every purchase",
    code: null,
    refCode: null,
    cta: "visit",
    note: "5% off every purchase through my link.",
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
    referralUrl: "https://trade.o2.app/?ref=NADXBT",
    logo: "/logos/o2.png",
    perk: "10% off first account · 5% off after",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 10% off your first account, then 5% off.",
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
    referralUrl: "https://www.iceberg.cash/?ref=NADXBT",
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
    referralUrl: "https://app.northbook.xyz/r/NADXBT",
    logo: "/logos/northbook.png",
    perk: "10% off first purchase · 5% off after",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    note: "Code NADXBT is 10% off your first purchase, then 5% off.",
  },
  {
    id: "legend",
    name: "Legend",
    priority: 12,
    featured: false,
    markets: [],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://app.legend.trade/",
    referralUrl: "https://app.legend.trade/r/ZNUWZ1R4",
    logo: "/logos/legend.png",
    perk: "DM me for perks",
    code: null,
    refCode: null,
    cta: "visit",
    note: "No public code. Sign up through my link.",
  },
]

export const partners = firms

/**
 * Highest live public percent. A running offer counts, and so does every
 * percent in the perk text. The larger one wins. Firms with neither sort last.
 */
export function maxPublicDiscount(firm: Firm, today: string) {
  const matches = firm.perk.match(/(\d+)\s*%/g)
  const fromPerk = matches ? Math.max(...matches.map((match) => Number.parseInt(match, 10))) : null
  const offer = liveOffer(firm, today)
  const fromOffer = offer ? offer.percent : null
  if (fromPerk === null && fromOffer === null) return null
  return Math.max(fromPerk ?? 0, fromOffer ?? 0)
}

export function sortByDiscount(list: readonly Firm[], today: string) {
  return [...list].sort((a, b) => {
    const left = maxPublicDiscount(a, today)
    const right = maxPublicDiscount(b, today)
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
  /** Official affiliation. Shown as a "Partner" tag. */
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
    title: "1000+ traders",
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
      "I do. I'm Nadeem Nasir (Nad, or NadXBT). Reach me on X at @NadTrades_.",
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
    answer: "1000+ traders.",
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
