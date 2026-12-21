import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { formatPayoutTx, parseTxHash, payoutTxUrl } from "./payout.ts"

const hash = "0x" + "ab".repeat(32)

describe("parseTxHash", () => {
  it("takes a bare hash or an explorer link", () => {
    assert.equal(parseTxHash(` ${hash.toUpperCase().replace("0X", "0x")} `), hash)
    assert.equal(parseTxHash(`https://bscscan.com/tx/${hash}`), hash)
  })
  it("refuses anything else", () => {
    assert.equal(parseTxHash("0x1234"), null)
    assert.equal(parseTxHash(""), null)
  })
})

describe("payoutTxUrl", () => {
  it("links to the network's explorer", () => {
    assert.equal(payoutTxUrl(formatPayoutTx("BEP20", hash)), `https://bscscan.com/tx/${hash}`)
    assert.equal(payoutTxUrl(formatPayoutTx("ERC20", hash)), `https://etherscan.io/tx/${hash}`)
  })
  it("gives no link for an unknown network or bad value", () => {
    assert.equal(payoutTxUrl(formatPayoutTx(null, hash)), null)
    assert.equal(payoutTxUrl("BEP20:nope"), null)
    assert.equal(payoutTxUrl(null), null)
  })
})
