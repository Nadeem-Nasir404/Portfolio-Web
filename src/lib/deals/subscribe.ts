"use server"

import { z } from "zod"

import { clientIp } from "@/lib/cashback/auth"
import { addDealEmail } from "@/lib/cashback/data"
import { takeHit } from "@/lib/cashback/db"

const email = z.string().trim().email().max(200)

export async function subscribeDeals(formData: FormData) {
  const parsed = email.safeParse(formData.get("email"))
  if (!parsed.success) return { ok: false as const, message: "Enter a valid email." }
  const hit = await takeHit(`deals-email:${await clientIp()}`, 8, 60)
  if (!hit.ok) return { ok: false as const, message: "Too many tries. Wait an hour and try again." }
  await addDealEmail(parsed.data)
  return { ok: true as const, message: "You're on the list." }
}
