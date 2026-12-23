import assert from "node:assert/strict"
import test from "node:test"

import { firms } from "../content/site.ts"
import { countdownParts, isRealUntil, liveTimedPromos } from "./promos.ts"

test("only stored offers with a real until date are listed", () => {
  const live = liveTimedPromos("2026-12-23")
  assert.ok(live.length >= 1)
  for (const promo of live) {
    assert.equal(isRealUntil(promo.until), true)
    assert.ok(promo.code)
    assert.ok(firms.some((firm) => firm.id === promo.firm.id && firm.offer?.until === promo.until))
  }
  assert.ok(live.some((promo) => promo.code === "VANTA35" && promo.until === "2026-12-24"))
})

test("expired timed offers are omitted and the list can be empty", () => {
  assert.deepEqual(liveTimedPromos("2026-12-25"), [])
})

test("countdown uses the stored until day and hides after it ends", () => {
  const before = countdownParts("2026-12-24", Date.parse("2026-12-23T12:00:00Z"))
  assert.ok(before)
  assert.match(before.label, /^\d+d \d+h \d+m left$/)
  assert.equal(countdownParts("2026-12-24", Date.parse("2026-12-25T00:00:00Z")), null)
})

test("a missing or invented until string is not treated as a real date", () => {
  assert.equal(isRealUntil(undefined), false)
  assert.equal(isRealUntil("soon"), false)
  assert.equal(isRealUntil("2026-12-24"), true)
})
