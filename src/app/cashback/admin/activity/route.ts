import { isAdmin } from "@/lib/cashback/auth"
import { adminLedger } from "@/lib/cashback/data"

export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 })
  const { entries, buyers } = await adminLedger()
  const signups = buyers.slice(0, 8).map((b) => ({
    id: `buyer-${b.id}`,
    kind: "signup" as const,
    title: "New account",
    detail: b.status === "pending" ? "Waiting for approval" : "Account on file",
    at: b.createdAt,
  }))
  const claims = entries.slice(0, 8).map((e) => ({
    id: `entry-${e.id}`,
    kind: "claim" as const,
    title: e.firm || "Claim",
    firm: e.firm || null,
    detail: e.status,
    at: e.createdAt,
  }))
  const items = [...signups, ...claims].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 12)
  return Response.json({ items }, { headers: { "Cache-Control": "no-store" } })
}
