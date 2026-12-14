/**
 * Cashback defaults. The live values for rates and threshold are stored in the
 * database and edited from the admin page; these are only used to seed it.
 * Money is kept in integer cents and rates in basis points (1000 = 10%).
 */
export const cashbackDefaults = {
  baseRateBp: 1000,
  upgradedRateBp: 1500,
  thresholdCents: 50_000_00,
} as const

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
  minPasswordLength: 6,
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
  /** Vercel AI Gateway model that reads receipts. Override with CASHBACK_AI_MODEL. */
  defaultModel: "anthropic/claude-sonnet-5",
  timeoutMs: 25_000,
  /** The referral code buyers must use. */
  code: "NADXBT",
} as const
