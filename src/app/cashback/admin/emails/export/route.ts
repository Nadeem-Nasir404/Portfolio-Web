import { isAdmin } from "@/lib/cashback/auth"
import { listDealEmails } from "@/lib/cashback/data"

export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 })
  const rows = await listDealEmails()
  const lines = ["email,signed_up", ...rows.map((row) => `${row.email},${row.created_at.toISOString()}`)]
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=deal-emails.csv",
      "Cache-Control": "no-store",
    },
  })
}
