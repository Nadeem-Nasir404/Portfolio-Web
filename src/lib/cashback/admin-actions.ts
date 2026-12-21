"use server"

import { refresh, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { after } from "next/server"
import { z } from "zod"

import { firms } from "@/content/site"

import { adminLogin, adminLogout, endAllBuyerSessions, randomToken, requireAdmin, sha256 } from "./auth"
import type { AuthState } from "./buyer-actions"
import { buyerRules } from "./config"
import { FIRM_RATES_TAG } from "./public-rates"
import {
  deleteEntry,
  getBuyer,
  getEntry,
  listEntriesForBuyer,
  lockPaidEntries,
  missingDetails,
  orderExistsExcept,
  setBuyerNote,
  setBuyerRate,
  setBuyerStatus,
  setEntryNote,
  setEntriesPaid,
  setEntryRead,
  setEntryPaid,
  setEntryStatus,
  setResetToken,
  updateEntryDetails,
  updateFirmRates,
} from "./data"
import { notifyAccountApproved, notifyEntriesApproved, notifyEntryApproved } from "./notify"
import { customRate, entryFields, firmRate, firstErrors, uuid } from "./schemas"
import { formatPayoutTx, parseTxHash } from "./payout"
import { readReceipt } from "./receipt-reader"
import { deleteFile, readFileBytes } from "./storage"

export type FormState =
  | { status: "idle" }
  | {
      status: "error"
      message: string
      fields?: Partial<Record<string, string>>
    }
  | { status: "success"; message: string; token?: string; at: number }

export async function adminLoginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = z.string().min(1).max(200).safeParse(formData.get("password"))
  if (!password.success) return { status: "error", message: "Enter the password.", fields: {} }
  const result = await adminLogin(password.data)
  if (!result.ok) return { status: "error", message: result.error, fields: {} }
  refresh()
  return { status: "idle" }
}

export async function adminLogoutAction() {
  await adminLogout()
  // Back to the sign-in form from any admin page, not a blank sub-page.
  redirect("/cashback/admin")
}

const entryAction = z.object({
  id: uuid,
  action: z.enum(["approve", "reject", "pending", "paid", "unpaid", "delete"]),
})

export type BulkResult = { done: number; skipped: number; message: string }

export async function bulkEntryAction(formData: FormData): Promise<BulkResult> {
  await requireAdmin()
  const action = z.enum(["approve", "reject", "paid"]).parse(formData.get("action"))
  const reason = z.string().trim().max(500).safeParse(formData.get("reason") ?? "")
  const ids = formData.getAll("id").map(String).filter((id) => uuid.safeParse(id).success)
  await lockPaidEntries()
  const newlyApproved: string[] = []
  let done = 0
  if (action === "paid") {
    done = await setEntriesPaid(ids)
  } else {
    for (const id of ids) {
      const entry = await getEntry(id)
      if (!entry || entry.paidAt) continue
      if (action === "approve") {
        if (missingDetails(entry).length) continue
        await setEntryStatus(id, "approved")
        if (entry.status !== "approved") newlyApproved.push(id)
      } else {
        await setEntryStatus(id, "rejected", reason.success && reason.data ? reason.data : null)
      }
      done += 1
    }
  }
  if (newlyApproved.length) after(() => notifyEntriesApproved(newlyApproved))
  refresh()
  const skipped = ids.length - done
  const verb = action === "approve" ? "Approved" : action === "reject" ? "Rejected" : "Marked paid"
  const why =
    action === "approve"
      ? "paid already or missing the firm or amount"
      : action === "paid"
        ? "not approved or paid already"
        : "paid already"
  return {
    done,
    skipped,
    message: `${verb} ${done} of ${ids.length}.${skipped ? ` ${skipped} skipped: ${why}.` : ""}`,
  }
}

/** Marks every approved, unpaid entry of one buyer as paid. */
export async function markBuyerPaidAction(formData: FormData): Promise<BulkResult> {
  await requireAdmin()
  const id = uuid.parse(formData.get("id"))
  const rawTx = String(formData.get("tx") ?? "").trim()
  const hash = rawTx ? parseTxHash(rawTx) : null
  if (rawTx && !hash) return { done: 0, skipped: 0, message: "That isn't a transaction hash. Paste the 0x… hash or the explorer link." }
  const buyer = await getBuyer(id)
  await lockPaidEntries()
  const ids = (await listEntriesForBuyer(id)).filter((e) => e.status === "approved" && !e.paidAt).map((e) => e.id)
  const done = await setEntriesPaid(ids, hash ? formatPayoutTx(buyer?.payoutNetwork ?? null, hash) : null)
  refresh()
  return { done, skipped: ids.length - done, message: done ? `Marked ${done} ${done === 1 ? "purchase" : "purchases"} paid.` : "Nothing to mark paid." }
}

export async function updateEntryAction(formData: FormData) {
  await requireAdmin()
  const parsed = entryAction.parse({
    id: formData.get("id"),
    action: formData.get("action"),
  })
  await lockPaidEntries()
  switch (parsed.action) {
    case "approve": {
      // Approving needs the firm, amount and order ID, read or filled in.
      const entry = await getEntry(parsed.id)
      if (!entry || missingDetails(entry).length) return
      await setEntryStatus(parsed.id, "approved")
      if (entry.status !== "approved") after(() => notifyEntryApproved(parsed.id))
      break
    }
    case "reject": {
      const reason = z.string().trim().max(500).safeParse(formData.get("reason") ?? "")
      await setEntryStatus(parsed.id, "rejected", reason.success && reason.data ? reason.data : null)
      break
    }
    case "pending":
      await setEntryStatus(parsed.id, "pending")
      break
    case "paid":
      await setEntryPaid(parsed.id, true)
      break
    case "unpaid":
      await setEntryPaid(parsed.id, false)
      break
    case "delete": {
      const receipt = await deleteEntry(parsed.id)
      if (receipt) await deleteFile(receipt)
      break
    }
  }
  refresh()
}

/** Fix or fill in the details the AI read from a receipt. */
export async function updateEntryDetailsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const id = uuid.safeParse(formData.get("id"))
  if (!id.success) return { status: "error", message: "That entry no longer exists." }
  const parsed = entryFields.safeParse({
    purchaseDate: formData.get("purchaseDate") ?? "",
    firm: formData.get("firm") ?? "",
    accountSize: formData.get("accountSize") ?? "",
    amountPaid: formData.get("amountPaid") ?? "",
    orderId: formData.get("orderId") ?? "",
  })
  if (!parsed.success)
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fields: firstErrors(parsed.error),
    }
  const d = parsed.data
  if ((await getEntry(id.data))?.paidAt) {
    return { status: "error", message: "This entry is paid. Undo paid before editing it." }
  }
  await lockPaidEntries()
  if (d.orderId && (await orderExistsExcept(d.firm, d.orderId, id.data))) {
    return {
      status: "error",
      message: "Another entry already has that order ID.",
      fields: { orderId: "Already used" },
    }
  }
  await updateEntryDetails(id.data, {
    purchaseDate: d.purchaseDate,
    firm: d.firm,
    accountSizeCents: d.accountSize,
    amountPaidCents: d.amountPaid,
    orderId: d.orderId,
  })
  refresh()
  return { status: "success", message: "Saved.", at: Date.now() }
}

const buyerAction = z.object({
  id: uuid,
  action: z.enum(["approve", "disable", "enable"]),
})

export async function updateBuyerAction(formData: FormData) {
  await requireAdmin()
  const parsed = buyerAction.parse({
    id: formData.get("id"),
    action: formData.get("action"),
  })
  if (parsed.action === "disable") {
    await setBuyerStatus(parsed.id, "disabled")
    await endAllBuyerSessions(parsed.id)
  } else {
    // Only a first approval gets the welcome email, not turning a disabled account back on.
    const before = await getBuyer(parsed.id)
    await setBuyerStatus(parsed.id, "active")
    if (before?.status === "pending") after(() => notifyAccountApproved(parsed.id))
  }
  refresh()
}

/**
 * Sets a buyer's own first-buy and later-buy rates at one firm, or removes them with the
 * "remove" button. An empty later-buy rate means the same as the first-buy rate.
 * Unpaid entries are recalculated. Paid entries keep the rate they were paid at.
 */
export async function setBuyerRateAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const id = uuid.safeParse(formData.get("id"))
  if (!id.success) return { status: "error", message: "Unknown buyer." }
  const firm = firms.find((f) => f.id === formData.get("firm"))
  if (!firm) return { status: "error", message: "Pick a firm." }
  let rate: { firstBp: number; repeatBp: number } | null = null
  if (formData.get("intent") !== "remove") {
    const first = customRate.safeParse(formData.get("first") ?? "")
    if (!first.success) return { status: "error", message: `First buy: ${first.error.issues[0].message}` }
    if (first.data === null) return { status: "error", message: "Enter the first-buy percent." }
    const repeat = customRate.safeParse(formData.get("repeat") ?? "")
    if (!repeat.success) return { status: "error", message: `Later buys: ${repeat.error.issues[0].message}` }
    rate = { firstBp: first.data, repeatBp: repeat.data ?? first.data }
  }
  await lockPaidEntries()
  await setBuyerRate(id.data, firm.id, rate)
  refresh()
  return {
    status: "success",
    message:
      rate === null
        ? `${firm.name} is back on the normal rates.`
        : `Saved for ${firm.name}. Unpaid entries are recalculated.`,
    at: Date.now(),
  }
}

/** Makes a one-time password reset link for a buyer. Only its hash is stored. */
export async function resetLinkAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const id = uuid.safeParse(formData.get("id"))
  if (!id.success) return { status: "error", message: "Unknown buyer." }
  const token = randomToken()
  await setResetToken(id.data, sha256(token), new Date(Date.now() + buyerRules.resetLinkHours * 3_600_000))
  return {
    status: "success",
    message: `Link works once and expires in ${buyerRules.resetLinkHours} hours.`,
    token,
    at: Date.now(),
  }
}

const noteText = z.string().trim().max(2000)

export async function saveEntryNoteAction(formData: FormData) {
  await requireAdmin()
  const id = uuid.safeParse(formData.get("id"))
  const note = noteText.safeParse(formData.get("note") ?? "")
  if (!id.success || !note.success) return
  await setEntryNote(id.data, note.data || null)
  refresh()
}

export async function saveBuyerNoteAction(formData: FormData) {
  await requireAdmin()
  const id = uuid.safeParse(formData.get("id"))
  const note = noteText.safeParse(formData.get("note") ?? "")
  if (!id.success || !note.success) return
  await setBuyerNote(id.data, note.data || null)
  refresh()
}

export async function updateSettingsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const rates = []
  const fields: Record<string, string> = {}
  for (const { id } of firms) {
    const parsed = firmRate.safeParse({
      firstBp: formData.get(`first:${id}`) ?? "",
      repeatBp: formData.get(`repeat:${id}`) ?? "",
    })
    if (parsed.success) rates.push({ firmId: id, ...parsed.data })
    else fields[id] = parsed.error.issues[0].message
  }
  if (Object.keys(fields).length) return { status: "error", message: "Check the highlighted firms.", fields }
  await lockPaidEntries()
  await updateFirmRates(rates)
  // Firm pages and True cost read the same rates through a cache; show the new ones at once.
  updateTag(FIRM_RATES_TAG)
  refresh()
  return {
    status: "success",
    message: "Saved. Unpaid entries are recalculated. Paid ones don't change.",
    at: Date.now(),
  }
}

/** Reads an entry's receipt again, for receipts the AI couldn't read the first time. */
export async function rereadReceiptAction(formData: FormData): Promise<{ ok: boolean; message: string }> {
  await requireAdmin()
  const id = uuid.safeParse(formData.get("id"))
  if (!id.success) return { ok: false, message: "Unknown entry." }
  const entry = await getEntry(id.data)
  if (!entry) return { ok: false, message: "Entry not found." }
  const bytes = await readFileBytes(entry.receiptPath)
  if (!bytes) return { ok: false, message: "The receipt file is missing." }
  const read = await readReceipt(bytes)
  await setEntryRead(entry.id, read)
  refresh()
  return read.status === "read"
    ? { ok: true, message: "Receipt read. Check the flags against the entry." }
    : { ok: false, message: read.note ?? "The AI still couldn't read it." }
}
