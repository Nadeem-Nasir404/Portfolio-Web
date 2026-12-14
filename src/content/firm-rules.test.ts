import assert from "node:assert/strict"
import test from "node:test"

import { best, defaultView, firmRules, parseView, rows, sizes, viewQuery } from "./firm-rules.ts"

test("best ranks only when two known values differ", () => {
  assert.equal(best([110, 105, null], "low"), 105)
  assert.equal(best([5, 6], "high"), 6)
  assert.equal(best([10, 10], "low"), null)
  assert.equal(best([10, undefined], "low"), null)
})

test("every firm appears once, has every row and size, restrictions and https sources", () => {
  assert.equal(new Set(firmRules.map((f) => f.id)).size, firmRules.length)
  for (const firm of firmRules) {
    assert.ok(firm.warn.length, firm.id)
    for (const row of rows) if (row.id !== "price") assert.ok(row.id in firm.cells, `${firm.id} ${row.id}`)
    for (const size of sizes) assert.ok(firm.price[size.id], `${firm.id} ${size.id}`)
    for (const cell of [...Object.values(firm.cells), ...Object.values(firm.price)])
      if (cell?.source) assert.match(cell.source, /^https:\/\//)
  }
})

test("a sale price is below the list price", () => {
  for (const firm of firmRules)
    for (const cell of Object.values(firm.price)) {
      const sale = cell?.note?.match(/^\$([\d,.]+)/)
      if (sale) assert.ok(Number(sale[1].replace(",", "")) < cell!.value!, `${firm.id} ${cell!.text}`)
    }
})

test("a shared link round trips and junk falls back", () => {
  const view = { firms: ["vanta", "o2"], size: "200k" as const, all: true }
  assert.deepEqual(parseView(viewQuery(view)), view)
  assert.deepEqual(parseView("?firms=nope&size=5"), defaultView)
})
