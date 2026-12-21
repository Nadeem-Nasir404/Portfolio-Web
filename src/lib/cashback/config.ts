/**
 * Starting cashback rates per partner firm (ids from content/site), set by Nad on 15 December 2026.
 * The live values are stored in the database and edited from the admin page; these only seed it.
 * first: the buyer's first approved purchase at that firm. repeat: every one after it.
 * Money is kept in integer cents and rates in basis points (1000 = 10%).
 */
export const defaultFirmRates: Record<string, { firstBp: number; repeatBp: number }> = {
  goat: { firstBp: 1000, repeatBp: 1000 },
  vest: { firstBp: 1000, repeatBp: 1000 },
  vanta: { firstBp: 1000, repeatBp: 1000 },
  propr: { firstBp: 1000, repeatBp: 0 },
  myfundedperps: { firstBp: 1000, repeatBp: 0 },
  breakout: { firstBp: 1000, repeatBp: 0 },
  o2: { firstBp: 500, repeatBp: 500 },
  northbook: { firstBp: 500, repeatBp: 500 },
  iceberg: { firstBp: 500, repeatBp: 500 },
  hypernova: { firstBp: 500, repeatBp: 500 },
  bungee: { firstBp: 500, repeatBp: 500 },
  /** Added 21 December 2026. */
  legend: { firstBp: 500, repeatBp: 500 },
}

/** Purchases dated before the affiliate program started don't earn cashback. */
export const EARLIEST_PURCHASE_DATE = "2026-09-01"

export const payoutNetworks = ["BEP20", "ERC20"] as const
export type PayoutNetwork = (typeof payoutNetworks)[number]

export const uploadRules = {
  maxBytes: 5 * 1024 * 1024,
  /** Receipts one buyer can submit in a rolling 24 hours. */
  maxEntriesPerDay: 10,
  /** Upload tokens one buyer can request in a rolling 24 hours (covers retries). */
  maxUploadTokensPerDay: 30,
  /** Receipts one buyer can have read by the AI in a rolling 24 hours. */
  maxReadsPerDay: 30,
  allowedTypes: ["image/png", "image/jpeg", "image/webp"] as const,
} as const

export const adminRules = {
  /** New passwords should be at least this long. A shorter one already set still signs in, with a warning. */
  recommendedPasswordLength: 16,
  sessionDays: 7,
  /** Failed logins allowed per IP in the window before it is locked out. */
  maxFailuresPerIp: 5,
  /** Failed logins allowed from all IPs together in the window. */
  maxFailuresGlobal: 30,
  failureWindowMinutes: 15,
} as const

export type AllowedImageType = (typeof uploadRules.allowedTypes)[number]

export const buyerRules = {
  sessionDays: 30,
  minPasswordLength: 6,
  /** Failed buyer logins allowed per IP, and per email, in the window. */
  maxFailures: 8,
  failureWindowMinutes: 15,
  /** Sign-ups allowed per IP per day. */
  maxSignupsPerIpPerDay: 5,
  resetLinkHours: 48,
} as const

/** Session ids and reset tokens are 32 random bytes in base64url (43 chars). */
export const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/

export const readerRules = {
  /**
   * Vercel AI Gateway model that reads receipts. Override with CASHBACK_AI_MODEL.
   * Gemini 2.5 Flash reads images and works on the gateway's free tier; Claude models
   * need AI Gateway credit (without it every read failed with "Free tier users do not
   * have access to this model").
   */
  defaultModel: "google/gemini-2.5-flash",
  /** Tried when the chosen model is refused or errors, so a paid model running out of credit still reads. */
  fallbackModel: "google/gemini-2.5-flash",
  timeoutMs: 25_000,
  /** The referral code buyers must use. */
  code: "NADXBT",
} as const
