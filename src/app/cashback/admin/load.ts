import "server-only"

import { redirect } from "next/navigation"
import { cache } from "react"

import { firms } from "@/content/site"
import { isAdmin } from "@/lib/cashback/auth"
import { adminLedger } from "@/lib/cashback/data"
import { firmKey } from "@/lib/cashback/rates"

/**
 * The admin ledger, loaded once per request: the layout and the page both need it.
 * Admin actions keep calling adminLedger() directly so they always read fresh data.
 */
export const pageLedger = cache(adminLedger)

/** Redirects to the sign-in form unless signed in as admin. */
export async function requireAdminPage() {
  if (!(await isAdmin())) redirect("/cashback/admin")
}

export async function loadAdmin() {
  await requireAdminPage()
  const { entries, buyers, totals, settings, buyerRates } = await pageLedger()
  return {
    entries,
    buyers: buyers.map((b) => {
      const t = totals.get(b.id)
      const own = buyerRates.get(b.id) ?? {}
      return {
        ...b,
        rateExceptions: firms.flatMap((f) =>
          f.id in own ? [{ firmId: f.id, firmName: f.name, firstBp: own[f.id].firstBp, repeatBp: own[f.id].repeatBp }] : [],
        ),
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
