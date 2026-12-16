/**
 * Pings a Discord channel about a new purchase to review. Off unless DISCORD_WEBHOOK_URL is set.
 * Use a private channel. No buyer name or email is sent.
 */
async function ping(content: string) {
  const url = process.env.DISCORD_WEBHOOK_URL
  if (!url) return
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) console.error("Discord ping failed", res.status)
  } catch (error) {
    console.error("Discord ping failed", error instanceof Error ? error.name : "error")
  }
}

export async function pingNewPurchase(firm: string, amount: string) {
  await ping(`New purchase to review: ${firm || "firm not set"}, ${amount}`)
}

/** A new account is waiting. No name or email. */
export async function pingNewSignup() {
  await ping("New cashback account is waiting for approval.")
}
