import assert from "node:assert/strict"
import test from "node:test"

import { lossesBeforeCap, sizeRisk, stopDistancePct } from "./risk.ts"

test("dollar risk and R targets follow account size and risk percent", () => {
  const result = sizeRisk({
    account: 50_000,
    riskPct: 1,
    dailyPct: 5,
    maxDdPct: 10,
    entry: null,
    stopPrice: null,
    stopPct: null,
    stopMode: "price",
  })
  assert.ok(result)
  assert.equal(result.dollarRisk, 500)
  assert.equal(result.r1, 500)
  assert.equal(result.r2, 1_000)
  assert.equal(result.r3, 1_500)
  assert.equal(result.lossesBeforeDaily, 5)
  assert.equal(result.lossesBeforeMaxDd, 10)
  assert.equal(result.notional, null)
})

test("position size uses entry and stop price", () => {
  const result = sizeRisk({
    account: 10_000,
    riskPct: 1,
    dailyPct: 5,
    maxDdPct: 10,
    entry: 100,
    stopPrice: 98,
    stopPct: null,
    stopMode: "price",
  })
  assert.ok(result)
  assert.equal(result.stopDistancePct, 2)
  assert.equal(result.dollarRisk, 100)
  assert.equal(result.notional, 5_000)
  assert.equal(result.units, 50)
})

test("stop-loss percent mode sizes without a stop price", () => {
  assert.equal(stopDistancePct({ entry: 20_000, stopPrice: null, stopPct: 0.5, stopMode: "percent" }), 0.5)
  const result = sizeRisk({
    account: 25_000,
    riskPct: 0.5,
    dailyPct: 5,
    maxDdPct: 10,
    entry: 20_000,
    stopPrice: null,
    stopPct: 0.5,
    stopMode: "percent",
  })
  assert.ok(result)
  assert.equal(result.dollarRisk, 125)
  assert.equal(result.notional, 25_000)
  assert.equal(result.units, 1.25)
})

test("a 2% risk hits a 5% daily cap on the third loss", () => {
  assert.equal(lossesBeforeCap(5, 2), 3)
  assert.equal(lossesBeforeCap(5, 1), 5)
})
