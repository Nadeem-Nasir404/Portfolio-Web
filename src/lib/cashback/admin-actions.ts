"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import { adminLogin, adminLogout, endAllBuyerSessions, randomToken, requireAdmin, sha256 } from "./auth"
import type { AuthState } from "./buyer-actions"
import { buyerRules } from "./config"
import { setBuyerStatus, setEntryPaid, setEntryStatus, setResetToken, updateSettings } from "./data"
import { firstErrors, settingsFields, uuid } from "./schemas"

export type FormState =
  | { status: "idle" }
  | { status: "error"; message: string; fields?: Partial<Record<string, string>> }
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
  refresh()
}

const entryAction = z.object({
  id: uuid,
  action: z.enum(["approve", "reject", "pending", "paid", "unpaid"]),
})

export async function updateEntryAction(formData: FormData) {
  await requireAdmin()
  const parsed = entryAction.parse({ id: formData.get("id"), action: formData.get("action") })
  switch (parsed.action) {
    case "approve":
      await setEntryStatus(parsed.id, "approved")
      break
    case "reject":
      await setEntryStatus(parsed.id, "rejected")
      break
    case "pending":
      await setEntryStatus(parsed.id, "pending")
      break
    case "paid":
      await setEntryPaid(parsed.id, true)
      break
    case "unpaid":
      await setEntryPaid(parsed.id, false)
      break
  }
  refresh()
}

const buyerAction = z.object({ id: uuid, action: z.enum(["approve", "disable", "enable"]) })

export async function updateBuyerAction(formData: FormData) {
  await requireAdmin()
  const parsed = buyerAction.parse({ id: formData.get("id"), action: formData.get("action") })
  if (parsed.action === "disable") {
    await setBuyerStatus(parsed.id, "disabled")
    await endAllBuyerSessions(parsed.id)
  } else {
    await setBuyerStatus(parsed.id, "active")
  }
  refresh()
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

export async function updateSettingsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const parsed = settingsFields.safeParse({
    baseRate: formData.get("baseRate"),
    upgradedRate: formData.get("upgradedRate"),
    threshold: formData.get("threshold") ?? "",
  })
  if (!parsed.success) {
    return { status: "error", message: "Check the values.", fields: firstErrors(parsed.error) }
  }
  await updateSettings(parsed.data)
  refresh()
  return { status: "success", message: "Saved. Every rate is recalculated from the new values.", at: Date.now() }
}
