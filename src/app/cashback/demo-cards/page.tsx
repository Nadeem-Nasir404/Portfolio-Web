import { ListIcon } from "lucide-react"

import { Panel } from "../_components/panel"
import { PurchasesList, type Purchase } from "../purchases-list"

// Throwaway preview with made-up purchases, for PR screenshots only. This branch is never merged.
const base = { orderId: "", accountSizeCents: 10_000_000, rejectReason: null, payoutTxUrl: null }
const sample: Purchase[] = [
  { ...base, id: "11111111-1111-4111-8111-111111111111", firm: "Vest Markets", purchaseDate: "2026-12-21", amountPaidCents: 44_400, status: "approved", rateBp: 1000, cashbackCents: 4_440, paidAt: "2026-12-21T10:00:00Z", createdAt: "2026-12-21T08:00:00Z", reviewedAt: "2026-12-21T09:00:00Z", payoutTxUrl: "https://bscscan.com/" },
  { ...base, id: "22222222-2222-4222-8222-222222222222", firm: "Vest Markets", purchaseDate: "2026-12-20", amountPaidCents: 445_400, status: "approved", rateBp: 1000, cashbackCents: 44_540, paidAt: null, createdAt: "2026-12-20T08:00:00Z", reviewedAt: "2026-12-21T09:00:00Z" },
  { ...base, id: "33333333-3333-4333-8333-333333333333", firm: "Hypernova", purchaseDate: "2026-12-21", accountSizeCents: 5_000_000, amountPaidCents: 19_900, status: "pending", rateBp: 0, cashbackCents: 0, paidAt: null, createdAt: "2026-12-21T12:00:00Z", reviewedAt: null, estimateCents: 995, estimateRateBp: 500 },
  { ...base, id: "44444444-4444-4444-8444-444444444444", firm: "Propr", purchaseDate: "2026-12-18", accountSizeCents: 2_500_000, amountPaidCents: 12_900, status: "rejected", rateBp: 0, cashbackCents: 0, paidAt: null, createdAt: "2026-12-18T08:00:00Z", reviewedAt: "2026-12-19T09:00:00Z", rejectReason: "Code NADXBT was not used at checkout" },
]

export default function DemoCards() {
  return (
    <main className="mx-auto flex w-full max-w-[390px] flex-col gap-4 px-3 py-6">
      <Panel id="purchases" icon={<ListIcon />} title="Your purchases" hint="4 total">
        <PurchasesList entries={sample} />
      </Panel>
    </main>
  )
}
