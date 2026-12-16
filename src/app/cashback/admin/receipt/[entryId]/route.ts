import type { NextRequest } from "next/server"

import { isAdmin } from "@/lib/cashback/auth"
import { getEntry } from "@/lib/cashback/data"
import { receiptResponse } from "@/lib/cashback/receipt-response"
import { uuid } from "@/lib/cashback/schemas"

// Fail fast instead of holding a stuck request for the platform's 300s.
export const maxDuration = 60

export async function GET(_req: NextRequest, ctx: RouteContext<"/cashback/admin/receipt/[entryId]">) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 })
  const { entryId } = await ctx.params
  if (!uuid.safeParse(entryId).success) return new Response("Not found", { status: 404 })
  const entry = await getEntry(entryId)
  if (!entry) return new Response("Not found", { status: 404 })
  return receiptResponse(entry.receiptPath, entry.receiptType)
}
