import "server-only"

import { redirect } from "next/navigation"

import { firms } from "@/content/site"
import { isAdmin } from "@/lib/cashback/auth"
import { adminLedger } from "@/lib/cashback/data"
import { firmKey } from "@/lib/cashback/rates"

export async function loadAdmin() {
  if (!(await isAdmin())) redirect("/cashback/admin")
  const { entries, buyers, totals, settings, buyerRates } = await adminLedger()
  return {
    entries,
    buyers: buyers.map((b) => {
      const t = totals.get(b.id)
      const own = buyerRates.get(b.id) ?? {}
      return {
        ...b,
        rateExceptions: firms.flatMap((f) => (f.id in own ? [{ firmId: f.id, firmName: f.name, rateBp: own[f.id] }] : [])),
        approvedCents: t?.approvedTotalCents ?? 0,
        dueCents: t?.cashbackDueCents ?? 0,
        paidCents: t?.paidCents ?? 0,
      }
    }),
    rates: [...firms]
      .sort((a, b) => a.priority - b.priority)
      .map((f) => {
        const rate = settings.firms[firmKey(f.name)]
        return { id: f.id, name: f.name, logo: f.logo, first: (rate?.firstBp ?? 0) / 100, repeat: (rate?.repeatBp ?? 0) / 100 }
      }),
  }
}
