/**
 * Everything editable on the NadXBT site lives in this file:
 * partners, links, the referral code, stats, timeline, tier list, and posts.
 *
 * Canonical figures. If you change one, search this file for the old wording:
 * - Trading: about 3 years, started around 2023
 * - Community: 700+ traders in The Alpha Lab
 * - X followers: ~1.6K, blue verified, @NadTrades_
 * - Location: Multan, Pakistan
 * - Code: NADXBT (same code across firms)
 * - Affiliate work: late September 2026
 * - Vanta and GOAT partnerships: December 2026
 *
 * TODO: Referral URLs and discount percentages are not known yet.
 * A partner link stays a placeholder until `href` is an http(s) URL.
 * "#" is intentional. Do not invent a percentage.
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
  { id: "firms", value: "3", label: "Partner firms" },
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

export type Partner = {
  id: string
  name: string
  /** Lower numbers sort first in the default "Priority" order. GOAT stays 1. */
  priority: number
  featured: boolean
  xHandle: string | null
  xUrl: string | null
  /** Shown on the card. Leave as TBD until a real percentage is confirmed. */
  discountLabel: string
  discountKnown: boolean
  /**
   * TODO: replace "#" with the real referral URL.
   * The button stays disabled until this is an http(s) link.
   */
  href: string
  note: string
}

export const partners: Partner[] = [
  {
    id: "goat",
    name: "GOAT",
    priority: 1,
    featured: true,
    xHandle: null,
    xUrl: null,
    discountLabel: "TBD",
    discountKnown: false,
    href: "#",
    note: "Priority partner, listed first. The referral link and the discount percentage are not confirmed yet.",
  },
  {
    id: "vanta",
    name: "Vanta",
    priority: 2,
    featured: false,
    xHandle: "VantaTrading",
    xUrl: links.vanta,
    discountLabel: "TBD",
    discountKnown: false,
    href: "#",
    note: "Named in the X bio: Partner @VantaTrading. The referral link and the discount percentage are not confirmed yet.",
  },
  {
    id: "hypernova",
    name: "Hypernova",
    priority: 3,
    featured: false,
    xHandle: "HypernovaX",
    xUrl: links.hypernova,
    discountLabel: "TBD",
    discountKnown: false,
    href: "#",
    note: "Partner firm, and S tier on the public tier list. The Gold Standard: real money behind every payout, reserve, zero denied payouts. The referral link and the discount percentage are not confirmed yet.",
  },
]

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
      "NADXBT. Partner firms are GOAT, Vanta, and Hypernova. Exact discounts and referral links are not confirmed yet, so those cards say so.",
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
