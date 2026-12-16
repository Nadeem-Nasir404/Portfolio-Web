import { isAdmin } from "@/lib/cashback/auth"
import { adminLedger } from "@/lib/cashback/data"

function cell(value: string | number | null) {
  if (value === null) return ""
  let s = String(value)
  // Stop spreadsheet apps from running formulas typed into text fields.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

const money = (cents: number) => (cents / 100).toFixed(2)

export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 })
  const { entries, buyers } = await adminLedger()
  const header = [
    "buyer",
    "purchase_date",
    "firm",
    "account_size",
    "amount_paid",
    "order_id",
    "status",
    "purchase_at_firm",
    "rate_pct",
    "cashback_due",
    "paid_at",
    "submitted_at",
    "entry_id",
    "payout_network",
    "payout_address",
  ]
  const wallets = new Map(buyers.map((b) => [b.id, b]))
  const rows = entries.map((e) => [
    e.buyerName,
    e.purchaseDate,
    e.firm,
    money(e.accountSizeCents),
    money(e.amountPaidCents),
    e.orderId,
    e.status,
    e.first ? "first" : "later",
    (e.rateBp / 100).toString(),
    money(e.cashbackCents),
    e.paidAt,
    e.createdAt,
    e.id,
    wallets.get(e.buyerId)?.payoutNetwork ?? "",
    wallets.get(e.buyerId)?.payoutAddress ?? "",
  ])
  const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n")
  const date = new Date().toISOString().slice(0, 10)
  return new Response(`﻿${csv}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="entries-${date}.csv"`,
      "Cache-Control": "private, no-store",
    },
  })
}
