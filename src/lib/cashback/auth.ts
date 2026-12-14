import "server-only"

import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"
import { cookies, headers } from "next/headers"

import { adminRules, buyerRules } from "./config"
import { db, recordHit, underLimit } from "./db"

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>

export const ADMIN_COOKIE = "cb_admin"
export const BUYER_COOKIE = "cb_session"
const COOKIE_PATH = "/cashback"

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex")
}

export function randomToken() {
  return randomBytes(32).toString("base64url")
}

// ---------- passwords ----------

const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const hash = await scryptAsync(password.normalize("NFKC"), salt, 32, SCRYPT)
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString("base64")}$${hash.toString("base64")}`
}

export async function verifyPassword(password: string, stored: string) {
  const [alg, n, r, p, saltB64, hashB64] = stored.split("$")
  if (alg !== "scrypt" || !saltB64 || !hashB64) return false
  const expected = Buffer.from(hashB64, "base64")
  const actual = await scryptAsync(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: SCRYPT.maxmem,
  })
  return timingSafeEqual(actual, expected)
}

/** Used when no account matches so a login takes about as long either way. */
const DUMMY_HASH = hashPassword("not-a-real-password-placeholder")

export async function verifyOrDummy(password: string, stored: string | null) {
  if (stored) return verifyPassword(password, stored)
  await verifyPassword(password, await DUMMY_HASH)
  return false
}

// ---------- request helpers ----------

export async function clientIp() {
  const h = await headers()
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim()
  return forwarded || h.get("x-real-ip") || "unknown"
}

export async function ipKey(prefix: string) {
  return `${prefix}:${sha256(await clientIp())}`
}

// ---------- sessions ----------

async function startSession(kind: "admin" | "buyer", buyerId: string | null, days: number) {
  const sessionId = randomToken()
  const expires = new Date(Date.now() + days * 86_400_000)
  const sql = await db()
  await sql`delete from cb_sessions where expires_at < now()`
  await sql`
    insert into cb_sessions (id_hash, kind, buyer_id, expires_at)
    values (${sha256(sessionId)}, ${kind}, ${buyerId}, ${expires})
  `
  const jar = await cookies()
  jar.set(kind === "admin" ? ADMIN_COOKIE : BUYER_COOKIE, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: kind === "admin" ? "strict" : "lax",
    path: COOKIE_PATH,
    expires,
  })
}

async function endSession(kind: "admin" | "buyer") {
  const name = kind === "admin" ? ADMIN_COOKIE : BUYER_COOKIE
  const jar = await cookies()
  const sessionId = jar.get(name)?.value
  if (sessionId) {
    const sql = await db()
    await sql`delete from cb_sessions where id_hash = ${sha256(sessionId)}`
  }
  jar.delete({ name, path: COOKIE_PATH })
}

async function readSession(kind: "admin" | "buyer") {
  const sessionId = (await cookies()).get(kind === "admin" ? ADMIN_COOKIE : BUYER_COOKIE)?.value
  if (!sessionId || sessionId.length > 100) return null
  const sql = await db()
  const [row] = await sql<{ buyer_id: string | null }[]>`
    select buyer_id from cb_sessions
    where id_hash = ${sha256(sessionId)} and kind = ${kind} and expires_at > now()
  `
  return row ?? null
}

export async function endAllBuyerSessions(buyerId: string) {
  const sql = await db()
  await sql`delete from cb_sessions where buyer_id = ${buyerId}`
}

// ---------- admin ----------

/** Constant-time compare of the typed password against CASHBACK_ADMIN_PASSWORD. */
function adminPasswordMatches(input: string) {
  const expected = process.env.CASHBACK_ADMIN_PASSWORD
  if (!expected || expected.length < adminRules.minPasswordLength) return false
  const a = createHash("sha256").update(input).digest()
  const b = createHash("sha256").update(expected).digest()
  return timingSafeEqual(a, b)
}

export type LoginResult = { ok: true } | { ok: false; error: string }

export async function adminLogin(password: string): Promise<LoginResult> {
  const expected = process.env.CASHBACK_ADMIN_PASSWORD
  if (!expected || expected.length < adminRules.minPasswordLength) {
    return { ok: false, error: "Admin password is not set (or shorter than 6 characters) on the server." }
  }
  const key = await ipKey("admin-fail")
  const windowMin = adminRules.failureWindowMinutes
  const allowed =
    (await underLimit(key, adminRules.maxFailuresPerIp, windowMin)) &&
    (await underLimit("admin-fail:all", adminRules.maxFailuresGlobal, windowMin))
  if (!allowed) return { ok: false, error: `Too many attempts. Try again in ${windowMin} minutes.` }
  if (!adminPasswordMatches(password)) {
    await recordHit(key)
    await recordHit("admin-fail:all")
    return { ok: false, error: "Wrong password." }
  }
  await startSession("admin", null, adminRules.sessionDays)
  return { ok: true }
}

export const adminLogout = () => endSession("admin")

export async function isAdmin() {
  // Read the cookie first so this is always request-time, never prerendered.
  const session = await readSession("admin")
  return session !== null && Boolean(process.env.CASHBACK_ADMIN_PASSWORD)
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Unauthorized")
}

// ---------- buyers ----------

export const startBuyerSession = (buyerId: string) => startSession("buyer", buyerId, buyerRules.sessionDays)
export const buyerLogout = () => endSession("buyer")

/** The signed-in buyer's id, or null. Status is checked by the caller. */
export async function currentBuyerId() {
  return (await readSession("buyer"))?.buyer_id ?? null
}
