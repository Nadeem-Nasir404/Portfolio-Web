import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { nextRateBp, pendingCashbackCents, pendingEstimates, rateEntries, summarize, withBuyerRates, type EntryStatus, type RateSettings } from "./rates.ts"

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

describe("pendingCashbackCents", () => {
  const tiered: RateSettings = { firms: { propr: { firstBp: 1500, repeatBp: 1000 } } }

  it("gives only the first pending buy at a firm the first-purchase rate", () => {
    const list = [entry("2026-09-01", 100, "Propr", "pending"), entry("2026-09-02", 100, "Propr", "pending")]
    assert.equal(pendingCashbackCents(list, tiered), 15_00 + 10_00)
  })

  it("uses the repeat rate once an approved buy used up the first one", () => {
    const list = [entry("2026-09-01", 100, "Propr"), entry("2026-09-02", 100, "Propr", "pending")]
    assert.equal(pendingCashbackCents(list, tiered), 10_00)
  })

  it("ignores approved and rejected entries and rounds to whole cents", () => {
    const odd = { ...entry("2026-09-03", 0, "Propr", "pending"), amountPaidCents: 33_33 }
    const list = [entry("2026-09-01", 100, "Propr", "rejected"), odd]
    assert.equal(pendingCashbackCents(list, tiered), 5_00)
    assert.ok(Number.isInteger(pendingCashbackCents(list, tiered)))
  })

  it("is zero with nothing pending", () => {
    assert.equal(pendingCashbackCents([entry("2026-09-01", 100, "Propr")], tiered), 0)
  })
})

describe("withBuyerRates", () => {
  const mixed: RateSettings = {
    firms: {
      vest: { firstBp: 1000, repeatBp: 1000 },
      propr: { firstBp: 1000, repeatBp: 0 },
      northbook: { firstBp: 500, repeatBp: 500 },
    },
  }

  it("leaves the firm rates alone with no exceptions", () => {
    assert.equal(withBuyerRates(mixed, null), mixed)
    assert.equal(withBuyerRates(mixed, {}), mixed)
  })

  it("changes only the firm with an exception", () => {
    assert.deepEqual(withBuyerRates(mixed, { vest: 1500 }).firms, {
      vest: { firstBp: 1500, repeatBp: 1500 },
      propr: { firstBp: 1000, repeatBp: 0 },
      northbook: { firstBp: 500, repeatBp: 500 },
    })
  })

  it("keeps a 0% later-buy rate at 0% and ignores firms without a rate", () => {
    const own = withBuyerRates(mixed, { propr: 1500, nosuchfirm: 2000 }).firms
    assert.deepEqual(own.propr, { firstBp: 1500, repeatBp: 0 })
    assert.equal(own.nosuchfirm, undefined)
  })

  it("does not change the shared firm settings", () => {
    withBuyerRates(mixed, { vest: 1500 })
    assert.deepEqual(mixed.firms.vest, { firstBp: 1000, repeatBp: 1000 })
  })

  it("feeds approved, pending and paid entries", () => {
    const own = withBuyerRates(mixed, { vest: 1500 })
    const paid = { ...entry("2026-09-01", 100, "Vest"), paidRateBp: 1000, paidCashbackCents: 10_00 }
    const rated = rateEntries([paid, entry("2026-09-02", 100, "Vest"), entry("2026-09-03", 100, "Northbook")], own)
    // The paid entry keeps the 10% it was paid at; the next Vest buy earns 15%, Northbook stays 5%.
    assert.deepEqual(cash(rated), [10_00, 15_00, 5_00])
    assert.equal(pendingCashbackCents([entry("2026-09-05", 200, "Vest", "pending")], own), 30_00)
  })
})

describe("pendingEstimates", () => {
  it("gives the second pending buy at a firm the repeat rate", () => {
    const s: RateSettings = { firms: { vest: { firstBp: 1500, repeatBp: 1000 } } }
    const a = entry("2026-12-01", 100, "Vest", "pending")
    const b = entry("2026-12-02", 100, "Vest", "pending")
    const est = pendingEstimates([a, b], s)
    assert.deepEqual(est.get(a.id), { rateBp: 1500, cashbackCents: 15_00 })
    assert.deepEqual(est.get(b.id), { rateBp: 1000, cashbackCents: 10_00 })
    assert.equal(pendingCashbackCents([a, b], s), 25_00)
  })
})

describe("nextRateBp", () => {
  const s: RateSettings = { firms: { vest: { firstBp: 1500, repeatBp: 1000 } } }
  it("uses the first rate with no earlier buy there", () => {
    assert.equal(nextRateBp([], s, "Vest"), 1500)
    assert.equal(nextRateBp([entry("2026-12-01", 100, "Vest", "rejected")], s, "Vest"), 1500)
  })
  it("uses the repeat rate after an approved or pending buy", () => {
    assert.equal(nextRateBp([entry("2026-12-01", 100, "vest", "pending")], s, "Vest"), 1000)
  })
  it("is zero for an unknown firm", () => {
    assert.equal(nextRateBp([], s, "Nope"), 0)
  })
})
