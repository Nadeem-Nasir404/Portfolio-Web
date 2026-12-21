/** Block explorers for the USDT networks buyers can pick. */
const explorers: Record<string, string> = {
  BEP20: "https://bscscan.com/tx/",
  ERC20: "https://etherscan.io/tx/",
}

/**
 * Pulls a transaction hash (0x and 64 hex characters) out of what was pasted: the hash
 * itself or an explorer link. Returns null for anything else.
 */
export function parseTxHash(input: string): string | null {
  const match = input.trim().match(/0x[0-9a-fA-F]{64}/)
  return match ? match[0].toLowerCase() : null
}

/** Stored as "NETWORK:0xhash" so the link still works if the buyer later changes network. */
export function formatPayoutTx(network: string | null, hash: string) {
  return `${network ?? ""}:${hash}`
}

/** The explorer link for a stored payout, or null if the network is unknown. */
export function payoutTxUrl(stored: string | null): string | null {
  if (!stored) return null
  const [network, hash] = stored.split(":")
  const base = explorers[network]
  return base && hash && /^0x[0-9a-f]{64}$/.test(hash) ? `${base}${hash}` : null
}
