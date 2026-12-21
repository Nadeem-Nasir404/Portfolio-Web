import { z } from "zod"

import { buyerRules, EARLIEST_PURCHASE_DATE, payoutNetworks } from "./config"

const dollars = (max: number, label: string) =>
  z
    .string()
    .trim()
    .transform((v) => v.replace(/[$,\s]/g, ""))
    .pipe(
      z
        .string()
        .regex(/^\d+(\.\d{1,2})?$/, `Enter ${label} as a number, like 99.50`)
        .transform((v) => Math.round(Number(v) * 100))
        .pipe(
          z
            .number()
            .int()
            .positive(`${label[0].toUpperCase()}${label.slice(1)} must be more than 0`)
            .max(max * 100, `${label[0].toUpperCase()}${label.slice(1)} looks too high`),
        ),
    )

function isRealDate(v: string) {
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}

export const purchaseDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the purchase date")
  .refine(isRealDate, "Pick a real date")
  .refine((v) => v >= EARLIEST_PURCHASE_DATE, "Purchases before 1 Sep 2026 don't count")
  .refine((v) => {
    // Allow one day ahead for buyers in time zones ahead of UTC.
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
    return v <= tomorrow
  }, "The date can't be in the future")

export const entryFields = z.object({
  purchaseDate,
  firm: z.string().trim().min(1, "Enter the firm").max(80, "Firm name is too long"),
  accountSize: dollars(10_000_000, "account size"),
  amountPaid: dollars(100_000, "amount paid"),
  orderId: z
    .string()
    .trim()
    // Optional: the buyer form and the admin edit both allow an empty order ID.
    .max(100, "Order ID is too long")
    .regex(/^[\x20-\x7E]+$/, "Order ID has characters we can't read"),
})

/** Empty strings mean "leave it to the AI read or the admin". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), schema.optional())

/** Buyer submission: only the date is required, the rest comes from the receipt. */
export const submitFields = z.object({
  readId: z.uuid("Add your receipt first"),
  purchaseDate,
  firm: optional(entryFields.shape.firm),
  accountSize: optional(entryFields.shape.accountSize),
  amountPaid: optional(entryFields.shape.amountPaid),
  orderId: optional(entryFields.shape.orderId),
})

export type EntryFieldErrors = Partial<Record<keyof z.input<typeof entryFields> | "receipt" | "readId", string>>

export const uuid = z.uuid()

export const payoutFields = z.object({
  network: z.enum(payoutNetworks, "Pick the network"),
  address: z
    .string()
    .trim()
    .regex(/^0x[0-9a-fA-F]{40}$/, "Enter a wallet address: 0x followed by 40 characters"),
})

const percentBp = z
  .string()
  .trim()
  .regex(/^\d{1,3}(\.\d{1,2})?$/, "Enter a percent")
  .transform((v) => Math.round(Number(v) * 100))
  .pipe(z.number().max(10_000, "Can't be over 100"))

export const firmRate = z.object({ firstBp: percentBp, repeatBp: percentBp })

/** A buyer's own rate. Empty means "use the firm rates". */
export const customRate = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  percentBp.nullable(),
)

export const profileFields = z.object({
  username: z.preprocess(
    (v) => (typeof v === "string" && v.trim() ? v.trim().replace(/^@/, "").toLowerCase() : null),
    z
      .string()
      .regex(/^[a-z0-9_]{3,20}$/, "Use 3 to 20 letters, numbers or _")
      .nullable(),
  ),
  xHandle: z.preprocess(
    (v) => (typeof v === "string" && v.trim() ? v.trim().replace(/^@/, "") : null),
    z
      .string()
      .regex(/^[A-Za-z0-9_]{1,15}$/, "Enter your X handle, up to 15 letters, numbers or _")
      .nullable(),
  ),
})

export const buyerName = z.string().trim().min(1, "Enter a name").max(80, "Name is too long")

export function firstErrors<T extends string>(error: z.ZodError): Partial<Record<T, string>> {
  const out: Partial<Record<T, string>> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form") as T
    if (!out[key]) out[key] = issue.message
  }
  return out
}

export const email = z.string().trim().toLowerCase().max(200, "Email is too long").pipe(z.email("Enter a valid email"))

export const newPassword = z
  .string()
  .min(buyerRules.minPasswordLength, `Use at least ${buyerRules.minPasswordLength} characters`)
  .max(200, "Password is too long")

export const signupFields = z
  .object({
    name: buyerName,
    email,
    password: newPassword,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords don't match",
  })

export const loginFields = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(200),
})

export const resetFields = z
  .object({
    token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
    password: newPassword,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords don't match",
  })

export const changePasswordFields = z
  .object({
    current: z.string().min(1, "Enter your current password").max(200),
    password: newPassword,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords don't match",
  })
