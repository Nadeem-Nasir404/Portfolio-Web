import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { rateEntries, summarize, type EntryStatus, type RateSettings } from "./rates.ts"

const settings: RateSettings = { baseRateBp: 1000, upgradedRateBp: 1500, thresholdCents: 50_000_00 }

let seq = 0
function entry(date: string, dollars: number, status: EntryStatus = "approved", createdAt?: string) {
  seq += 1
  return {
    id: `e${String(seq).padStart(3, "0")}`,
    purchaseDate: date,
    createdAt: createdAt ?? new Date(Date.UTC(2026, 0, 1, 0, 0, seq)).toISOString(),
    amountPaidCents: dollars * 100,
    status,
  }
}

const rates = (list: ReturnType<typeof rateEntries>) => list.map((e) => e.rateBp)

describe("rateEntries", () => {
  it("49k then 2k then 1k gives 10%, 10%, 15%", () => {
    const rated = rateEntries(
      [entry("2026-01-01", 49_000), entry("2026-01-02", 2_000), entry("2026-01-03", 1_000)],
      settings,
    )
    assert.deepEqual(rates(rated), [1000, 1000, 1500])
    assert.deepEqual(
      rated.map((e) => e.cashbackCents),
      [4_900_00, 200_00, 150_00],
    )
    const sum = summarize(rated, settings)
    assert.equal(sum.approvedTotalCents, 52_000_00)
    assert.equal(sum.cashbackDueCents, 5_250_00)
    assert.equal(sum.progress, 1)
    assert.equal(sum.upgraded, true)
  })

  it("follows a changed threshold", () => {
    const list = [entry("2026-01-01", 49_000), entry("2026-01-02", 2_000), entry("2026-01-03", 1_000)]
    assert.deepEqual(rates(rateEntries(list, { ...settings, thresholdCents: 40_000_00 })), [1000, 1500, 1500])
    assert.deepEqual(rates(rateEntries(list, { ...settings, thresholdCents: 60_000_00 })), [1000, 1000, 1000])
    // Reaching the threshold exactly upgrades the next purchase.
    assert.deepEqual(rates(rateEntries(list, { ...settings, thresholdCents: 49_000_00 })), [1000, 1500, 1500])
  })

  it("ignores rejected and pending entries for the running total", () => {
    const rated = rateEntries(
      [
        entry("2026-01-01", 49_000),
        entry("2026-01-02", 5_000, "rejected"),
        entry("2026-01-03", 3_000, "pending"),
        entry("2026-01-04", 1_000),
        entry("2026-01-05", 500),
      ],
      settings,
    )
    assert.deepEqual(rates(rated), [1000, 1000, 1000, 1000, 1500])
    assert.deepEqual(
      rated.map((e) => e.cashbackCents),
      [4_900_00, 0, 0, 100_00, 75_00],
    )
    assert.equal(summarize(rated, settings).approvedTotalCents, 50_500_00)
  })

  it("orders by purchase date, not submission order", () => {
    // Submitted newest first; the purchase dated earliest is rated first.
    const late = entry("2026-03-01", 1_000)
    const mid = entry("2026-02-01", 2_000)
    const early = entry("2026-01-01", 49_000)
    const rated = rateEntries([late, mid, early], settings)
    assert.deepEqual(
      rated.map((e) => e.id),
      [early.id, mid.id, late.id],
    )
    assert.deepEqual(rates(rated), [1000, 1000, 1500])
  })

  it("breaks same-day ties by creation time", () => {
    const second = entry("2026-01-01", 2_000, "approved", "2026-01-01T12:00:00Z")
    const first = entry("2026-01-01", 50_000, "approved", "2026-01-01T09:00:00Z")
    const rated = rateEntries([second, first], settings)
    assert.deepEqual(
      rated.map((e) => e.id),
      [first.id, second.id],
    )
    assert.deepEqual(rates(rated), [1000, 1500])
  })

  it("handles no entries", () => {
    const sum = summarize(rateEntries([], settings), settings)
    assert.deepEqual(sum, {
      approvedTotalCents: 0,
      cashbackDueCents: 0,
      thresholdCents: 50_000_00,
      progress: 0,
      upgraded: false,
    })
  })
})

describe("paid entries", () => {
  it("keep the paid rate and amount after the rates change", () => {
    const paid = { ...entry("2026-09-02", 1_000), paidRateBp: 1000, paidCashbackCents: 100_00 }
    const [rated] = rateEntries([paid], { ...settings, baseRateBp: 2000 })
    assert.equal(rated.rateBp, 1000)
    assert.equal(rated.cashbackCents, 100_00)
  })
})
