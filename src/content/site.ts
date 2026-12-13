/**
 * Everything editable on the NadXBT site lives in this file:
 * partners, links, the referral code, stats, timeline, tier list, and posts.
 *
 * Canonical figures. If you change one, search this file for the old wording:
 * - Trading: about 3 years, started around 2023
 * - Community: 700+ traders in The Alpha Lab
 * - X followers: ~1.6K, blue verified, @NadTrades_
 * - Location: Multan, Pakistan
 * - Code: NADXBT on most firms. Blue Guardian uses ALPHALAB.
 *   SizeProp lists ref ALPHALAB alongside NADXBT.
 * - Partner firms: 15. Public buyer perks only.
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
  contentUpdated: "2026-12-13",
  year: "2026",
  tagline: "Exploring the new era of onchain perps.",
  bio: "Exploring New Era of Onchain Perps. Partner: @VantaTrading",
  pinnedPostUrl: "https://x.com/NadTrades_/status/2108702889304797334",
  tierListTitle: "Next-gen prop firms tier list",
  tierDisclaimer: "Not partnerships. Just my honest take.",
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
  { href: "/insights", label: "Insights" },
  { href: "/contact", label: "Contact" },
] as const

export const stats = [
  { id: "years", value: site.yearsTrading, label: "Years trading" },
  { id: "community", value: site.communityLabel, label: "Traders in the Lab" },
  { id: "followers", value: site.followersLabel, label: "Followers on X" },
  { id: "firms", value: "15", label: "Partner firms" },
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
    detail: "Onchain perps are the focus of the public bio.",
  },
  {
    id: "nq",
    name: "NQ",
    detail: "Nasdaq futures, traded alongside crypto.",
  },
  {
    id: "gold",
    name: "Gold",
    detail: "The third market, with crypto and NQ.",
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
      "A trading community that has grown to 700+ traders. The Discord is free. A specific founding date is not listed here.",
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
      "Partnerships with Vanta (@VantaTrading) and GOAT. Hypernova is also a partner firm; a start date for that partnership is not listed here.",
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
  /** Owner asked to flag the perk as still needing a check. */
  verify: boolean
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
    verify: false,
    note: "Code NADXBT is 10% off at GOAT Funded Perps.",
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
    verify: false,
    note: "Named in the X bio. No public discount. Perks are by DM.",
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
    verify: false,
    note: "S tier on the public list. The Gold Standard: real money behind every payout, reserve, zero denied payouts. No public code.",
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
    verify: false,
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
    verify: false,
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
    verify: false,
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
    cta: "visit",
    verify: false,
    note: "30% off the first purchase via his link. No public code. The button opens the official site until that link is added.",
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
    cta: "visit",
    verify: false,
    note: "5% off via his link. No public code. The button opens the official site until that link is added.",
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
    verify: true,
    note: "Code NADXBT. 15% off the first account, then 5% off. Marked verify until Nad confirms the offer.",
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
    verify: false,
    note: "Code NADXBT is 5% off.",
  },
  {
    id: "sizeprop",
    name: "SizeProp",
    priority: 11,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://www.sizeprop.com/",
    referralUrl: "https://www.sizeprop.com/",
    logo: "/logos/sizeprop.png",
    perk: "10% off",
    code: "NADXBT",
    refCode: "ALPHALAB",
    cta: "visit",
    verify: false,
    note: "Code NADXBT is 10% off. Ref ALPHALAB.",
  },
  {
    id: "verticalprop",
    name: "VerticalProp",
    priority: 12,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://verticalprop.com/",
    referralUrl: "https://verticalprop.com/",
    logo: "/logos/vertical.png",
    perk: "10% off",
    code: "NADXBT",
    refCode: null,
    cta: "visit",
    verify: false,
    note: "Code NADXBT is 10% off.",
  },
  {
    id: "northbook",
    name: "Northbook",
    priority: 13,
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
    verify: true,
    note: "Code NADXBT is 10% off the first purchase. Marked verify until Nad confirms the offer.",
  },
  {
    id: "blue-guardian",
    name: "Blue Guardian",
    priority: 14,
    featured: false,
    markets: ["cfd", "futures"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://blueguardian.com/",
    referralUrl: "https://blueguardian.com/",
    logo: "/logos/blue-guardian.png",
    perk: "Code ALPHALAB · CFD and futures",
    code: "ALPHALAB",
    refCode: null,
    cta: "visit",
    verify: false,
    note: "Code ALPHALAB for CFD and futures. No separate percentage is listed.",
  },
  {
    id: "runtiler",
    name: "Runtiler",
    priority: 15,
    featured: false,
    markets: ["crypto-perps"],
    xHandle: null,
    xUrl: null,
    officialUrl: "https://runtiler.com/",
    referralUrl: "https://runtiler.com/",
    logo: "/logos/runtiler.png",
    perk: "ELITE 25K by NadXBT",
    code: null,
    refCode: null,
    cta: "visit",
    verify: false,
    note: "His challenge on Runtiler: ELITE 25K by NadXBT.",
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
  placeholder: boolean
  note: string
}

export type Tier = {
  id: "S" | "A" | "B" | "C"
  title: string
  summary: string
  firms: TierFirm[]
}

/**
 * S tier is Hypernova, from the pinned post.
 * TODO: A, B, and C are open on purpose. Other tiers were not specified.
 * Replace each placeholder firm; do not invent names.
 */
export const tiers: Tier[] = [
  {
    id: "S",
    title: "The Gold Standard",
    summary:
      "Real money behind every payout, reserve, zero denied payouts.",
    firms: [
      {
        id: "hypernova",
        name: "Hypernova",
        handle: "HypernovaX",
        url: links.hypernova,
        placeholder: false,
        note: "The Gold Standard: real money behind every payout, reserve, zero denied payouts.",
      },
    ],
  },
  {
    id: "A",
    title: "A tier",
    summary: "Open slot. Firms for this tier have not been added yet.",
    firms: [
      {
        id: "a-placeholder",
        name: "Open slot",
        handle: null,
        url: null,
        placeholder: true,
        note: "Placeholder. Firms in A tier have not been published here yet.",
      },
    ],
  },
  {
    id: "B",
    title: "B tier",
    summary: "Open slot. Firms for this tier have not been added yet.",
    firms: [
      {
        id: "b-placeholder",
        name: "Open slot",
        handle: null,
        url: null,
        placeholder: true,
        note: "Placeholder. Firms in B tier have not been published here yet.",
      },
    ],
  },
  {
    id: "C",
    title: "C tier",
    summary: "Open slot. Firms for this tier have not been added yet.",
    firms: [
      {
        id: "c-placeholder",
        name: "Open slot",
        handle: null,
        url: null,
        placeholder: true,
        note: "Placeholder. Firms in C tier have not been published here yet.",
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
    title: "The markets Nad trades",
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
      "Nadeem Nasir — Nad, or NadXBT. He is based in Multan, Pakistan, and you can reach him on X at @NadTrades_.",
  },
  {
    id: "about",
    question: "What is the community about?",
    answer:
      "Onchain perps, and the way Nad trades: order flow, auction market theory, and VWAP / value area. The markets are crypto, NQ, and gold.",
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
      "NADXBT on most firms. Blue Guardian uses ALPHALAB, and SizeProp also lists ref ALPHALAB. A few firms have no public code. The Deals page has the perk for each one.",
  },
] as const

export type Post = {
  slug: string
  title: string
  excerpt: string
  draft: boolean
  paragraphs: string[]
}

/**
 * Both notes are drafts. They are placeholders, not finished essays,
 * and they are marked noindex.
 * TODO: replace the body copy with Nad's own writing, then set draft to false.
 */
export const posts: Post[] = [
  {
    slug: "how-i-look-at-a-prop-firm",
    title: "How I look at a prop firm",
    excerpt:
      "Draft outline. The public ranking uses three checks: rules, payouts, and transparency.",
    draft: true,
    paragraphs: [
      "This is a draft placeholder, not a finished note.",
      "The pinned tier list is ranked by rules, payouts, and transparency. The line on that post is the whole stance: not partnerships, just an honest take.",
      "TODO: replace this page with Nad's own write-up. Do not add payout figures, pass rates, or firm names that are not already in this file.",
    ],
  },
  {
    slug: "notes-on-onchain-perps",
    title: "Notes on onchain perps",
    excerpt:
      "Draft placeholder for a plain-language note on the markets Nad trades.",
    draft: true,
    paragraphs: [
      "This is a draft placeholder, not a published note.",
      "The public focus is the new era of onchain perps, with NQ and gold in the same book, read through order flow, auction market theory, and VWAP / value area.",
      "TODO: replace this page with Nad's own writing before treating it as anything else.",
    ],
  },
]

export const disclaimer =
  "Nothing on this site is financial advice. Trading crypto, futures (including NQ), and gold can lead to losing money. Signups with code NADXBT may be affiliate relationships. Read each firm's rules, fees, and payout terms before you join. Comments about a firm are opinions, not a guarantee of payouts or profits."

export function isLiveUrl(href: string) {
  return href.startsWith("https://") || href.startsWith("http://")
}

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug)
}

export const tierTone = {
  S: "text-chart-1 border-chart-1",
  A: "text-chart-2 border-chart-2",
  B: "text-chart-3 border-chart-3",
  C: "text-chart-4 border-chart-4",
} as const
