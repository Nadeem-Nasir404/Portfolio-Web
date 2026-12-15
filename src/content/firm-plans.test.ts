import assert from "node:assert/strict"
import test from "node:test"

import { codeFor, defaultView, filterDefs, matches, misses, parseView, planPrice, plans, quizView, traits, viewQuery } from "./firm-plans.ts"
import { firmRules } from "./firm-rules.ts"

const get = (id: string) => plans.find((p) => p.id === id)!

test("plan ids are unique, firms are known, sources are https", () => {
  assert.equal(new Set(plans.map((p) => p.id)).size, plans.length)
  for (const p of plans) {
    assert.ok(traits[p.firm] && firmRules.some((f) => f.id === p.firm), p.id)
    assert.equal(p.prices.length, 6, p.id)
    assert.match(p.source, /^https:\/\//, p.id)
  }
  for (const id of defaultView.picked) assert.ok(get(id), id)
})

test("an offer's code covers 1-step plans only", () => {
  const offer = { code: "VANTA35", percent: 35 }
  assert.equal(codeFor(get("vanta-classic-3-daily"), offer, "NADXBT"), "VANTA35")
  assert.equal(codeFor(get("vanta-classic-3-daily"), null, "NADXBT"), "NADXBT")
  assert.equal(codeFor(get("vest-instant"), offer, "NADXBT"), "NADXBT")
})

test("discounted prices", () => {
  assert.equal(planPrice(get("goat-classic"), "5k", true)?.pay, 50.26) // the amount seen at checkout
  assert.equal(planPrice(get("goat-classic"), "5k", false)?.pay, 64.44)
  assert.equal(planPrice(get("vest-1-step"), "100k", true)?.pay, 1611)
  assert.equal(planPrice(get("vest-instant"), "10k", true)?.pay, 380) // instant is 5%, not 10%
  assert.equal(planPrice(get("propr-classic-1-step"), "10k", true)?.pay, 77)
  assert.equal(planPrice(get("breakout-1-step-pro"), "10k", true), null)
  const offer = { code: "VANTA35", percent: 35, condition: "x" }
  assert.equal(planPrice(get("vanta-classic-3-daily"), "10k", true, offer)?.pay, 82.55)
  assert.equal(planPrice(get("vanta-classic-3-daily"), "10k", false, offer)?.pay, 127)
})

test("filters", () => {
  const ids = (f: Parameters<typeof matches>[1]) => plans.filter((p) => matches(p, f)).map((p) => p.id)
  assert.ok(ids({ type: ["2-step"] }).every((id) => get(id).type === "2-step"))
  assert.ok(ids({ kyc: ["none"] }).every((id) => ["iceberg", "o2"].includes(get(id).firm)))
  assert.ok(ids({ payout: ["24h"] }).includes("hypernova-low-risk")) // instant counts as within 24h
  assert.ok(ids({ daily: ["none"] }).includes("vest-instant"))
  // Several choices in one filter mean any of them.
  const either = ids({ type: ["instant", "2-step"] })
  assert.ok(either.includes("vest-instant") && either.includes("propr-classic-2-step") && !either.includes("goat-classic"))
  // Low fees: taker 0.03% or less. Firms that do not publish a fee never count.
  const low = ids({ fees: ["low"] })
  assert.ok(low.includes("bungee-classic") && !low.includes("goat-classic") && !low.includes("propr-classic-1-step"))
  // Every option of every filter finds at least one plan.
  for (const def of filterDefs) for (const [id] of def.options) assert.ok(ids({ [def.id]: [id] }).length, `${def.id}=${id}`)
})

test("misses names what a plan fails", () => {
  const p = get("goat-classic")
  assert.deepEqual(misses(p, {}), [])
  assert.deepEqual(misses(p, { kyc: ["none"] }), ["kyc"])
  assert.deepEqual(misses(p, { kyc: ["none"], type: ["instant"] }), ["type", "kyc"])
  assert.deepEqual(misses(p, {}, 131.11, 100), ["price"])
  assert.deepEqual(misses(p, {}, 99, 100), [])
  assert.deepEqual(misses(get("breakout-1-step-pro"), {}, null, 100), ["price"]) // no published price cannot meet a cap
})

test("the quiz builds a view from what was answered", () => {
  const v = quizView({ budget: 100, size: "25k", noKyc: true, payout: null })
  assert.deepEqual(v.filters, { kyc: ["none"] })
  assert.equal(v.max, 100)
  assert.equal(v.size, "25k")
})

test("a shared link round trips and junk falls back", () => {
  const view = {
    mode: "grid" as const,
    size: "200k" as const,
    code: true,
    filters: { type: ["instant", "1-step"], fees: ["low"] },
    max: 250,
    picked: ["o2-turbo-instant"],
  }
  assert.deepEqual(parseView(viewQuery(view)), view)
  assert.deepEqual(parseView("?view=nope&size=5&plans=x&type=9&max=7"), defaultView)
})
