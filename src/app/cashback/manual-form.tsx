"use client"

import { upload } from "@vercel/blob/client"
import { AnimatePresence, motion } from "framer-motion"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  ImageUpIcon,
  Loader2Icon,
  ScanTextIcon,
  SendIcon,
  StarIcon,
  XIcon,
} from "lucide-react"
import { useActionState, useEffect, useId, useMemo, useRef, useState, startTransition } from "react"

import { Modal } from "@/components/modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { readReceiptAction, submitEntry, type SubmitState } from "@/lib/cashback/buyer-actions"
import { EARLIEST_PURCHASE_DATE } from "@/lib/cashback/config"
import type { ReceiptRead } from "@/lib/cashback/receipt-reader"
import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
import { cashbackFor, firmKey } from "@/lib/cashback/rates"
import { checkReceipt, fillFrom, toCents, type Entered } from "@/lib/cashback/receipt-check"
import { cn } from "@/lib/utils"

import { FirmMark } from "./_components/firm-mark"
import { FirmPicker } from "./_components/firm-picker"
import { SizeInput } from "./_components/size-input"

export type Favorite = { firm: string; accountSizeCents: number; count: number }

const MAX_BYTES = 5 * 1024 * 1024
const TYPES = ["image/png", "image/jpeg", "image/webp"]
const CODE = "NADXBT"

function today() {
  const d = new Date()
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

const sizeLabel = (cents: number) =>
  cents >= 100_000_00 ? `${cents / 100_000_00}M` : `${Math.round(cents / 100_000)}K`

/**
 * The way to add a purchase: firm, account size, total paid and the receipt.
 * The receipt is scanned as soon as it is attached. The scan fills any field left empty and
 * flags every field that differs from what the buyer typed. Nothing blocks the submit.
 */
export function ManualForm({
  buyerId,
  mode,
  favorites,
  nextRates = {},
}: {
  buyerId: string
  mode: "blob" | "local"
  favorites: Favorite[]
  /** The rate a new purchase at each firm would earn, keyed by firmKey. */
  nextRates?: Record<string, number>
}) {
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(submitEntry, { status: "idle" })
  const first = favorites[0]
  const startSize = first && first.accountSizeCents > 0 ? String(first.accountSizeCents / 100) : ""
  const [preset, setPreset] = useState({ firm: first?.firm ?? "", key: 0 })
  const [firm, setFirm] = useState(first?.firm ?? "")
  const [size, setSize] = useState(startSize)
  const [amount, setAmount] = useState("")
  const [date, setDate] = useState(today())
  const [dateTouched, setDateTouched] = useState(false)
  const [orderId, setOrderId] = useState("")

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [readId, setReadId] = useState<string | null>(null)
  const [scan, setScan] = useState<ReceiptRead | null>(null)
  const [filled, setFilled] = useState<string[]>([])
  const [scanning, setScanning] = useState(false)

  const [clientError, setClientError] = useState<string | null>(null)
  const [clientFields, setClientFields] = useState<Record<string, string>>({})
  const [sentAt, setSentAt] = useState<number | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [hideSent, setHideSent] = useState(false)
  /** The form data waiting on the buyer's OK in the confirm popup. */
  const [confirming, setConfirming] = useState<FormData | null>(null)
  /** What was just sent, shown in the "submitted" popup once the server says it went through. */
  const [submitted, setSubmitted] = useState<{ firm: string; amountPaidCents: number | null } | null>(null)
  const [doneOpen, setDoneOpen] = useState(false)
  const uid = useId()

  const entered: Entered = useMemo(
    () => ({ firm, accountSizeCents: toCents(size), amountPaidCents: toCents(amount), purchaseDate: date, orderId }),
    [firm, size, amount, date, orderId],
  )
  const latest = useRef({ entered, dateTouched })
  useEffect(() => {
    latest.current = { entered, dateTouched }
  })
  const rows = useMemo(() => (scan ? checkReceipt(entered, scan) : []), [entered, scan])

  // After a successful send, clear the purchase but keep the firm and size for the next one.
  if (state.status === "success" && state.at !== sentAt) {
    setSentAt(state.at)
    setHideSent(false)
    setDoneOpen(true)
    setAmount("")
    setOrderId("")
    setDate(today())
    setDateTouched(false)
    clearReceipt()
    setFormKey((k) => k + 1)
  }

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  useEffect(() => {
    if (!sentAt) return
    const timer = setTimeout(() => setHideSent(true), 6000)
    return () => clearTimeout(timer)
  }, [sentAt])

  const errors = { ...(state.status === "error" ? state.fields : {}), ...clientFields } as Record<string, string>
  const formError = clientError ?? (state.status === "error" ? state.message : null)
  const busy = pending || scanning
  const showSent = state.status === "success" && sentAt === state.at && !hideSent

  function clearReceipt() {
    setFile(null)
    setPreview(null)
    setReadId(null)
    setScan(null)
    setFilled([])
    setScanning(false)
  }

  function clearField(name: string) {
    if (!clientFields[name]) return
    const rest = { ...clientFields, [name]: "" }
    setClientFields(rest)
    if (!Object.values(rest).some(Boolean)) setClientError(null)
  }

  async function scanFile(next: File) {
    setScanning(true)
    try {
      const up = new FormData()
      if (mode === "blob") {
        const ext = next.type === "image/png" ? "png" : next.type === "image/webp" ? "webp" : "jpg"
        const blob = await upload(`incoming/${buyerId}/receipt.${ext}`, next, {
          access: "private",
          handleUploadUrl: "/cashback/upload",
          contentType: next.type,
        })
        up.set("receiptPath", blob.pathname)
      } else {
        up.set("receipt", next)
      }
      const result = await readReceiptAction(up)
      if (result.status === "error") {
        setClientError(result.message)
        setClientFields((f) => ({ ...f, receipt: result.message }))
        clearReceipt()
        return
      }
      setReadId(result.readId)
      setScan(result.read)

      // Fill only what the buyer left empty. Read the latest values, they may have typed while we scanned.
      const now = latest.current
      const patch = fillFrom(now.entered, result.read)
      const names: string[] = []
      if (patch.firm) {
        setFirm(patch.firm)
        setPreset((p) => ({ firm: patch.firm!, key: p.key + 1 }))
        names.push("firm")
      }
      if (patch.accountSize) {
        setSize(patch.accountSize)
        names.push("account size")
      }
      if (patch.amountPaid) {
        setAmount(patch.amountPaid)
        names.push("total paid")
      }
      if (patch.orderId) {
        setOrderId(patch.orderId)
        names.push("order ID")
      }
      if (result.read.status === "read" && result.read.purchaseDate && !now.dateTouched) {
        setDate(result.read.purchaseDate)
        names.push("date")
      }
      setFilled(names)
    } catch {
      setClientError("The upload didn't go through. Check your connection and attach the receipt again.")
      clearReceipt()
    } finally {
      setScanning(false)
    }
  }

  function pickFile(next: File | null) {
    setClientError(null)
    setClientFields((f) => ({ ...f, receipt: "" }))
    if (!next) return
    if (!TYPES.includes(next.type)) return setClientError("Upload a PNG, JPG or WebP image.")
    if (next.size > MAX_BYTES) return setClientError("That image is over 5 MB. Crop it or take a smaller screenshot.")
    clearReceipt()
    setFile(next)
    setPreview(URL.createObjectURL(next))
    void scanFile(next)
  }

  function applyPreset(f: Favorite) {
    setFirm(f.firm)
    setPreset((p) => ({ firm: f.firm, key: p.key + 1 }))
    setSize(f.accountSizeCents > 0 ? String(f.accountSizeCents / 100) : "")
    clearField("firm")
    clearField("accountSize")
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setClientError(null)
    const missing: Record<string, string> = {}
    if (!firm.trim()) missing.firm = "Pick the firm"
    if (entered.accountSizeCents === null) missing.accountSize = "Pick or enter the account size"
    if (entered.amountPaidCents === null) missing.amountPaid = "Enter the total you paid"
    if (!file || !readId) missing.receipt = "Attach the receipt"
    setClientFields(missing)
    if (Object.keys(missing).length) return setClientError("Fill in the highlighted fields.")

    const data = new FormData(event.currentTarget)
    data.set("readId", readId ?? "")
    setConfirming(data)
  }

  function confirmSubmit() {
    if (!confirming || busy) return
    const data = confirming
    setSubmitted({ firm, amountPaidCents: entered.amountPaidCents })
    setConfirming(null)
    startTransition(() => formAction(data))
  }

  const mismatches = rows.filter((r) => !r.match)
  const rateBp = firm ? (nextRates[firmKey(firm)] ?? 0) : 0
  const estimate = rateBp > 0 && entered.amountPaidCents ? cashbackFor(entered.amountPaidCents, rateBp) : null

  return (
    <div className="flex flex-col gap-6">
      {favorites.length ? (
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <StarIcon className="size-3.5 text-primary" aria-hidden /> Your usual
          </p>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {favorites.map((f) => {
              const value = f.accountSizeCents > 0 ? String(f.accountSizeCents / 100) : ""
              const active = firm.toLowerCase() === f.firm.toLowerCase() && size === value
              return (
                <button
                  key={`${f.firm}-${f.accountSizeCents}`}
                  type="button"
                  onClick={() => applyPreset(f)}
                  aria-pressed={active}
                  className={cn(
                    "flex min-h-11 shrink-0 items-center gap-2 rounded-xl border py-1.5 pr-3 pl-1.5 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                    active ? "border-primary/60 bg-primary/10" : "hover:border-primary/40",
                  )}
                >
                  <FirmMark name={f.firm} className="size-7 rounded-lg text-[9px]" />
                  <span className="font-medium">{f.firm}</span>
                  {f.accountSizeCents > 0 ? (
                    <span className="font-mono text-xs text-muted-foreground">${sizeLabel(f.accountSizeCents)}</span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      <AnimatePresence>
        {showSent ? (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2.5 text-sm"
          >
            <CheckCircle2Icon className="size-4 shrink-0 text-primary" aria-hidden />
            Sent for review. Add the next one below.
          </motion.p>
        ) : null}
      </AnimatePresence>

      <form key={formKey} onSubmit={onSubmit} noValidate className="flex flex-col gap-7">
        <Step n={1} title="Prop firm">
          <FirmPicker
            key={`firm-${preset.key}`}
            defaultValue={preset.firm || null}
            collapseOnPick
            onChange={(name) => {
              setFirm(name)
              clearField("firm")
            }}
            error={errors.firm || undefined}
          />
        </Step>

        <Step n={2} title="Account size" error={errors.accountSize}>
          <SizeInput
            id={`${uid}-size`}
            value={size}
            onValueChange={(v) => {
              setSize(v)
              clearField("accountSize")
            }}
          />
        </Step>

        <Step n={3} title="What you paid">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Total paid ($)" htmlFor={`${uid}-amount`} error={errors.amountPaid}>
              <Input
                id={`${uid}-amount`}
                name="amountPaid"
                required
                inputMode="decimal"
                autoComplete="off"
                placeholder="149.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value)
                  clearField("amountPaid")
                }}
                className="h-11"
              />
            </Field>
            <Field label="Purchase date" htmlFor={`${uid}-date`} error={errors.purchaseDate}>
              <Input
                id={`${uid}-date`}
                name="purchaseDate"
                type="date"
                required
                value={date}
                onChange={(e) => {
                  setDate(e.target.value)
                  setDateTouched(true)
                }}
                min={EARLIEST_PURCHASE_DATE}
                max={today()}
                className="h-11 w-full min-w-0"
              />
            </Field>
            <Field label="Order ID (optional)" htmlFor={`${uid}-order`} error={errors.orderId} className="sm:col-span-2">
              <Input
                id={`${uid}-order`}
                name="orderId"
                maxLength={100}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="From the receipt email"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="h-11 font-mono"
              />
            </Field>
          </div>
          <p className="text-xs text-muted-foreground">
            Enter what the firm charged after your discount, as shown on the receipt.
          </p>
          {estimate !== null ? (
            <p className="flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2.5 text-sm" aria-live="polite">
              <span className="text-muted-foreground">Cashback if approved</span>
              <span className="font-semibold text-primary tabular-nums">
                {formatUsd(estimate)} <span className="text-xs font-normal text-muted-foreground">at {formatRate(rateBp)}</span>
              </span>
            </p>
          ) : firm && rateBp === 0 && nextRates[firmKey(firm)] !== undefined ? (
            <p className="text-xs text-warning">This firm pays no cashback on this purchase.</p>
          ) : null}
        </Step>

        <Step n={4} title="Receipt" error={errors.receipt}>
          {file && preview ? (
            <div className="surface-inset flex items-center gap-3 rounded-2xl p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
              <img src={preview} alt="Your receipt" className="h-16 w-14 rounded-lg object-cover object-top" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
                  {scanning ? (
                    <>
                      <Loader2Icon className="size-3.5 animate-spin text-primary" aria-hidden /> Reading the receipt…
                    </>
                  ) : scan?.status === "read" ? (
                    <>
                      <ScanTextIcon className="size-3.5 text-primary" aria-hidden /> Read and checked
                    </>
                  ) : (
                    <>{(file.size / 1024 / 1024).toFixed(2)} MB</>
                  )}
                </p>
              </div>
              <Button type="button" variant="ghost" size="icon" className="size-11" aria-label="Remove receipt" onClick={clearReceipt}>
                <XIcon />
              </Button>
            </div>
          ) : (
            <label
              className={cn(
                "flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-4 text-center text-sm transition-colors hover:bg-primary/10 focus-within:ring-3 focus-within:ring-ring/50",
                errors.receipt && "border-destructive/60",
              )}
            >
              <ImageUpIcon className="size-6 text-primary" aria-hidden />
              <span className="font-medium text-primary">Attach your receipt</span>
              <span className="text-xs text-muted-foreground">Screenshot of the order confirmation. PNG, JPG or WebP, up to 5 MB.</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-label="Receipt screenshot"
                className="sr-only"
                onChange={(e) => {
                  pickFile(e.target.files?.[0] ?? null)
                  e.target.value = ""
                }}
              />
            </label>
          )}

          {scan ? <ReceiptCheck scan={scan} rows={rows} mismatches={mismatches.length} filled={filled} /> : null}
        </Step>

        {formError ? (
          <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <Button type="submit" size="lg" disabled={busy} className="min-h-12 w-full text-base sm:w-auto sm:self-start">
            {busy ? <Loader2Icon className="animate-spin" aria-hidden /> : <SendIcon aria-hidden />}
            {scanning ? "Reading receipt…" : pending ? "Sending…" : "Submit for review"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Only purchases made with code {CODE} or my link earn cashback. Nad checks every receipt before approving.
          </p>
        </div>
      </form>

      <Modal
        open={confirming !== null}
        onClose={() => setConfirming(null)}
        title="Submit this purchase?"
        variant="sheet"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" className="min-h-12" onClick={() => setConfirming(null)}>
              Go back and edit
            </Button>
            <Button type="button" size="lg" className="min-h-12" disabled={busy} onClick={confirmSubmit} autoFocus>
              <SendIcon aria-hidden /> Yes, submit for review
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
          <p className="text-sm text-muted-foreground">
            Check these match your receipt. Once it is sent, only Nad can change it.
          </p>
          <dl className="surface-inset flex flex-col divide-y divide-border/60 rounded-2xl px-4 text-sm">
            <ConfirmRow label="Firm">
              <span className="flex items-center justify-end gap-2">
                <FirmMark name={firm} className="size-6 rounded-md text-[8px]" />
                {firm}
              </span>
            </ConfirmRow>
            <ConfirmRow label="Account size">
              {entered.accountSizeCents !== null ? formatUsd(entered.accountSizeCents) : ""}
            </ConfirmRow>
            <ConfirmRow label="Total paid">
              {entered.amountPaidCents !== null ? formatUsd(entered.amountPaidCents) : ""}
            </ConfirmRow>
            <ConfirmRow label="Purchase date">{/^\d{4}-\d{2}-\d{2}$/.test(date) ? formatDate(date) : date}</ConfirmRow>
            {orderId.trim() ? (
              <ConfirmRow label="Order ID">
                <span className="font-mono text-xs break-all">{orderId.trim()}</span>
              </ConfirmRow>
            ) : null}
            <ConfirmRow label="Receipt">{file ? "Attached" : ""}</ConfirmRow>
            {estimate !== null ? (
              <ConfirmRow label="Cashback if approved">
                <span className="text-primary">
                  {formatUsd(estimate)} at {formatRate(rateBp)}
                </span>
              </ConfirmRow>
            ) : null}
          </dl>
          {mismatches.length ? (
            <p className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2 text-xs">
              <AlertTriangleIcon className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
              {mismatches.length === 1 ? "One field differs" : `${mismatches.length} fields differ`} from what the receipt
              scan read. You can still submit, and Nad will check it.
            </p>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={doneOpen}
        onClose={() => setDoneOpen(false)}
        title="Submitted for review"
        variant="sheet"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" className="min-h-12" onClick={() => setDoneOpen(false)}>
              Add another
            </Button>
            <Button
              type="button"
              size="lg"
              className="min-h-12"
              autoFocus
              onClick={() => {
                setDoneOpen(false)
                document.getElementById("totals")?.scrollIntoView({ behavior: "smooth", block: "start" })
              }}
            >
              See pending
            </Button>
          </div>
        }
      >
        <div className="flex flex-col items-center gap-3 px-4 py-6 text-center sm:px-6">
          <span className="grid size-14 place-items-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/30">
            <CheckCircle2Icon className="size-7" aria-hidden />
          </span>
          <p className="text-lg font-medium">Done, your purchase is in</p>
          {submitted?.firm ? (
            <p className="flex items-center gap-2 text-sm font-medium">
              <FirmMark name={submitted.firm} className="size-6 rounded-md text-[8px]" />
              {submitted.firm}
              {submitted.amountPaidCents !== null ? (
                <span className="text-muted-foreground">· {formatUsd(submitted.amountPaidCents)}</span>
              ) : null}
            </p>
          ) : null}
          <p className="max-w-sm text-sm text-muted-foreground text-pretty">
            It now shows in your Pending section. Check there for updates: it moves to approved once Nad reviews it.
          </p>
        </div>
      </Modal>
    </div>
  )
}

function ConfirmRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium">{children}</dd>
    </div>
  )
}

function Step({
  n,
  title,
  error,
  children,
}: {
  n: number
  title: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-3" data-invalid={error ? "true" : undefined}>
      <legend className="flex items-center gap-2.5 pb-1 text-sm font-medium">
        <span
          aria-hidden
          className="grid size-6 place-items-center rounded-full bg-primary/15 font-mono text-xs text-primary ring-1 ring-primary/30"
        >
          {n}
        </span>
        {title}
      </legend>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </fieldset>
  )
}

/** What the scan found: each field against what was typed, and whether code NADXBT is on the receipt. */
function ReceiptCheck({
  scan,
  rows,
  mismatches,
  filled,
}: {
  scan: ReceiptRead
  rows: ReturnType<typeof checkReceipt>
  mismatches: number
  filled: string[]
}) {
  if (scan.status !== "read") {
    return (
      <p className="flex items-start gap-2 rounded-xl border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
        <AlertTriangleIcon className="mt-px size-3.5 shrink-0" aria-hidden />
        {scan.note ?? "We could not read this receipt automatically."} Nad checks it by eye, so you can still submit.
      </p>
    )
  }
  return (
    <div className="surface-inset flex flex-col gap-3 rounded-2xl p-3.5" aria-live="polite">
      <p className="flex items-center gap-2 text-sm font-medium">
        {mismatches ? (
          <>
            <AlertTriangleIcon className="size-4 text-warning" aria-hidden />
            {mismatches} {mismatches === 1 ? "thing differs" : "things differ"} from the receipt
          </>
        ) : (
          <>
            <CheckCircle2Icon className="size-4 text-primary" aria-hidden /> Matches the receipt
          </>
        )}
      </p>
      {filled.length ? <p className="text-xs text-muted-foreground">Filled in from the receipt: {filled.join(", ")}.</p> : null}
      {rows.length ? (
        <ul className="flex flex-col divide-y divide-border/60 text-sm">
          {rows.map((r) => (
            <li key={r.field} className="flex items-start justify-between gap-3 py-1.5">
              <span className="text-muted-foreground">{r.label}</span>
              <span className={cn("text-right", r.match ? "" : "text-warning")}>
                {r.match ? (
                  r.entered
                ) : (
                  <>
                    You entered <span className="font-medium">{r.entered}</span>, receipt says{" "}
                    <span className="font-medium">{r.read}</span>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <p
        className={cn(
          "flex items-start gap-1.5 text-xs",
          scan.codeSeen ? "text-primary" : "text-warning",
        )}
      >
        {scan.codeSeen ? (
          <CheckCircle2Icon className="mt-px size-3.5 shrink-0" aria-hidden />
        ) : (
          <AlertTriangleIcon className="mt-px size-3.5 shrink-0" aria-hidden />
        )}
        {scan.codeSeen
          ? `Code ${CODE} found on the receipt.`
          : scan.codeOnReceipt
            ? `This receipt shows code ${scan.codeOnReceipt}, not ${CODE}. Only purchases made with ${CODE} earn cashback.`
            : `No code on the receipt. That is fine if the firm does not print codes. Nad checks it either way.`}
      </p>
      <p className="text-xs text-muted-foreground">A difference does not stop you submitting. Nad sees it when he reviews.</p>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)} data-invalid={error ? "true" : undefined}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
