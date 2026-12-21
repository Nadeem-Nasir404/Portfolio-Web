import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  accountApprovedEmail,
  cashbackApprovedEmail,
  cashbackInReviewEmail,
  escapeHtml,
  firstName,
} from "./email-templates.ts"

const siteUrl = "https://example.com"

describe("buyer emails", () => {
  it("greets by first name", () => {
    assert.equal(firstName("  Ali Raza "), "Ali")
    assert.equal(firstName(""), "there")
  })

  it("escapes buyer text in the HTML", () => {
    assert.equal(escapeHtml(`<b>"x" & 'y'</b>`), "&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;")
    const mail = cashbackInReviewEmail({
      name: "<script>alert(1)</script>",
      siteUrl,
      firm: "Vest<img src=x>",
      accountSizeCents: 5_000_000,
      amountPaidCents: 9_900,
      orderId: "A&B",
      purchaseDate: "2026-12-20",
    })
    assert.ok(!mail.html.includes("<script>"))
    assert.ok(!mail.html.includes("<img src=x>"))
    assert.ok(mail.html.includes("A&amp;B"))
  })

  it("account approved links to the dashboard and names the code", () => {
    const mail = accountApprovedEmail({ name: "Ali Raza", siteUrl, referralCode: "NADXBT" })
    assert.match(mail.subject, /approved/)
    assert.ok(mail.html.includes(`${siteUrl}/cashback`))
    assert.ok(mail.text.includes("NADXBT"))
    assert.ok(mail.text.startsWith("Hey Ali,"))
  })

  it("in review says 24 to 48 hours and lists the purchase", () => {
    const mail = cashbackInReviewEmail({
      name: "Ali",
      siteUrl,
      firm: "Vest",
      accountSizeCents: 5_000_000,
      amountPaidCents: 9_950,
      orderId: "ORD-1",
      purchaseDate: "2026-12-20",
    })
    assert.equal(mail.subject, "Got it: your Vest purchase is in review")
    for (const part of ["24 to 48 hours", "Vest", "$50,000", "$99.50", "ORD-1", "Dec 20, 2026"]) {
      assert.ok(mail.text.includes(part), part)
      assert.ok(mail.html.includes(part), part)
    }
  })

  it("in review leaves out an empty order ID and account size", () => {
    const mail = cashbackInReviewEmail({
      name: "Ali",
      siteUrl,
      firm: "",
      accountSizeCents: 0,
      amountPaidCents: 9_900,
      orderId: "",
      purchaseDate: "2026-12-20",
    })
    assert.ok(!mail.text.includes("Order ID"))
    assert.ok(!mail.text.includes("Account size"))
    assert.equal(mail.subject, "Got it: your prop firm purchase is in review")
  })

  it("approved shows the cashback and where it goes", () => {
    const base = {
      name: "Ali",
      siteUrl,
      firm: "Vest",
      amountPaidCents: 9_900,
      cashbackCents: 990,
      rateBp: 1000,
      purchaseDate: "2026-12-20",
    }
    const withWallet = cashbackApprovedEmail({ ...base, payoutNetwork: "BEP20" })
    assert.equal(withWallet.subject, "Approved: $9.90 cashback on your Vest purchase")
    assert.ok(withWallet.text.includes("BEP20 wallet"))
    assert.ok(withWallet.text.includes("10%"))

    const noWallet = cashbackApprovedEmail({ ...base, payoutNetwork: null })
    assert.ok(noWallet.text.includes("Add your payout wallet"))
    assert.ok(noWallet.html.includes("Add your wallet"))
  })

  it("approved with no cashback doesn't show $0", () => {
    const mail = cashbackApprovedEmail({
      name: "Ali",
      siteUrl,
      firm: "Propr",
      amountPaidCents: 9_900,
      cashbackCents: 0,
      rateBp: 0,
      purchaseDate: "2026-12-20",
      payoutNetwork: "ERC20",
    })
    assert.equal(mail.subject, "Approved: your Propr purchase")
    assert.ok(!mail.html.includes("$0"))
    assert.ok(mail.text.includes("doesn't earn cashback"))
  })

  it("keeps subjects on one line", () => {
    const mail = cashbackInReviewEmail({
      name: "Ali",
      siteUrl,
      firm: "Vest\r\nBcc: x@y.z",
      accountSizeCents: 0,
      amountPaidCents: 100,
      orderId: "",
      purchaseDate: "2026-12-20",
    })
    assert.ok(!/[\r\n]/.test(mail.subject))
  })
})
