import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { rateEntries, summarize, type EntryStatus, type RateSettings } from "./rates.ts"

const settings: RateSettings = {
  firms: { goatfundedperps: { firstBp: 1000, repeatBp: 1000 }, propr: { firstBp: 1000, repeatBp: 0 } },
}

let seq = 0
function entry(date: string, dollars: number, firm: string, status: EntryStatus = "approved") {
  seq += 1
  return {
    id: `e${String(seq).padStart(3, "0")}`,
    purchaseDate: date,
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, seq)).toISOString(),
    firm,
    amountPaidCents: dollars * 100,
    status,
  }
}

const rates = (list: ReturnType<typeof rateEntries>) => list.map((e) => e.rateBp)
const cash = (list: ReturnType<typeof rateEntries>) => list.map((e) => e.cashbackCents)

describe("rateEntries", () => {
  it("pays a first-purchase-only firm once", () => {
    const rated = rateEntries([entry("2026-09-01", 100, "Propr"), entry("2026-09-02", 100, "propr")], settings)
    assert.deepEqual(rates(rated), [1000, 0])
    assert.deepEqual(summarize(rated), { approvedTotalCents: 200_00, cashbackDueCents: 10_00 })
  })

  it("counts each firm on its own and matches names loosely", () => {
    const rated = rateEntries(
      [entry("2026-09-01", 100, "Propr"), entry("2026-09-02", 200, "GOAT Funded Perps"), entry("2026-09-03", 300, "goat funded perps")],
      settings,
    )
    assert.deepEqual(cash(rated), [10_00, 20_00, 30_00])
  })

  it("does not let a rejected or pending entry use up the first purchase", () => {
    const rated = rateEntries(
      [entry("2026-09-01", 100, "Propr", "rejected"), entry("2026-09-02", 100, "Propr", "pending"), entry("2026-09-03", 100, "Propr")],
      settings,
    )
    assert.deepEqual(rates(rated), [1000, 1000, 1000])
    assert.deepEqual(cash(rated), [0, 0, 10_00])
  })

  it("earns nothing at a firm with no rate", () => {
    assert.deepEqual(cash(rateEntries([entry("2026-09-01", 100, "Some Firm")], settings)), [0])
  })

  it("keeps a paid rate, and a back-dated purchase can't take first again", () => {
    const paid = { ...entry("2026-09-05", 1_000, "Propr"), paidRateBp: 1500, paidCashbackCents: 150_00 }
    const rated = rateEntries([paid, entry("2026-09-01", 100, "Propr")], settings)
    assert.deepEqual(rates(rated), [0, 1500])
    assert.deepEqual(cash(rated), [0, 150_00])
  })

  it("handles no entries", () => {
    assert.deepEqual(summarize(rateEntries([], settings)), { approvedTotalCents: 0, cashbackDueCents: 0 })
  })
})
