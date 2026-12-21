import "server-only"

import { getSiteUrl } from "@/lib/site-url"

/**
 * Email goes out through Resend's HTTP API (https://resend.com). Off unless RESEND_API_KEY is set.
 * RESEND_FROM is the sender, e.g. "NadXBT <cashback@yourdomain.com>". Its domain must be verified
 * in Resend; the fallback onboarding@resend.dev only delivers to the Resend account's own address.
 * RESEND_REPLY_TO is optional: where buyer replies go.
 */
export function emailEnabled() {
  return Boolean(process.env.RESEND_API_KEY)
}

export const resetEmailEnabled = emailEnabled

export type OutgoingEmail = {
  to: string
  subject: string
  text: string
  html?: string
  /** Short name for logs, e.g. "reset" or "entry-approved". Never the address. */
  kind: string
}

/** Sends one email. Never throws: returns false when mail is off or the provider refuses it. */
export async function sendEmail(email: OutgoingEmail) {
  const key = process.env.RESEND_API_KEY
  if (!key) return false
  const from = process.env.RESEND_FROM || "onboarding@resend.dev"
  const replyTo = process.env.RESEND_REPLY_TO
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: email.to,
        subject: email.subject,
        text: email.text,
        ...(email.html ? { html: email.html } : {}),
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      console.error(`Email failed (${email.kind})`, res.status)
      return false
    }
    return true
  } catch (error) {
    console.error(`Email failed (${email.kind})`, error instanceof Error ? error.name : "error")
    return false
  }
}

/** Sends the one-time reset link. Returns false when mail is not configured or the provider refuses it. */
export async function sendResetEmail(to: string, token: string) {
  const link = `${getSiteUrl()}/cashback/reset?t=${encodeURIComponent(token)}`
  return sendEmail({
    kind: "reset",
    to,
    subject: "Reset your NadXBT cashback password",
    text: `Set a new password for your NadXBT cashback account:\n${link}\n\nThis link works once and expires in 48 hours. If you did not ask for it, you can ignore this email.`,
  })
}
