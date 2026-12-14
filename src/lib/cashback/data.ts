import "server-only"

import { currentBuyerId } from "./auth"
import { db } from "./db"
import { rateEntries, summarize, type EntryStatus, type RateSettings } from "./rates"

export type BuyerStatus = "pending" | "active" | "disabled"

export type Buyer = {
  id: string
  name: string
  email: string
  status: BuyerStatus
  createdAt: string
}

type BuyerRow = { id: string; name: string; email: string; status: BuyerStatus; created_at: Date }

function toBuyer(r: BuyerRow): Buyer {
  return { id: r.id, name: r.name, email: r.email, status: r.status, createdAt: r.created_at.toISOString() }
}

export type Entry = {
  id: string
  buyerId: string
  purchaseDate: string
  firm: string
  accountSizeCents: number
  amountPaidCents: number
  orderId: string
  receiptPath: string
  receiptType: string
  status: EntryStatus
  reviewedAt: string | null
  paidAt: string | null
  createdAt: string
}

type EntryRow = {
  id: string
  buyer_id: string
  purchase_date: string
  firm: string
  account_size_cents: string
  amount_paid_cents: string
  order_id: string
  receipt_path: string
  receipt_type: string
  status: EntryStatus
  reviewed_at: Date | null
  paid_at: Date | null
  created_at: Date
}

function toEntry(r: EntryRow): Entry {
  return {
    id: r.id,
    buyerId: r.buyer_id,
    purchaseDate: r.purchase_date,
    firm: r.firm,
    accountSizeCents: Number(r.account_size_cents),
    amountPaidCents: Number(r.amount_paid_cents),
    orderId: r.order_id,
    receiptPath: r.receipt_path,
    receiptType: r.receipt_type,
    status: r.status,
    reviewedAt: r.reviewed_at?.toISOString() ?? null,
    paidAt: r.paid_at?.toISOString() ?? null,
    createdAt: r.created_at.toISOString(),
  }
}

const entryColumns = `id, buyer_id, purchase_date::text as purchase_date, firm,
  account_size_cents::text as account_size_cents, amount_paid_cents::text as amount_paid_cents,
  order_id, receipt_path, receipt_type, status, reviewed_at, paid_at, created_at`

export async function getSettings(): Promise<RateSettings & { updatedAt: string }> {
  const sql = await db()
  const [row] = await sql<
    { base_rate_bp: number; upgraded_rate_bp: number; threshold_cents: string; updated_at: Date }[]
  >`select base_rate_bp, upgraded_rate_bp, threshold_cents::text, updated_at from cb_settings where id = 1`
  return {
    baseRateBp: row.base_rate_bp,
    upgradedRateBp: row.upgraded_rate_bp,
    thresholdCents: Number(row.threshold_cents),
    updatedAt: row.updated_at.toISOString(),
  }
}

export async function updateSettings(s: RateSettings) {
  const sql = await db()
  await sql`
    update cb_settings set base_rate_bp = ${s.baseRateBp}, upgraded_rate_bp = ${s.upgradedRateBp},
      threshold_cents = ${s.thresholdCents}, updated_at = now()
    where id = 1
  `
}

export async function getBuyer(id: string): Promise<Buyer | null> {
  const sql = await db()
  const [row] = await sql<BuyerRow[]>`select id, name, email, status, created_at from cb_buyers where id = ${id}`
  return row ? toBuyer(row) : null
}

/** For login: the buyer plus password hash, matched case-insensitively. */
export async function findBuyerForLogin(email: string) {
  const sql = await db()
  const [row] = await sql<(BuyerRow & { password_hash: string })[]>`
    select id, name, email, status, created_at, password_hash from cb_buyers where lower(email) = lower(${email})
  `
  return row ? { buyer: toBuyer(row), passwordHash: row.password_hash } : null
}

export async function listBuyers(): Promise<Buyer[]> {
  const sql = await db()
  const rows = await sql<BuyerRow[]>`
    select id, name, email, status, created_at from cb_buyers
    order by (status = 'pending') desc, created_at desc
  `
  return rows.map(toBuyer)
}

/** Returns the new id, or null when the email is taken. */
export async function createBuyer(name: string, email: string, passwordHash: string) {
  const sql = await db()
  const rows = await sql<{ id: string }[]>`
    insert into cb_buyers (name, email, password_hash) values (${name}, ${email}, ${passwordHash})
    on conflict do nothing
    returning id
  `
  return rows[0]?.id ?? null
}

export async function setBuyerStatus(buyerId: string, status: BuyerStatus) {
  const sql = await db()
  await sql`update cb_buyers set status = ${status} where id = ${buyerId}`
}

/** Stores the hash of a one-time reset token. */
export async function setResetToken(buyerId: string, tokenHash: string, expires: Date) {
  const sql = await db()
  await sql`update cb_buyers set reset_token_hash = ${tokenHash}, reset_expires_at = ${expires} where id = ${buyerId}`
}

export async function findBuyerByResetToken(tokenHash: string): Promise<Buyer | null> {
  const sql = await db()
  const [row] = await sql<BuyerRow[]>`
    select id, name, email, status, created_at from cb_buyers
    where reset_token_hash = ${tokenHash} and reset_expires_at > now()
  `
  return row ? toBuyer(row) : null
}

/** Sets a new password and burns the reset token in one statement. */
export async function resetPassword(tokenHash: string, passwordHash: string) {
  const sql = await db()
  const rows = await sql<{ id: string }[]>`
    update cb_buyers set password_hash = ${passwordHash}, reset_token_hash = null, reset_expires_at = null
    where reset_token_hash = ${tokenHash} and reset_expires_at > now()
    returning id
  `
  return rows[0]?.id ?? null
}

export async function listEntriesForBuyer(buyerId: string): Promise<Entry[]> {
  const sql = await db()
  const rows = await sql.unsafe<EntryRow[]>(
    `select ${entryColumns} from cb_entries where buyer_id = $1`,
    [buyerId],
  )
  return rows.map(toEntry)
}

export async function listAllEntries(): Promise<Entry[]> {
  const sql = await db()
  const rows = await sql.unsafe<EntryRow[]>(`select ${entryColumns} from cb_entries`)
  return rows.map(toEntry)
}

export async function getEntry(id: string): Promise<Entry | null> {
  const sql = await db()
  const [row] = await sql.unsafe<EntryRow[]>(`select ${entryColumns} from cb_entries where id = $1`, [id])
  return row ? toEntry(row) : null
}

export async function countRecentEntries(buyerId: string) {
  const sql = await db()
  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from cb_entries
    where buyer_id = ${buyerId} and created_at > now() - interval '24 hours'
  `
  return count
}

export async function orderExists(firm: string, orderId: string) {
  const sql = await db()
  const rows = await sql`
    select 1 from cb_entries where lower(firm) = lower(${firm}) and lower(order_id) = lower(${orderId})
  `
  return rows.length > 0
}

export async function insertEntry(e: {
  id: string
  buyerId: string
  purchaseDate: string
  firm: string
  accountSizeCents: number
  amountPaidCents: number
  orderId: string
  receiptPath: string
  receiptType: string
}) {
  const sql = await db()
  await sql`
    insert into cb_entries (id, buyer_id, purchase_date, firm, account_size_cents, amount_paid_cents,
      order_id, receipt_path, receipt_type)
    values (${e.id}, ${e.buyerId}, ${e.purchaseDate}, ${e.firm}, ${e.accountSizeCents}, ${e.amountPaidCents},
      ${e.orderId}, ${e.receiptPath}, ${e.receiptType})
  `
}

export async function setEntryStatus(id: string, status: EntryStatus) {
  const sql = await db()
  // Rejecting or reopening an entry also clears any paid mark.
  await sql`
    update cb_entries set status = ${status},
      reviewed_at = ${status === "pending" ? null : sql`now()`},
      paid_at = ${status === "approved" ? sql`paid_at` : null}
    where id = ${id}
  `
}

export async function setEntryPaid(id: string, paid: boolean) {
  const sql = await db()
  await sql`
    update cb_entries set paid_at = ${paid ? sql`now()` : null}
    where id = ${id} and status = 'approved'
  `
}

/** One buyer's entries with computed rates, newest purchase first, and totals. */
export async function buyerLedger(buyerId: string) {
  const [entries, settings] = await Promise.all([listEntriesForBuyer(buyerId), getSettings()])
  const rated = rateEntries(entries, settings)
  const summary = summarize(rated, settings)
  const paidCents = rated.reduce((sum, e) => sum + (e.paidAt ? e.cashbackCents : 0), 0)
  return { entries: rated.reverse(), summary, paidCents, settings }
}

/** Every buyer's entries rated against their own history. */
export async function adminLedger() {
  const [entries, buyers, settings] = await Promise.all([listAllEntries(), listBuyers(), getSettings()])
  const byBuyer = new Map<string, Entry[]>()
  for (const e of entries) byBuyer.set(e.buyerId, [...(byBuyer.get(e.buyerId) ?? []), e])
  const buyerNames = new Map(buyers.map((b) => [b.id, b.name]))
  const rated = [...byBuyer.values()].flatMap((list) => rateEntries(list, settings))
  const totals = new Map<string, ReturnType<typeof summarize> & { paidCents: number }>()
  for (const [buyerId] of byBuyer) {
    const own = rated.filter((e) => e.buyerId === buyerId)
    totals.set(buyerId, {
      ...summarize(own, settings),
      paidCents: own.reduce((s, e) => s + (e.paidAt ? e.cashbackCents : 0), 0),
    })
  }
  rated.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  return {
    entries: rated.map((e) => ({ ...e, buyerName: buyerNames.get(e.buyerId) ?? "Unknown" })),
    buyers,
    totals,
    settings,
  }
}

/** The signed-in buyer, unless signed out or disabled. */
export async function currentBuyer(): Promise<Buyer | null> {
  const id = await currentBuyerId()
  if (!id) return null
  const buyer = await getBuyer(id)
  return buyer && buyer.status !== "disabled" ? buyer : null
}
