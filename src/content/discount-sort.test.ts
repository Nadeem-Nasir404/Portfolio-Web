import assert from "node:assert/strict"
import test from "node:test"

import { firms, maxPublicDiscount, sortByDiscount } from "./site.ts"

const vanta = firms.find((firm) => firm.id === "vanta")
const propr = firms.find((firm) => firm.id === "propr")

test("a live offer outranks perk text that has no percent", () => {
  assert.ok(vanta)
  assert.equal(maxPublicDiscount(vanta, "2026-12-16"), 35)
  assert.equal(sortByDiscount(firms, "2026-12-16")[0]?.id, "vanta")
})

test("an expired offer does not keep a firm at the top", () => {
  assert.ok(vanta)
  assert.ok(propr)
  assert.equal(maxPublicDiscount(vanta, "2026-12-25"), null)
  const ordered = sortByDiscount(firms, "2026-12-25")
  assert.ok(ordered.findIndex((firm) => firm.id === "propr") < ordered.findIndex((firm) => firm.id === "vanta"))
})
