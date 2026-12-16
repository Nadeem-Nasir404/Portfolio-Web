/**
 * Draft notes for Nad to approve. Nothing here is rendered while `approved` is false.
 * Each draft uses only facts already in the firm data.
 */
export const firmNotes: { id: string; approved: boolean; text: string }[] = [
  {
    id: "goat",
    approved: false,
    text: "GOAT Funded Perps publishes a 22% discount with code NADXBT, marked as checked at checkout. The listed plans are Classic (10% target, 3% daily, 6% drawdown, 80% split), Turbo (9/3/3, split not published), and Goat (12% target, 2% daily, 3% drawdown, 60% split). The rules file says there are no refunds and that VPN and VPS use is prohibited.",
  },
  {
    id: "vanta",
    approved: false,
    text: "Vanta has no standing public code on the firm record. A separate offer, VANTA35, is 35% off Classic plans paid in crypto through 24 December 2026. Classic plans are 10% target, 3% or 5% daily, 5% drawdown, and 100% split. An Instant plan is listed from the 25K size. The rules file says there is no refund once the account opens and no reset.",
  },
  {
    id: "hypernova",
    approved: false,
    text: "Hypernova has no public code on the firm record. The plans are Tight risk (9/3/3), Low risk (10/3/6), and Medium risk (10/4/7), each with an 80% split. The rules file describes an ID check before funding and lists payouts as about 5 seconds in USDC on Arbitrum, with a $10,000 a day cap noted as a beta cap.",
  },
  {
    id: "vest",
    approved: false,
    text: "Vest Markets lists code NADXBT at 10% off, marked as checked at checkout. The Instant plan uses 5% off instead of 10%. The 1-Step plan has no daily loss limit, a 10% target (5 to 20% selectable), 6% drawdown, and an 80% split. Instant is a 0% target, no daily limit, 4% drawdown, and a 95% split.",
  },
  {
    id: "bungee",
    approved: false,
    text: "Bungee lists code NADXBT at 10% off. The plans are Classic (10/3/6), Pro (12/3/5), and Turbo (9/3/3), each with an 80% split. The 5K size is not in the published price list. The rules file notes a $150 minimum payout.",
  },
  {
    id: "myfundedperps",
    approved: false,
    text: "MyFundedPerps lists code NADXBT at 25% off the first purchase. Plans are Elite 3% daily, Elite with no daily limit, Select (9/3/3), and Direct (instant, no daily limit, 4% drawdown, 95% split). The cashback table is 10% on the first purchase at this firm and 0% after that.",
  },
  {
    id: "propr",
    approved: false,
    text: "Propr has no public code on the firm record. The perk is 30% off the first purchase through Nad's link. Plans include Classic 1-Step (10/3/6), Turbo 1-Step (9/3/3), Pro 1-Step (12/3/5), 1-Step Max (10/3/5), and Classic 2-Step (10% target, 5% daily, 8% trailing drawdown). The cashback table is 10% on the first purchase and 0% after.",
  },
  {
    id: "breakout",
    approved: false,
    text: "Breakout has no public code on the firm record. The perk is 5% off every purchase through Nad's link. 1-Step Classic has published prices (10/3/6, 80% split). 1-Step Pro and 1-Step Turbo are in the plan list with no published prices. The cashback table is 10% on the first purchase and 0% after.",
  },
  {
    id: "o2",
    approved: false,
    text: "o2 lists code NADXBT at 10% off the first purchase, then 5% off. The plans are Turbo Challenge and Turbo Instant, with published prices only at 5K and 10K. The rules file describes a phone check and a self-declaration. The cashback table is 5% on the first purchase and 5% after.",
  },
  {
    id: "iceberg",
    approved: false,
    text: "Iceberg lists code NADXBT at 10% off the first purchase, then 5% off. The firm record marks KYC as none. Plans are 1-Step Unlimited (10/3/6), 1-Step Pro (12/3/5), 1-Step RWA (12/3/5), 1-Step Turbo (9/3/3), and Instant Funding. The cashback table is 5% on the first purchase and 5% after.",
  },
  {
    id: "northbook",
    approved: false,
    text: "Northbook lists code NADXBT at 10% off the first purchase, then 5% off. Plans are 1-Step Base (9/3/3), 1-Step Classic (10/3/6), and 1-Step Prime (10% target, 3% daily, 8% drawdown). Prime prices stop at 25K. The rules file describes an ID check before payout. The cashback table is 5% on the first purchase and 5% after.",
  },
]

export function approvedNote(id: string) {
  const note = firmNotes.find((item) => item.id === id)
  return note?.approved ? note.text : null
}
