import { formatDate, formatUsd } from "./format.ts"
import { firmKey } from "./rates.ts"

/** What the buyer typed, with money in cents. Empty fields are null or "". */
export type Entered = {
  firm: string
  accountSizeCents: number | null
  amountPaidCents: number | null
  purchaseDate: string
  orderId: string
}

/** The parts of a scan this file looks at. Matches ReceiptRead. */
export type Scan = {
  status: "read" | "failed" | "off"
  firm: string | null
  accountSizeCents: number | null
  amountPaidCents: number | null
  purchaseDate: string | null
  orderId: string | null
  codeSeen: boolean | null
  codeOnReceipt: string | null
}

export type CheckField = "firm" | "accountSize" | "amountPaid" | "purchaseDate" | "orderId"

export type CheckRow = { field: CheckField; label: string; entered: string; read: string; match: boolean }

/** Parses "149", "$1,049.50" or "149.5" into cents. Null when it isn't a plain amount. */
export function toCents(text: string) {
  const clean = text.replace(/[$,\s]/g, "")
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null
  return Math.round(Number(clean) * 100)
}

/** Fields the buyer left empty and the scan did read, as form text. */
export function fillFrom(entered: Entered, scan: Scan) {
  const patch: Partial<Record<CheckField, string>> = {}
  if (scan.status !== "read") return patch
  if (!entered.firm.trim() && scan.firm) patch.firm = scan.firm
  if (entered.accountSizeCents === null && scan.accountSizeCents !== null) patch.accountSize = String(scan.accountSizeCents / 100)
  if (entered.amountPaidCents === null && scan.amountPaidCents !== null) patch.amountPaid = String(scan.amountPaidCents / 100)
  if (!entered.orderId.trim() && scan.orderId) patch.orderId = scan.orderId
  return patch
}

/** One row for every field both the buyer and the scan filled in. A mismatch is a flag, never a block. */
export function checkReceipt(entered: Entered, scan: Scan): CheckRow[] {
  if (scan.status !== "read") return []
  const rows: CheckRow[] = []
  if (entered.firm.trim() && scan.firm) {
    rows.push({ field: "firm", label: "Firm", entered: entered.firm.trim(), read: scan.firm, match: firmKey(entered.firm) === firmKey(scan.firm) })
  }
  if (entered.accountSizeCents !== null && scan.accountSizeCents !== null) {
    rows.push({
      field: "accountSize",
      label: "Account size",
      entered: formatUsd(entered.accountSizeCents),
      read: formatUsd(scan.accountSizeCents),
      match: entered.accountSizeCents === scan.accountSizeCents,
    })
  }
  if (entered.amountPaidCents !== null && scan.amountPaidCents !== null) {
    rows.push({
      field: "amountPaid",
      label: "Total paid",
      entered: formatUsd(entered.amountPaidCents),
      read: formatUsd(scan.amountPaidCents),
      match: entered.amountPaidCents === scan.amountPaidCents,
    })
  }
  if (entered.purchaseDate && scan.purchaseDate) {
    rows.push({
      field: "purchaseDate",
      label: "Date",
      entered: formatDate(entered.purchaseDate),
      read: formatDate(scan.purchaseDate),
      match: entered.purchaseDate === scan.purchaseDate,
    })
  }
  if (entered.orderId.trim() && scan.orderId) {
    rows.push({
      field: "orderId",
      label: "Order ID",
      entered: entered.orderId.trim(),
      read: scan.orderId,
      match: entered.orderId.trim().toLowerCase() === scan.orderId.toLowerCase(),
    })
  }
  return rows
}
