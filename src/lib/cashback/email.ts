import "server-only"

import { getSiteUrl } from "@/lib/site-url"

export function resetEmailEnabled() {
  return Boolean(process.env.RESEND_API_KEY)
}

/** Sends the one-time reset link. Returns false when mail is not configured or the provider refuses it. */
export async function sendResetEmail(to: string, token: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) return false
  const from = process.env.RESEND_FROM || "onboarding@resend.dev"
  const link = `${getSiteUrl()}/cashback/reset?t=${encodeURIComponent(token)}`
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject: "Reset your NadXBT cashback password",
        text: `Set a new password for your NadXBT cashback account:\n${link}\n\nThis link works once and expires in 48 hours. If you did not ask for it, you can ignore this email.`,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      console.error("Reset email failed", res.status)
      return false
    }
    return true
  } catch (error) {
    console.error("Reset email failed", error instanceof Error ? error.name : "error")
    return false
  }
}
