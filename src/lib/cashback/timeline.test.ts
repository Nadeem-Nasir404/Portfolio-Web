import assert from "node:assert/strict"
import test from "node:test"

import { accountTimeline, purchaseTimeline } from "./timeline.ts"

test("a pending account is waiting on approval", () => {
  const steps = accountTimeline({ status: "pending", createdAt: "2026-12-01T00:00:00.000Z", approvedAt: null })
  assert.equal(steps[0]?.state, "current")
  assert.equal(steps[1]?.state, "upcoming")
})

test("an approved account keeps the approval date", () => {
  const steps = accountTimeline({
    status: "active",
    createdAt: "2026-12-01T00:00:00.000Z",
    approvedAt: "2026-12-02T00:00:00.000Z",
  })
  assert.equal(steps[1]?.state, "done")
  assert.equal(steps[1]?.at, "2026-12-02T00:00:00.000Z")
})

test("a rejected purchase shows the reason and does not count as paid", () => {
  const steps = purchaseTimeline({
    createdAt: "2026-12-03T00:00:00.000Z",
    status: "rejected",
    reviewedAt: "2026-12-04T00:00:00.000Z",
    paidAt: null,
    rejectReason: "Code was missing",
  })
  assert.equal(steps.find((s) => s.id === "decision")?.label, "Rejected")
  assert.equal(steps.find((s) => s.id === "decision")?.detail, "Code was missing")
  assert.equal(steps.find((s) => s.id === "paid")?.state, "upcoming")
})

test("a paid purchase marks every step done", () => {
  const steps = purchaseTimeline({
    createdAt: "2026-12-03T00:00:00.000Z",
    status: "approved",
    reviewedAt: "2026-12-04T00:00:00.000Z",
    paidAt: "2026-12-05T00:00:00.000Z",
    rejectReason: null,
  })
  assert.ok(steps.every((s) => s.state === "done"))
})
