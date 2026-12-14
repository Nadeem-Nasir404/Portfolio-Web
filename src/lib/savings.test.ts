import assert from "node:assert/strict"
import test from "node:test"

import { savings } from "./savings.ts"

test("save and pay always add up to the price", () => {
  assert.deepEqual(savings(30_000, 25), { save: 7_500, pay: 22_500 })
  assert.deepEqual(savings(9_999, 15), { save: 1_500, pay: 8_499 })
  assert.deepEqual(savings(0, 30), { save: 0, pay: 0 })
})
