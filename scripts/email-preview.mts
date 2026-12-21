/**
 * Writes the buyer emails with sample data to email-previews/, to open in a browser.
 * Sends nothing. Run: node scripts/email-preview.mts
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import {
  accountApprovedEmail,
  cashbackApprovedEmail,
  cashbackInReviewEmail,
} from "../src/lib/cashback/email-templates.ts"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
const out = join(process.cwd(), "email-previews")
mkdirSync(out, { recursive: true })

const samples = {
  "account-approved": accountApprovedEmail({ name: "Ali Raza", siteUrl, referralCode: "NADXBT" }),
  "cashback-in-review": cashbackInReviewEmail({
    name: "Ali Raza",
    siteUrl,
    firm: "Vest",
    accountSizeCents: 5_000_000,
    amountPaidCents: 9_950,
    orderId: "VST-48213",
    purchaseDate: "2026-12-20",
  }),
  "cashback-approved": cashbackApprovedEmail({
    name: "Ali Raza",
    siteUrl,
    firm: "Vest",
    amountPaidCents: 9_950,
    cashbackCents: 995,
    rateBp: 1000,
    purchaseDate: "2026-12-20",
    payoutNetwork: "BEP20",
  }),
  "cashback-approved-no-wallet": cashbackApprovedEmail({
    name: "Ali Raza",
    siteUrl,
    firm: "Vest",
    amountPaidCents: 9_950,
    cashbackCents: 995,
    rateBp: 1000,
    purchaseDate: "2026-12-20",
    payoutNetwork: null,
  }),
}

for (const [name, mail] of Object.entries(samples)) {
  writeFileSync(join(out, `${name}.html`), mail.html)
  writeFileSync(join(out, `${name}.txt`), `Subject: ${mail.subject}\nPreview: ${mail.preheader}\n\n${mail.text}\n`)
  console.log(`${name}: ${mail.subject}`)
}
console.log(`Wrote ${Object.keys(samples).length} previews to ${out}`)
