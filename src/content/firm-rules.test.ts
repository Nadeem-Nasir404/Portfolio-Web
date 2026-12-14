import assert from "node:assert/strict"
import test from "node:test"

import { best, defaultView, firmRules, parseView, rows, viewQuery } from "./firm-rules.ts"

test("best ranks only when two known values differ", () => {
  assert.equal(best([110, 105, null], "low"), 105)
  assert.equal(best([5, 6], "high"), 6)
  assert.equal(best([10, 10], "low"), null)
  assert.equal(best([10, undefined], "low"), null)
})

test("every firm appears once, has every row, and links https sources", () => {
  assert.equal(new Set(firmRules.map((f) => f.id)).size, firmRules.length)
  for (const firm of firmRules) {
    for (const row of rows) if (row.id !== "price") assert.ok(row.id in firm.cells, `${firm.id} ${row.id}`)
    for (const cell of [...Object.values(firm.cells), ...Object.values(firm.price)])
      if (cell?.source) assert.match(cell.source, /^https:\/\//)
  }
})

test("a shared link round trips and junk falls back", () => {
  const view = { ...defaultView, firms: ["vanta", "goat"], size: "100k" as const, diff: true, sort: true }
  assert.deepEqual(parseView(viewQuery(view)), view)
  assert.deepEqual(parseView("?firms=nope&size=5&show=x"), defaultView)
})
