import type { NextRequest } from "next/server"

import { currentBuyer, getEntry } from "@/lib/cashback/data"
import { receiptResponse } from "@/lib/cashback/receipt-response"
import { uuid } from "@/lib/cashback/schemas"

/** A signed-in buyer can open only their own receipts. */
// Fail fast instead of holding a stuck request for the platform's 300s.
export const maxDuration = 60

export async function GET(_req: NextRequest, ctx: RouteContext<"/cashback/receipt/[entryId]">) {
  const buyer = await currentBuyer()
  const { entryId } = await ctx.params
  if (!buyer || !uuid.safeParse(entryId).success) return new Response("Not found", { status: 404 })
  const entry = await getEntry(entryId)
  if (!entry || entry.buyerId !== buyer.id) return new Response("Not found", { status: 404 })
  return receiptResponse(entry.receiptPath, entry.receiptType)
}
