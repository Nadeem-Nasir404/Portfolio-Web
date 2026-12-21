import "server-only"

import { site } from "@/content/site"
import { getSiteUrl } from "@/lib/site-url"

import { buyerLedger, getBuyer, getEntry } from "./data"
import { emailEnabled, sendEmail } from "./email"
import { accountApprovedEmail, cashbackApprovedEmail, cashbackInReviewEmail, type EmailContent } from "./email-templates"

/**
 * Buyer emails for status changes. Each one is called from after(), once the response is sent,
 * and never throws, so a mail problem can't undo or block an approval or a submission.
 */

async function deliver(kind: string, to: string, content: EmailContent) {
  return sendEmail({ kind, to, subject: content.subject, html: content.html, text: content.text })
}

async function safely(kind: string, run: () => Promise<unknown>) {
  if (!emailEnabled()) return
  try {
    await run()
  } catch (error) {
    console.error(`Email skipped (${kind})`, error instanceof Error ? error.name : "error")
  }
}

/** The buyer's account was just approved for the first time. */
export function notifyAccountApproved(buyerId: string) {
  return safely("account-approved", async () => {
    const buyer = await getBuyer(buyerId)
    if (!buyer || buyer.status !== "active") return
    await deliver(
      "account-approved",
      buyer.email,
      accountApprovedEmail({ name: buyer.name, siteUrl: getSiteUrl(), referralCode: site.referralCode }),
    )
  })
}

/** A purchase was just submitted and is waiting for review. */
export function notifyEntryInReview(
  buyer: { name: string; email: string },
  entry: { firm: string; accountSizeCents: number; amountPaidCents: number; orderId: string; purchaseDate: string },
) {
  return safely("entry-in-review", () =>
    deliver("entry-in-review", buyer.email, cashbackInReviewEmail({ name: buyer.name, siteUrl: getSiteUrl(), ...entry })),
  )
}

/** A purchase was just approved. Re-checks the status so a quick undo doesn't send it. */
export function notifyEntryApproved(entryId: string) {
  return safely("entry-approved", async () => {
    const entry = await getEntry(entryId)
    if (!entry || entry.status !== "approved") return
    const buyer = await getBuyer(entry.buyerId)
    if (!buyer || buyer.status === "disabled") return
    const rated = (await buyerLedger(buyer.id)).entries.find((e) => e.id === entryId)
    if (!rated) return
    await deliver(
      "entry-approved",
      buyer.email,
      cashbackApprovedEmail({
        name: buyer.name,
        siteUrl: getSiteUrl(),
        firm: entry.firm,
        amountPaidCents: entry.amountPaidCents,
        cashbackCents: rated.cashbackCents,
        rateBp: rated.rateBp,
        purchaseDate: entry.purchaseDate,
        payoutNetwork: buyer.payoutAddress ? buyer.payoutNetwork : null,
      }),
    )
  })
}

/** Approves in bulk can mean many emails at once; space them out for the provider's rate limit. */
export async function notifyEntriesApproved(entryIds: string[]) {
  for (const [i, id] of entryIds.entries()) {
    if (i) await new Promise((resolve) => setTimeout(resolve, 600))
    await notifyEntryApproved(id)
  }
}
