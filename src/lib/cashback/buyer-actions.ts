"use server"

import { createHash, randomUUID } from "node:crypto"
import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { after } from "next/server"

import { buyerLogout, endAllBuyerSessions, hashPassword, ipKey, randomToken, sha256, startBuyerSession, verifyOrDummy, verifyPassword } from "./auth"
import { buyerRules, uploadRules } from "./config"
import {
  countRecentEntries,
  createBuyer,
  deletePendingEntryOfBuyer,
  getPasswordHash,
  setPasswordHash,
  setResetToken,
  currentBuyer,
  findBuyerForLogin,
  insertEntry,
  orderExists,
  receiptExists,
  resetPassword,
  setPayout,
  setProfile,
  saveStagedRead,
  takeStagedRead,
  takeStaleReads,
  type BuyerEdits,
  type EditableField,
} from "./data"
import { takeHit } from "./db"
import { formatUsd } from "./format"
import { cleanReceipt, extensionFor, ReceiptError } from "./image"
import { readReceipt, type ReceiptRead } from "./receipt-reader"
import { changePasswordFields, email, firstErrors, loginFields, payoutFields, profileFields, resetFields, signupFields, submitFields, type EntryFieldErrors } from "./schemas"
import { pingNewPurchase, pingNewSignup } from "./discord"
import { resetEmailEnabled, sendResetEmail } from "./email"
import { notifyEntryInReview } from "./notify"
import { deleteFile, readFileBytes, saveFile, storageMode } from "./storage"

export type AuthState =
  | { status: "idle" }
  | {
      status: "error"
      message: string
      fields: Partial<Record<string, string>>
    }

function authFail(message: string, fields: Partial<Record<string, string>> = {}): AuthState {
  return { status: "error", message, fields }
}

export async function signupAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signupFields.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
    confirm: formData.get("confirm") ?? "",
  })
  if (!parsed.success) return authFail("Check the highlighted fields.", firstErrors(parsed.error))

  if (!(await takeHit(await ipKey("signup"), buyerRules.maxSignupsPerIpPerDay, 24 * 60)).ok) {
    return authFail("Too many sign-ups from this network today. Try again tomorrow.")
  }

  const id = await createBuyer(parsed.data.name, parsed.data.email, await hashPassword(parsed.data.password))
  if (!id) {
    return authFail("That email already has an account. Sign in instead.", {
      email: "Already registered",
    })
  }
  await startBuyerSession(id)
  after(() => pingNewSignup())
  redirect("/cashback")
}

const RESET_SENT = "If that email exists, a link is on its way."

export type ResetRequestState =
  | { status: "idle" }
  | { status: "sent"; message: string }
  | { status: "error"; message: string }

export async function requestResetAction(_prev: ResetRequestState, formData: FormData): Promise<ResetRequestState> {
  if (!resetEmailEnabled()) return { status: "error", message: "Message Nad for a reset link." }
  const parsed = email.safeParse(formData.get("email") ?? "")
  if (!parsed.success) return { status: "error", message: "Enter a valid email." }
  if (!(await takeHit(await ipKey("reset-ask"), 5, buyerRules.failureWindowMinutes)).ok) {
    return { status: "error", message: `Too many attempts. Try again in ${buyerRules.failureWindowMinutes} minutes.` }
  }
  const found = await findBuyerForLogin(parsed.data)
  if (found) {
    const token = randomToken()
    await setResetToken(found.buyer.id, sha256(token), new Date(Date.now() + buyerRules.resetLinkHours * 3_600_000))
    await sendResetEmail(found.buyer.email, token)
  }
  return { status: "sent", message: RESET_SENT }
}

export async function buyerLoginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginFields.safeParse({
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
  })
  if (!parsed.success) return authFail("Check the highlighted fields.", firstErrors(parsed.error))

  const windowMin = buyerRules.failureWindowMinutes
  const tooMany = `Too many attempts. Try again in ${windowMin} minutes.`
  const byIp = await takeHit(await ipKey("buyer-fail"), buyerRules.maxFailures, windowMin)
  if (!byIp.ok) return authFail(tooMany)
  const byEmail = await takeHit(`buyer-fail:${sha256(parsed.data.email)}`, buyerRules.maxFailures, windowMin)
  if (!byEmail.ok) return authFail(tooMany)

  const found = await findBuyerForLogin(parsed.data.email)
  const ok = await verifyOrDummy(parsed.data.password, found?.passwordHash ?? null)
  if (!found || !ok) return authFail("Email or password is wrong.")
  await byIp.release()
  await byEmail.release()
  if (found.buyer.status === "disabled") return authFail("This account is turned off. Contact Nad.")
  await startBuyerSession(found.buyer.id)
  redirect("/cashback")
}

export async function buyerLogoutAction() {
  await buyerLogout()
  redirect("/cashback/login")
}

export async function resetPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = resetFields.safeParse({
    token: formData.get("token") ?? "",
    password: formData.get("password") ?? "",
    confirm: formData.get("confirm") ?? "",
  })
  if (!parsed.success) return authFail("Check the highlighted fields.", firstErrors(parsed.error))
  const buyerId = await resetPassword(sha256(parsed.data.token), await hashPassword(parsed.data.password))
  if (!buyerId) return authFail("This reset link has expired or was already used. Ask Nad for a new one.")
  await endAllBuyerSessions(buyerId)
  await startBuyerSession(buyerId)
  redirect("/cashback")
}

export type SubmitState =
  | { status: "idle" }
  | { status: "error"; message: string; fields: EntryFieldErrors }
  | { status: "success"; message: string; at: number }

function fail(message: string, fields: EntryFieldErrors = {}): SubmitState {
  return { status: "error", message, fields }
}

export type ReadState = { status: "error"; message: string } | { status: "read"; readId: string; read: ReceiptRead }

/**
 * Step 1: take the uploaded receipt, strip its metadata, store it, and read it with AI.
 * The result is kept server-side so the submit step can't fake what the AI read.
 */
export async function readReceiptAction(formData: FormData): Promise<ReadState> {
  const buyer = await currentBuyer()
  if (!buyer) return { status: "error", message: "Your session ended. Sign in again." }
  if (buyer.status !== "active")
    return {
      status: "error",
      message: "Your account is waiting for approval.",
    }

  if (!(await takeHit(`read:${buyer.id}`, uploadRules.maxReadsPerDay, 24 * 60)).ok) {
    return {
      status: "error",
      message: "That's a lot of receipts for one day. Try again tomorrow.",
    }
  }

  for (const stale of await takeStaleReads(buyer.id)) await deleteFile(stale)

  // Get the raw upload: a direct-to-Blob upload in production, or the file itself locally.
  let raw: Uint8Array | null = null
  let incomingPath: string | null = null
  if (storageMode() === "blob") {
    const pathname = String(formData.get("receiptPath") ?? "")
    if (!pathname.startsWith(`incoming/${buyer.id}/`) || pathname.includes("..") || pathname.length > 200) {
      return { status: "error", message: "Attach a receipt screenshot." }
    }
    incomingPath = pathname
    raw = await readFileBytes(pathname)
  } else {
    const file = formData.get("receipt")
    if (file instanceof File && file.size > 0) {
      if (file.size > uploadRules.maxBytes) return { status: "error", message: "The file is over 5 MB." }
      raw = new Uint8Array(await file.arrayBuffer())
    }
  }
  if (!raw) return { status: "error", message: "Attach a receipt screenshot." }

  let clean
  try {
    clean = await cleanReceipt(raw)
  } catch (error) {
    if (incomingPath) await deleteFile(incomingPath)
    return {
      status: "error",
      message: error instanceof ReceiptError ? error.message : "Upload failed. Try again.",
    }
  }
  if (incomingPath) await deleteFile(incomingPath)

  const receiptHash = createHash("sha256").update(clean.bytes).digest("hex")
  if (await receiptExists(receiptHash)) return { status: "error", message: "That receipt was already submitted." }

  const id = randomUUID()
  const receiptPath = `receipts/${buyer.id}/${id}.${extensionFor[clean.type]}`
  await saveFile(receiptPath, clean.bytes, clean.type)
  const read = await readReceipt(clean.bytes)
  await saveStagedRead({
    id,
    buyerId: buyer.id,
    receiptPath,
    receiptType: clean.type,
    receiptHash,
    aiRead: read,
  })
  return { status: "read", readId: id, read }
}

/** Step 2: the buyer confirms the date (and optionally fixes fields), and the entry goes to review. */
export async function submitEntry(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  const buyer = await currentBuyer()
  if (!buyer) return fail("Your session ended. Sign in again.")
  if (buyer.status !== "active") return fail("Your account is waiting for approval.")

  const parsed = submitFields.safeParse({
    readId: formData.get("readId") ?? "",
    purchaseDate: formData.get("purchaseDate") ?? "",
    firm: formData.get("firm") ?? "",
    accountSize: formData.get("accountSize") ?? "",
    amountPaid: formData.get("amountPaid") ?? "",
    orderId: formData.get("orderId") ?? "",
  })
  if (!parsed.success) return fail("Check the highlighted fields.", firstErrors(parsed.error))
  const f = parsed.data

  if ((await countRecentEntries(buyer.id)) >= uploadRules.maxEntriesPerDay) {
    return fail(`You can submit up to ${uploadRules.maxEntriesPerDay} receipts a day. Try again tomorrow.`)
  }

  const staged = await takeStagedRead(f.readId, buyer.id)
  if (!staged)
    return fail("Add your receipt again, that upload expired.", {
      receipt: "Add the receipt again",
    })
  const ai = staged.aiRead

  const final = {
    purchaseDate: f.purchaseDate,
    firm: f.firm ?? ai?.firm ?? "",
    accountSizeCents: f.accountSize ?? ai?.accountSizeCents ?? 0,
    amountPaidCents: f.amountPaid ?? ai?.amountPaidCents ?? 0,
    orderId: f.orderId ?? ai?.orderId ?? "",
  }

  // Note every field where the buyer's value differs from what the AI read.
  const edits: BuyerEdits = {}
  if (ai?.status === "read") {
    const pairs: [EditableField, string | number | null, string | number][] = [
      ["purchaseDate", ai.purchaseDate, final.purchaseDate],
      ["firm", ai.firm, final.firm],
      ["accountSizeCents", ai.accountSizeCents, final.accountSizeCents],
      ["amountPaidCents", ai.amountPaidCents, final.amountPaidCents],
      ["orderId", ai.orderId, final.orderId],
    ]
    for (const [field, read, sent] of pairs) {
      if (read !== null && String(read).toLowerCase() !== String(sent).toLowerCase()) edits[field] = read
    }
  }

  const restage = () => saveStagedRead({ ...staged, buyerId: buyer.id })
  if (!(final.amountPaidCents > 0)) {
    await restage()
    return fail("Enter the amount you paid.", { amountPaid: "Enter the amount paid" })
  }
  if (final.firm && final.orderId && (await orderExists(final.firm, final.orderId))) {
    await restage()
    return fail("That order was already submitted.", {
      orderId: "Already submitted",
    })
  }

  try {
    await insertEntry({
      id: staged.id,
      buyerId: buyer.id,
      receiptPath: staged.receiptPath,
      receiptType: staged.receiptType,
      receiptHash: staged.receiptHash,
      ...final,
      aiRead: ai,
      buyerEdits: Object.keys(edits).length ? edits : null,
    })
  } catch (error) {
    if (String(error).includes("cb_entries_receipt_key")) {
      await deleteFile(staged.receiptPath)
      return fail("That receipt was already submitted.", { receipt: "Already submitted" })
    }
    if (String(error).includes("cb_entries_order_key")) {
      await restage()
      return fail("That order was already submitted.", {
        orderId: "Already submitted",
      })
    }
    throw error
  }

  after(() => pingNewPurchase(final.firm, formatUsd(final.amountPaidCents)))
  after(() => notifyEntryInReview(buyer, final))
  refresh()
  return {
    status: "success",
    message: "Sent for review. It shows as pending until Nad approves it.",
    at: Date.now(),
  }
}

export type PayoutState =
  | { status: "idle" }
  | { status: "error"; message: string; fields: Partial<Record<string, string>> }
  | { status: "success"; message: string }

export async function savePayoutAction(_prev: PayoutState, formData: FormData): Promise<PayoutState> {
  const buyer = await currentBuyer()
  if (!buyer) return { status: "error", message: "Your session ended. Sign in again.", fields: {} }
  const parsed = payoutFields.safeParse({
    network: formData.get("network") ?? "",
    address: formData.get("address") ?? "",
  })
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields.", fields: firstErrors(parsed.error) }
  }
  await setPayout(buyer.id, parsed.data.network, parsed.data.address)
  refresh()
  return { status: "success", message: "Wallet saved." }
}

export async function saveProfileAction(_prev: PayoutState, formData: FormData): Promise<PayoutState> {
  const buyer = await currentBuyer()
  if (!buyer) return { status: "error", message: "Your session ended. Sign in again.", fields: {} }
  const parsed = profileFields.safeParse({
    username: formData.get("username") ?? "",
    xHandle: formData.get("xHandle") ?? "",
  })
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields.", fields: firstErrors(parsed.error) }
  }
  if (!(await setProfile(buyer.id, parsed.data.username, parsed.data.xHandle))) {
    return { status: "error", message: "That username is taken.", fields: { username: "Already taken" } }
  }
  refresh()
  return { status: "success", message: "Profile saved." }
}

/** The buyer withdraws one of their purchases while it is still waiting for review. */
export async function cancelEntryAction(formData: FormData): Promise<{ ok: boolean; message: string }> {
  const buyer = await currentBuyer()
  if (!buyer) return { ok: false, message: "Your session ended. Sign in again." }
  const id = String(formData.get("id") ?? "")
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: "Unknown purchase." }
  const receipt = await deletePendingEntryOfBuyer(buyer.id, id)
  if (!receipt) return { ok: false, message: "Only a purchase that is still in review can be removed." }
  await deleteFile(receipt)
  refresh()
  return { ok: true, message: "Purchase removed. You can add it again." }
}

export type PasswordState = { status: "idle" } | { status: "error" | "success"; message: string; fields?: Partial<Record<string, string>> }

/** Changes the password of the signed-in buyer. Every other device is signed out. */
export async function changePasswordAction(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const buyer = await currentBuyer()
  if (!buyer) return { status: "error", message: "Your session ended. Sign in again." }
  if (!(await takeHit(`pw:${buyer.id}`, buyerRules.maxFailures, buyerRules.failureWindowMinutes)).ok) {
    return { status: "error", message: `Too many tries. Try again in ${buyerRules.failureWindowMinutes} minutes.` }
  }
  const parsed = changePasswordFields.safeParse({
    current: formData.get("current") ?? "",
    password: formData.get("password") ?? "",
    confirm: formData.get("confirm") ?? "",
  })
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: firstErrors(parsed.error) }
  const stored = await getPasswordHash(buyer.id)
  if (!stored || !(await verifyPassword(parsed.data.current, stored))) {
    return { status: "error", message: "That current password isn't right.", fields: { current: "Not right" } }
  }
  await setPasswordHash(buyer.id, await hashPassword(parsed.data.password))
  await endAllBuyerSessions(buyer.id)
  await startBuyerSession(buyer.id)
  return { status: "success", message: "Password changed. Other devices are signed out." }
}
