import "server-only"

import { firms } from "@/content/site"

import { currentBuyerId } from "./auth"
import { defaultFirmRates } from "./config"
import { db } from "./db"
import type { ReceiptRead } from "./receipt-reader"
import {
  firmKey,
  rateEntries,
  summarize,
  withBuyerRates,
  type EntryStatus,
  type FirmRate,
  type RateSettings,
} from "./rates"

export type BuyerStatus = "pending" | "active" | "disabled"

export type Buyer = {
  id: string
  name: string
  email: string
  status: BuyerStatus
  createdAt: string
  payoutNetwork: string | null
  payoutAddress: string | null
  payoutUpdatedAt: string | null
  username: string | null
  xHandle: string | null
  approvedAt: string | null
  adminNote: string | null
}

type BuyerRow = {
  id: string
  name: string
  email: string
  status: BuyerStatus
  created_at: Date
  payout_network: string | null
  payout_address: string | null
  payout_updated_at: Date | null
  username: string | null
  x_handle: string | null
  approved_at: Date | null
  admin_note: string | null
}

const buyerColumns =
  "id, name, email, status, created_at, payout_network, payout_address, payout_updated_at, username, x_handle, approved_at, admin_note"

function toBuyer(r: BuyerRow): Buyer {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    status: r.status,
    createdAt: r.created_at.toISOString(),
    payoutNetwork: r.payout_network,
    payoutAddress: r.payout_address,
    payoutUpdatedAt: r.payout_updated_at?.toISOString() ?? null,
    username: r.username,
    xHandle: r.x_handle,
    approvedAt: r.approved_at?.toISOString() ?? null,
    adminNote: r.admin_note,
  }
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
  paidRateBp: number | null
  paidCashbackCents: number | null
  createdAt: string
  aiRead: ReceiptRead | null
  /** Fields the buyer changed from what the AI read, with the AI's value. */
  buyerEdits: BuyerEdits | null
  adminNote: string | null
  rejectReason: string | null
  /** The payout's transaction, as "NETWORK:0xhash", once Nad records it. */
  payoutTx: string | null
}

export type EditableField = "firm" | "accountSizeCents" | "amountPaidCents" | "orderId" | "purchaseDate"
export type BuyerEdits = Partial<Record<EditableField, string | number | null>>

/** An entry needs these before it can be approved. */
export function missingDetails(e: Pick<Entry, "firm" | "amountPaidCents" | "orderId">) {
  const missing: string[] = []
  if (!e.firm) missing.push("firm")
  if (!(e.amountPaidCents > 0)) missing.push("amount paid")
  // The order ID is optional on the form, so approving does not need it.
  return missing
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
  paid_rate_bp: number | null
  paid_cashback_cents: string | null
  created_at: Date
  ai_read: ReceiptRead | null
  buyer_edits: BuyerEdits | null
  admin_note: string | null
  reject_reason: string | null
  payout_tx: string | null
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
    paidRateBp: r.paid_rate_bp,
    paidCashbackCents: r.paid_cashback_cents === null ? null : Number(r.paid_cashback_cents),
    createdAt: r.created_at.toISOString(),
    aiRead: r.ai_read,
    buyerEdits: r.buyer_edits,
    adminNote: r.admin_note,
    rejectReason: r.reject_reason,
    payoutTx: r.payout_tx,
  }
}

const entryColumns = `id, buyer_id, purchase_date::text as purchase_date, firm,
  account_size_cents::text as account_size_cents, amount_paid_cents::text as amount_paid_cents,
  order_id, receipt_path, receipt_type, status, reviewed_at, paid_at, paid_rate_bp,
  paid_cashback_cents::text as paid_cashback_cents, created_at, ai_read, buyer_edits,
  admin_note, reject_reason, payout_tx`

export async function getSettings(): Promise<RateSettings> {
  const sql = await db()
  const rows = await sql<{ firm_id: string; first_bp: number; repeat_bp: number }[]>`
    select firm_id, first_bp, repeat_bp from cb_firm_rates
  `
  // A firm added after the database was seeded has no row until the Rates page is saved.
  // Its starting rate from config.ts applies until then, the same as on the public pages.
  const saved = Object.fromEntries(rows.map((r) => [r.firm_id, { firstBp: r.first_bp, repeatBp: r.repeat_bp }]))
  const merged = { ...defaultFirmRates, ...saved }
  return {
    firms: Object.fromEntries(
      Object.entries(merged).flatMap(([id, rate]) => {
        const name = firms.find((f) => f.id === id)?.name
        return name ? [[firmKey(name), rate]] : []
      }),
    ),
  }
}

export async function updateFirmRates(rates: (FirmRate & { firmId: string })[]) {
  const sql = await db()
  await sql.begin(async (tx) => {
    for (const r of rates) {
      await tx`
        insert into cb_firm_rates (firm_id, first_bp, repeat_bp) values (${r.firmId}, ${r.firstBp}, ${r.repeatBp})
        on conflict (firm_id) do update set first_bp = excluded.first_bp, repeat_bp = excluded.repeat_bp,
          updated_at = now()
      `
    }
  })
}

/** The username is set once; later saves keep it. Returns false when someone else has it. */
export async function setProfile(buyerId: string, username: string | null, xHandle: string | null) {
  const sql = await db()
  try {
    await sql`
      update cb_buyers set username = coalesce(username, ${username}), x_handle = ${xHandle}
      where id = ${buyerId}
    `
    return true
  } catch (error) {
    if (String(error).includes("cb_buyers_username_idx")) return false
    throw error
  }
}

export async function getBuyer(id: string): Promise<Buyer | null> {
  const sql = await db()
  const [row] = await sql.unsafe<BuyerRow[]>(`select ${buyerColumns} from cb_buyers where id = $1`, [id])
  return row ? toBuyer(row) : null
}

/** For login: the buyer plus password hash, matched case-insensitively. */
export async function findBuyerForLogin(email: string) {
  const sql = await db()
  const [row] = await sql.unsafe<(BuyerRow & { password_hash: string })[]>(
    `select ${buyerColumns}, password_hash from cb_buyers where lower(email) = lower($1)`,
    [email],
  )
  return row ? { buyer: toBuyer(row), passwordHash: row.password_hash } : null
}

export async function listBuyers(): Promise<Buyer[]> {
  const sql = await db()
  const rows = await sql.unsafe<BuyerRow[]>(
    `select ${buyerColumns} from cb_buyers order by (status = 'pending') desc, created_at desc`,
  )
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
  if (status === "active") {
    await sql`update cb_buyers set status = 'active', approved_at = coalesce(approved_at, now()) where id = ${buyerId}`
    return
  }
  await sql`update cb_buyers set status = ${status} where id = ${buyerId}`
}

/** A buyer's rate exceptions: buyer id to { firm id: rates }. Pass a buyer id to read only theirs. */
export async function getBuyerRates(buyerId?: string): Promise<Map<string, Record<string, FirmRate>>> {
  const sql = await db()
  type Row = { buyer_id: string; firm_id: string; rate_bp: number; repeat_bp: number | null }
  const rows = buyerId
    ? await sql<Row[]>`
        select buyer_id, firm_id, rate_bp, repeat_bp from cb_buyer_rates where buyer_id = ${buyerId}`
    : await sql<Row[]>`select buyer_id, firm_id, rate_bp, repeat_bp from cb_buyer_rates`
  const out = new Map<string, Record<string, FirmRate>>()
  for (const r of rows) {
    out.set(r.buyer_id, {
      ...(out.get(r.buyer_id) ?? {}),
      [r.firm_id]: { firstBp: r.rate_bp, repeatBp: r.repeat_bp ?? r.rate_bp },
    })
  }
  return out
}

/** Firm-id exceptions to the firmKey(name) keys that rate settings use. */
function exceptionsByKey(byFirmId: Record<string, FirmRate> | undefined) {
  if (!byFirmId) return undefined
  return Object.fromEntries(
    Object.entries(byFirmId).flatMap(([id, rate]) => {
      const name = firms.find((f) => f.id === id)?.name
      return name ? [[firmKey(name), rate]] : []
    }),
  )
}

/** Sets a buyer's own first-buy and later-buy rates at one firm. null removes them, so the firm rates apply again. */
export async function setBuyerRate(buyerId: string, firmId: string, rate: FirmRate | null) {
  const sql = await db()
  if (rate === null) {
    await sql`delete from cb_buyer_rates where buyer_id = ${buyerId} and firm_id = ${firmId}`
    return
  }
  await sql`
    insert into cb_buyer_rates (buyer_id, firm_id, rate_bp, repeat_bp)
    values (${buyerId}, ${firmId}, ${rate.firstBp}, ${rate.repeatBp})
    on conflict (buyer_id, firm_id) do update
      set rate_bp = excluded.rate_bp, repeat_bp = excluded.repeat_bp, updated_at = now()
  `
}

export async function setBuyerNote(buyerId: string, note: string | null) {
  const sql = await db()
  await sql`update cb_buyers set admin_note = ${note} where id = ${buyerId}`
}

/** Stores a fresh AI read of an entry's receipt. The entry's own details are left as they are. */
export async function setEntryRead(id: string, read: ReceiptRead) {
  const sql = await db()
  await sql`update cb_entries set ai_read = ${sql.json(read)} where id = ${id}`
}

export async function setEntryNote(id: string, note: string | null) {
  const sql = await db()
  await sql`update cb_entries set admin_note = ${note} where id = ${id}`
}

export async function setPayout(buyerId: string, network: string, address: string) {
  const sql = await db()
  await sql`
    update cb_buyers set payout_network = ${network}, payout_address = ${address}, payout_updated_at = now()
    where id = ${buyerId}
  `
}

export async function receiptExists(hash: string) {
  const sql = await db()
  const rows = await sql`select 1 from cb_entries where receipt_hash = ${hash} and status <> 'rejected'`
  return rows.length > 0
}

/** Stores the hash of a one-time reset token. */
export async function setResetToken(buyerId: string, tokenHash: string, expires: Date) {
  const sql = await db()
  await sql`update cb_buyers set reset_token_hash = ${tokenHash}, reset_expires_at = ${expires} where id = ${buyerId}`
}

export async function findBuyerByResetToken(tokenHash: string): Promise<Buyer | null> {
  const sql = await db()
  const [row] = await sql.unsafe<BuyerRow[]>(
    `select ${buyerColumns} from cb_buyers where reset_token_hash = $1 and reset_expires_at > now()`,
    [tokenHash],
  )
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
  const rows = await sql.unsafe<EntryRow[]>(`select ${entryColumns} from cb_entries where buyer_id = $1`, [buyerId])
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
  receiptHash: string | null
  aiRead: ReceiptRead | null
  buyerEdits: BuyerEdits | null
}) {
  const sql = await db()
  await sql`
    insert into cb_entries (id, buyer_id, purchase_date, firm, account_size_cents, amount_paid_cents,
      order_id, receipt_path, receipt_type, receipt_hash, ai_read, buyer_edits)
    values (${e.id}, ${e.buyerId}, ${e.purchaseDate}, ${e.firm}, ${e.accountSizeCents}, ${e.amountPaidCents},
      ${e.orderId}, ${e.receiptPath}, ${e.receiptType}, ${e.receiptHash},
      ${e.aiRead ? sql.json(e.aiRead) : null}, ${e.buyerEdits ? sql.json(e.buyerEdits) : null})
  `
}

/** Admin correction of an entry's details. */
export async function updateEntryDetails(
  id: string,
  d: {
    purchaseDate: string
    firm: string
    accountSizeCents: number
    amountPaidCents: number
    orderId: string
  },
) {
  const sql = await db()
  await sql`
    update cb_entries set purchase_date = ${d.purchaseDate}, firm = ${d.firm},
      account_size_cents = ${d.accountSizeCents}, amount_paid_cents = ${d.amountPaidCents}, order_id = ${d.orderId}
    where id = ${id} and paid_at is null
  `
}

export async function orderExistsExcept(firm: string, orderId: string, exceptId: string) {
  if (!firm || !orderId) return false
  const sql = await db()
  const rows = await sql`
    select 1 from cb_entries
    where lower(firm) = lower(${firm}) and lower(order_id) = lower(${orderId}) and id <> ${exceptId}
  `
  return rows.length > 0
}

/** Deletes an unpaid entry and returns its receipt path. Paid entries stay as a record. */
/** A buyer withdraws one of their own purchases while it is still waiting for review. */
export async function deletePendingEntryOfBuyer(buyerId: string, id: string) {
  const sql = await db()
  const rows = await sql<{ receipt_path: string }[]>`
    delete from cb_entries
    where id = ${id} and buyer_id = ${buyerId} and status = 'pending' and paid_at is null
    returning receipt_path
  `
  return rows[0]?.receipt_path ?? null
}

export async function getPasswordHash(buyerId: string) {
  const sql = await db()
  const [row] = await sql<{ password_hash: string }[]>`select password_hash from cb_buyers where id = ${buyerId}`
  return row?.password_hash ?? null
}

export async function setPasswordHash(buyerId: string, passwordHash: string) {
  const sql = await db()
  await sql`update cb_buyers set password_hash = ${passwordHash}, reset_token_hash = null, reset_expires_at = null where id = ${buyerId}`
}

export async function deleteEntry(id: string) {
  const sql = await db()
  const rows = await sql<{ receipt_path: string }[]>`
    delete from cb_entries where id = ${id} and paid_at is null returning receipt_path
  `
  return rows[0]?.receipt_path ?? null
}

export type StagedRead = {
  id: string
  receiptPath: string
  receiptType: string
  receiptHash: string | null
  aiRead: ReceiptRead | null
}

export async function saveStagedRead(r: StagedRead & { buyerId: string }) {
  const sql = await db()
  await sql`
    insert into cb_receipt_reads (id, buyer_id, receipt_path, receipt_type, receipt_hash, ai_read)
    values (${r.id}, ${r.buyerId}, ${r.receiptPath}, ${r.receiptType}, ${r.receiptHash},
      ${r.aiRead ? sql.json(r.aiRead) : null})
  `
}

export async function takeStagedRead(id: string, buyerId: string): Promise<StagedRead | null> {
  const sql = await db()
  const [row] = await sql<
    {
      id: string
      receipt_path: string
      receipt_type: string
      receipt_hash: string | null
      ai_read: ReceiptRead | null
    }[]
  >`
    delete from cb_receipt_reads where id = ${id} and buyer_id = ${buyerId}
    returning id, receipt_path, receipt_type, receipt_hash, ai_read
  `
  return row
    ? {
        id: row.id,
        receiptPath: row.receipt_path,
        receiptType: row.receipt_type,
        receiptHash: row.receipt_hash,
        aiRead: row.ai_read,
      }
    : null
}

/** Removes reads older than a day that were never submitted, and returns their files to delete. */
export async function takeStaleReads(buyerId: string) {
  const sql = await db()
  const rows = await sql<{ receipt_path: string }[]>`
    delete from cb_receipt_reads where buyer_id = ${buyerId} and created_at < now() - interval '1 day'
    returning receipt_path
  `
  return rows.map((r) => r.receipt_path)
}

export async function setEntryStatus(id: string, status: EntryStatus, rejectReason: string | null = null) {
  const sql = await db()
  // A paid entry is locked: undo "paid" first.
  await sql`
    update cb_entries set
      status = ${status},
      reviewed_at = ${status === "pending" ? null : sql`now()`},
      reject_reason = ${status === "rejected" ? rejectReason : null}
    where id = ${id} and paid_at is null
  `
}

export async function setEntryPaid(id: string, paid: boolean) {
  const sql = await db()
  if (!paid) {
    await sql`update cb_entries set paid_at = null, paid_rate_bp = null, paid_cashback_cents = null, payout_tx = null where id = ${id}`
    return
  }
  const entry = await getEntry(id)
  if (!entry || entry.status !== "approved") return
  const rated = (await buyerLedger(entry.buyerId)).entries.find((e) => e.id === id)!
  await sql`
    update cb_entries set paid_at = now(), paid_rate_bp = ${rated.rateBp}, paid_cashback_cents = ${rated.cashbackCents}
    where id = ${id} and status = 'approved' and paid_at is null
  `
}

/**
 * Marks approved, unpaid entries as paid at their current rate, loading the ledger once.
 * Entries that are not approved or already paid are skipped. Returns how many were marked.
 */
export async function setEntriesPaid(ids: readonly string[], payoutTx: string | null = null): Promise<number> {
  if (ids.length === 0) return 0
  const sql = await db()
  const wanted = new Set(ids)
  const { entries } = await adminLedger()
  let marked = 0
  for (const e of entries) {
    if (!wanted.has(e.id) || e.status !== "approved" || e.paidAt) continue
    const rows = await sql`
      update cb_entries set paid_at = now(), paid_rate_bp = ${e.rateBp}, paid_cashback_cents = ${e.cashbackCents},
        payout_tx = ${payoutTx}
      where id = ${e.id} and status = 'approved' and paid_at is null
      returning id
    `
    marked += rows.length
  }
  return marked
}

/**
 * One buyer's entries with computed rates, newest purchase first, and totals.
 * settings are this buyer's own rates, with their rate exceptions applied.
 */
export async function buyerLedger(buyerId: string) {
  const [entries, firmSettings, buyerRates] = await Promise.all([
    listEntriesForBuyer(buyerId),
    getSettings(),
    getBuyerRates(buyerId),
  ])
  const settings = withBuyerRates(firmSettings, exceptionsByKey(buyerRates.get(buyerId)))
  const rated = rateEntries(entries, settings)
  const summary = summarize(rated)
  const paidCents = rated.reduce((sum, e) => sum + (e.paidAt ? e.cashbackCents : 0), 0)
  return { entries: rated.reverse(), summary, paidCents, settings }
}

/** Every buyer's entries rated against their own history. */
export async function adminLedger() {
  const [entries, buyers, settings, buyerRates] = await Promise.all([
    listAllEntries(),
    listBuyers(),
    getSettings(),
    getBuyerRates(),
  ])
  const byBuyer = new Map<string, Entry[]>()
  for (const e of entries) byBuyer.set(e.buyerId, [...(byBuyer.get(e.buyerId) ?? []), e])
  const buyerNames = new Map(buyers.map((b) => [b.id, b.name]))
  const rated = [...byBuyer].flatMap(([buyerId, list]) =>
    rateEntries(list, withBuyerRates(settings, exceptionsByKey(buyerRates.get(buyerId)))),
  )
  const totals = new Map<string, ReturnType<typeof summarize> & { paidCents: number }>()
  for (const [buyerId] of byBuyer) {
    const own = rated.filter((e) => e.buyerId === buyerId)
    totals.set(buyerId, {
      ...summarize(own),
      paidCents: own.reduce((s, e) => s + (e.paidAt ? e.cashbackCents : 0), 0),
    })
  }
  rated.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  return {
    entries: rated.map((e) => ({
      ...e,
      buyerName: buyerNames.get(e.buyerId) ?? "Unknown",
    })),
    buyers,
    totals,
    settings,
    /** Each buyer's rate exceptions by firm id. */
    buyerRates,
  }
}

/** The signed-in buyer, unless signed out or disabled. */
export async function currentBuyer(): Promise<Buyer | null> {
  const id = await currentBuyerId()
  if (!id) return null
  const buyer = await getBuyer(id)
  return buyer && buyer.status !== "disabled" ? buyer : null
}

/**
 * Gives entries marked paid before amounts were stored their current figures, so the
 * change about to happen can't rewrite them. Call before any admin change.
 */
export async function addDealEmail(email: string) {
  const sql = await db()
  const clean = email.trim().toLowerCase()
  await sql`
    insert into cb_deal_emails (email) values (${clean})
    on conflict (email) do nothing
  `
}

export async function listDealEmails() {
  const sql = await db()
  return sql<{ email: string; created_at: Date }[]>`
    select email, created_at from cb_deal_emails order by created_at desc
  `
}

export async function lockPaidEntries() {
  const sql = await db()
  const { entries } = await adminLedger()
  for (const e of entries) {
    if (!e.paidAt || e.paidCashbackCents !== null) continue
    await sql`
      update cb_entries set paid_rate_bp = ${e.rateBp}, paid_cashback_cents = ${e.cashbackCents}
      where id = ${e.id} and paid_cashback_cents is null
    `
  }
}
