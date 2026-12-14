"use server"

import { randomUUID } from "node:crypto"
import { refresh } from "next/cache"
import { redirect } from "next/navigation"

import {
  buyerLogout,
  endAllBuyerSessions,
  hashPassword,
  ipKey,
  sha256,
  startBuyerSession,
  verifyOrDummy,
} from "./auth"
import { buyerRules, uploadRules } from "./config"
import {
  countRecentEntries,
  createBuyer,
  currentBuyer,
  findBuyerForLogin,
  insertEntry,
  orderExists,
  resetPassword,
} from "./data"
import { recordHit, underLimit } from "./db"
import { cleanReceipt, extensionFor, ReceiptError } from "./image"
import { entryFields, firstErrors, loginFields, resetFields, signupFields, type EntryFieldErrors } from "./schemas"
import { deleteFile, readFileBytes, saveFile, storageMode } from "./storage"

export type AuthState = { status: "idle" } | { status: "error"; message: string; fields: Partial<Record<string, string>> }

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

  const key = await ipKey("signup")
  if (!(await underLimit(key, buyerRules.maxSignupsPerIpPerDay, 24 * 60))) {
    return authFail("Too many sign-ups from this network today. Try again tomorrow.")
  }
  await recordHit(key)

  const id = await createBuyer(parsed.data.name, parsed.data.email, await hashPassword(parsed.data.password))
  if (!id) {
    return authFail("That email already has an account. Sign in instead.", { email: "Already registered" })
  }
  await startBuyerSession(id)
  redirect("/cashback")
}

export async function buyerLoginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginFields.safeParse({
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
  })
  if (!parsed.success) return authFail("Check the highlighted fields.", firstErrors(parsed.error))

  const windowMin = buyerRules.failureWindowMinutes
  const ipFail = await ipKey("buyer-fail")
  const emailFail = `buyer-fail:${sha256(parsed.data.email)}`
  if (
    !(await underLimit(ipFail, buyerRules.maxFailures, windowMin)) ||
    !(await underLimit(emailFail, buyerRules.maxFailures, windowMin))
  ) {
    return authFail(`Too many attempts. Try again in ${windowMin} minutes.`)
  }

  const found = await findBuyerForLogin(parsed.data.email)
  const ok = await verifyOrDummy(parsed.data.password, found?.passwordHash ?? null)
  if (!found || !ok) {
    await recordHit(ipFail)
    await recordHit(emailFail)
    return authFail("Email or password is wrong.")
  }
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

export async function submitEntry(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  const buyer = await currentBuyer()
  if (!buyer) return fail("Your session ended. Sign in again.")
  if (buyer.status !== "active") return fail("Your account is waiting for approval.")

  const parsed = entryFields.safeParse({
    purchaseDate: formData.get("purchaseDate") ?? "",
    firm: formData.get("firm") ?? "",
    accountSize: formData.get("accountSize") ?? "",
    amountPaid: formData.get("amountPaid") ?? "",
    orderId: formData.get("orderId") ?? "",
  })
  if (!parsed.success) return fail("Check the highlighted fields.", firstErrors(parsed.error))
  const fields = parsed.data

  if ((await countRecentEntries(buyer.id)) >= uploadRules.maxEntriesPerDay) {
    return fail(`You can submit up to ${uploadRules.maxEntriesPerDay} receipts a day. Try again tomorrow.`)
  }
  if (await orderExists(fields.firm, fields.orderId)) {
    return fail("That order ID was already submitted.", { orderId: "Already submitted" })
  }

  // Get the raw upload: a direct-to-Blob upload in production, or the file itself locally.
  let raw: Uint8Array | null = null
  let incomingPath: string | null = null
  if (storageMode() === "blob") {
    const pathname = String(formData.get("receiptPath") ?? "")
    if (!pathname.startsWith(`incoming/${buyer.id}/`) || pathname.includes("..") || pathname.length > 200) {
      return fail("Attach a receipt screenshot.", { receipt: "Attach a receipt" })
    }
    incomingPath = pathname
    raw = await readFileBytes(pathname)
  } else {
    const file = formData.get("receipt")
    if (file instanceof File && file.size > 0) {
      if (file.size > uploadRules.maxBytes) return fail("The file is over 5 MB.", { receipt: "Max 5 MB" })
      raw = new Uint8Array(await file.arrayBuffer())
    }
  }
  if (!raw) return fail("Attach a receipt screenshot.", { receipt: "Attach a receipt" })

  let clean
  try {
    clean = await cleanReceipt(raw)
  } catch (error) {
    if (incomingPath) await deleteFile(incomingPath)
    const message = error instanceof ReceiptError ? error.message : "Upload failed. Try again."
    return fail(message, { receipt: message })
  }

  const id = randomUUID()
  const receiptPath = `receipts/${buyer.id}/${id}.${extensionFor[clean.type]}`
  await saveFile(receiptPath, clean.bytes, clean.type)
  if (incomingPath) await deleteFile(incomingPath)

  try {
    await insertEntry({ id, buyerId: buyer.id, receiptPath, receiptType: clean.type, ...toCents(fields) })
  } catch (error) {
    await deleteFile(receiptPath)
    if (String(error).includes("cb_entries_order_idx")) {
      return fail("That order ID was already submitted.", { orderId: "Already submitted" })
    }
    throw error
  }

  refresh()
  return { status: "success", message: "Receipt received. It shows as pending until it's reviewed.", at: Date.now() }
}

function toCents(f: {
  purchaseDate: string
  firm: string
  accountSize: number
  amountPaid: number
  orderId: string
}) {
  return {
    purchaseDate: f.purchaseDate,
    firm: f.firm,
    accountSizeCents: f.accountSize,
    amountPaidCents: f.amountPaid,
    orderId: f.orderId,
  }
}
