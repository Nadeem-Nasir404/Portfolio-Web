import assert from "node:assert/strict"
import test from "node:test"

import { firms } from "./site.ts"
import { approvedNote, firmNotes } from "./firm-notes.ts"

const banned = /commission|earnings|retainer|cashed|ferm|doji|carrot/i

test("every current firm has an approved note and excluded names stay out", () => {
  assert.equal(firmNotes.length, firms.length)
  for (const firm of firms) {
    const note = approvedNote(firm.id)
    assert.ok(note, `missing approved note for ${firm.id}`)
    assert.equal(banned.test(note), false)
    assert.ok(note.split(/(?<=\.)\s+/).length <= 5)
  }
  assert.ok(approvedNote("legend"))
})
