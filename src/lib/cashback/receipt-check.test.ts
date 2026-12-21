import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { checkReceipt, fillFrom, toCents, type Entered, type Scan } from "./receipt-check.ts"

const scan: Scan = {
  status: "read",
  firm: "GOAT Funded Perps",
  accountSizeCents: 10_000_00,
  amountPaidCents: 102_27,
  purchaseDate: "2026-12-10",
  orderId: "ORD-1",
  codeSeen: true,
  codeOnReceipt: "NADXBT",
}

const entered: Entered = {
  firm: "goat funded perps",
  accountSizeCents: 10_000_00,
  amountPaidCents: 102_27,
  purchaseDate: "2026-12-10",
  orderId: "ord-1",
}

describe("toCents", () => {
  it("reads plain amounts", () => {
    assert.equal(toCents("149"), 14900)
    assert.equal(toCents("$1,049.50"), 104950)
    assert.equal(toCents("102.27"), 10227)
  })
  it("rejects anything else", () => {
    assert.equal(toCents(""), null)
    assert.equal(toCents("12.345"), null)
    assert.equal(toCents("abc"), null)
  })
})

describe("checkReceipt", () => {
  it("matches ignoring case and punctuation", () => {
    const rows = checkReceipt(entered, scan)
    assert.equal(rows.length, 5)
    assert.ok(rows.every((r) => r.match))
  })

  it("flags a different total", () => {
    const rows = checkReceipt({ ...entered, amountPaidCents: 90_00 }, scan)
    const paid = rows.find((r) => r.field === "amountPaid")!
    assert.equal(paid.match, false)
    assert.equal(paid.entered, "$90")
    assert.equal(paid.read, "$102.27")
  })

  it("skips fields either side left empty", () => {
    const rows = checkReceipt({ ...entered, orderId: "", accountSizeCents: null }, { ...scan, purchaseDate: null })
    assert.deepEqual(rows.map((r) => r.field), ["firm", "amountPaid"])
  })

  it("returns nothing when the scan did not read", () => {
    assert.deepEqual(checkReceipt(entered, { ...scan, status: "off" }), [])
    assert.deepEqual(checkReceipt(entered, { ...scan, status: "failed" }), [])
  })
})

describe("fillFrom", () => {
  const blank: Entered = { firm: "", accountSizeCents: null, amountPaidCents: null, purchaseDate: "2026-12-21", orderId: "" }

  it("fills only empty fields", () => {
    assert.deepEqual(fillFrom(blank, scan), {
      firm: "GOAT Funded Perps",
      accountSize: "10000",
      amountPaid: "102.27",
      orderId: "ORD-1",
    })
    assert.deepEqual(fillFrom({ ...blank, firm: "Propr", amountPaidCents: 5000 }, scan), {
      accountSize: "10000",
      orderId: "ORD-1",
    })
  })

  it("fills nothing from a failed read", () => {
    assert.deepEqual(fillFrom(blank, { ...scan, status: "failed" }), {})
  })
})
