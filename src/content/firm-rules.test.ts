import assert from "node:assert/strict"
import test from "node:test"

import { best, firmRules } from "./firm-rules.ts"

test("best ranks only when two known values differ", () => {
  assert.equal(best([110, 105, null], "low"), 105)
  assert.equal(best([5, 6], "high"), 6)
  assert.equal(best([10, 10], "low"), null)
  assert.equal(best([10, undefined], "low"), null)
})

test("every firm appears once and cites an https source", () => {
  assert.equal(new Set(firmRules.map((f) => f.id)).size, firmRules.length)
  for (const f of firmRules) assert.match(f.source, /^https:\/\//)
})
