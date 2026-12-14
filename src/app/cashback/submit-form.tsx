"use client"

import { upload } from "@vercel/blob/client"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  ImageUpIcon,
  Loader2Icon,
  PencilIcon,
  ScanTextIcon,
  SparklesIcon,
} from "lucide-react"
import { useActionState, useEffect, useRef, useState, startTransition } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { readReceiptAction, submitEntry, type SubmitState } from "@/lib/cashback/buyer-actions"
import { formatDate, formatUsd } from "@/lib/cashback/format"
import type { ReceiptRead } from "@/lib/cashback/receipt-reader"
import { cn } from "@/lib/utils"

import { FirmMark } from "./_components/firm-mark"
import { FirmPicker } from "./_components/firm-picker"
import { SizeInput } from "./_components/size-input"

const MAX_BYTES = 5 * 1024 * 1024
const TYPES = ["image/png", "image/jpeg", "image/webp"]
const CODE = "NADXBT"

function today() {
  const d = new Date()
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function dollars(cents: number | null) {
  return cents === null ? "" : (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)
}

type Phase =
  | { step: "drop" }
  | { step: "reading"; preview: string }
  | { step: "review"; preview: string; readId: string; read: ReceiptRead }

export function SubmitForm({ buyerId, mode }: { buyerId: string; mode: "blob" | "local" }) {
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(submitEntry, {
    status: "idle",
  })
  const [phase, setPhase] = useState<Phase>({ step: "drop" })
  const [showSuccess, setShowSuccess] = useState(false)
  const [lastSuccessAt, setLastSuccessAt] = useState<number | null>(null)
  const [clientError, setClientError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const successRef = useRef<HTMLDivElement>(null)

  // Show the success panel once per successful submit, then start over.
  if (state.status === "success" && state.at !== lastSuccessAt) {
    setLastSuccessAt(state.at)
    setShowSuccess(true)
    setPhase({ step: "drop" })
    setEditing(false)
  }

  // An expired upload sends the buyer back to the drop zone.
  const [seenState, setSeenState] = useState(state)
  if (state !== seenState) {
    setSeenState(state)
    if (state.status === "error" && state.fields.receipt) setPhase({ step: "drop" })
    if (state.status === "error" && state.fields.orderId) setEditing(true)
  }

  useEffect(() => {
    if (showSuccess) successRef.current?.focus()
  }, [showSuccess])

  const preview = phase.step === "drop" ? null : phase.preview
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const fieldErrors = state.status === "error" ? state.fields : {}
  const formError = clientError ?? (state.status === "error" ? state.message : null)

  async function takeFile(file: File | null) {
    setClientError(null)
    if (!file) return
    if (!TYPES.includes(file.type)) return setClientError("Upload a PNG, JPG or WebP image.")
    if (file.size > MAX_BYTES) return setClientError("That image is over 5 MB. Crop it or take a smaller screenshot.")

    const url = URL.createObjectURL(file)
    setPhase({ step: "reading", preview: url })
    const data = new FormData()
    try {
      if (mode === "blob") {
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
        const blob = await upload(`incoming/${buyerId}/receipt.${ext}`, file, {
          access: "private",
          handleUploadUrl: "/cashback/upload",
          contentType: file.type,
        })
        data.set("receiptPath", blob.pathname)
      } else {
        data.set("receipt", file)
      }
      const result = await readReceiptAction(data)
      if (result.status === "error") {
        setClientError(result.message)
        setPhase({ step: "drop" })
        return
      }
      setEditing(result.read.status !== "read")
      setPhase({
        step: "review",
        preview: url,
        readId: result.readId,
        read: result.read,
      })
    } catch {
      setClientError("The upload didn't go through. Check your connection and try again.")
      setPhase({ step: "drop" })
    }
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || phase.step !== "review") return
    const data = new FormData(event.currentTarget)
    startTransition(() => formAction(data))
  }

  if (showSuccess) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-start gap-4 rounded-xl border border-primary/30 bg-primary/5 p-5 outline-none"
      >
        <CheckCircle2Icon className="size-8 text-primary" aria-hidden />
        <div className="flex flex-col gap-1">
          <p className="font-serif text-lg">Sent for review</p>
          <p className="text-sm text-muted-foreground">
            Nad checks it against the firm&apos;s records. You&apos;ll see it below as pending until then.
          </p>
        </div>
        <Button size="lg" className="min-h-11" onClick={() => setShowSuccess(false)}>
          Add another receipt
        </Button>
      </div>
    )
  }

  if (phase.step === "drop") {
    return (
      <div className="flex flex-col gap-3">
        <Steps active={0} />
        <label
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            void takeFile(e.dataTransfer.files?.[0] ?? null)
          }}
          className={cn(
            "group relative flex min-h-52 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-6 text-center transition-all hover:border-primary/70 hover:bg-primary/10 focus-within:ring-3 focus-within:ring-ring/50",
            dragging && "scale-[1.01] border-primary bg-primary/15 shadow-[0_0_40px_-8px] shadow-primary/60",
          )}
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/30 transition-transform group-hover:-translate-y-0.5">
            <ImageUpIcon className="size-7" aria-hidden />
          </span>
          <span className="flex flex-col gap-1">
            <span className="text-base font-medium">
              <span className="text-primary">Drop your receipt</span> or tap to choose
            </span>
            <span className="text-sm text-muted-foreground">
              A screenshot of the order confirmation. We read the firm, size, price and order ID for you.
            </span>
            <span className="text-xs text-muted-foreground">PNG, JPG or WebP, up to 5 MB</span>
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label="Receipt screenshot"
            className="sr-only"
            onChange={(e) => void takeFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <ErrorNote message={formError} />
      </div>
    )
  }

  if (phase.step === "reading") {
    return (
      <div className="flex flex-col gap-3">
        <Steps active={1} />
        <div className="flex items-center gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-4" role="status">
          <ScanPreview src={phase.preview} />
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-2 font-medium">
              <Loader2Icon className="size-4 animate-spin text-primary" aria-hidden />
              Reading your receipt…
            </p>
            <p className="text-sm text-muted-foreground">Finding the firm, account size, price and order ID.</p>
          </div>
        </div>
      </div>
    )
  }

  const { read } = phase
  const readOk = read.status === "read"
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Steps active={2} />
      <input type="hidden" name="readId" value={phase.readId} />

      <div className="flex flex-col gap-4 rounded-2xl border bg-card/40 p-4 sm:flex-row">
        {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
        <img
          src={phase.preview}
          alt="Your receipt"
          className="h-40 w-full rounded-xl object-cover object-top ring-1 ring-white/10 sm:h-auto sm:w-32"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            {readOk ? (
              <>
                <SparklesIcon className="size-4 text-primary" aria-hidden /> Here&apos;s what we read
              </>
            ) : (
              <>
                <AlertTriangleIcon className="size-4 text-amber-400" aria-hidden /> We couldn&apos;t read this one
                automatically
              </>
            )}
          </p>
          {readOk ? (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <ReadRow label="Firm" className="col-span-2">
                {read.firm ? (
                  <span className="flex items-center gap-2">
                    <FirmMark name={read.firm} className="size-7 rounded-md text-[10px]" />
                    {read.firm}
                  </span>
                ) : null}
              </ReadRow>
              <ReadRow label="Account size">
                {read.accountSizeCents !== null ? formatUsd(read.accountSizeCents) : null}
              </ReadRow>
              <ReadRow label="Amount paid">
                {read.amountPaidCents !== null ? formatUsd(read.amountPaidCents) : null}
              </ReadRow>
              <ReadRow label="Order ID" className="col-span-2">
                {read.orderId ? <span className="font-mono">{read.orderId}</span> : null}
              </ReadRow>
              <ReadRow label="Date on receipt" className="col-span-2">
                {read.purchaseDate ? formatDate(read.purchaseDate) : null}
              </ReadRow>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">
              {read.status === "off"
                ? "Add the details below if you have them. You can also just submit, and Nad fills them in."
                : "Add what you can below, or just submit. Nad fills in the rest when he reviews it."}
            </p>
          )}
          {readOk ? <CodeNote read={read} /> : null}
          {read.note ? <p className="text-xs text-muted-foreground">{read.note}</p> : null}
        </div>
      </div>

      <div className="flex flex-col gap-1.5" data-invalid={fieldErrors.purchaseDate ? "true" : undefined}>
        <label htmlFor="purchaseDate" className="text-sm font-medium">
          Purchase date
        </label>
        <Input
          id="purchaseDate"
          name="purchaseDate"
          type="date"
          required
          defaultValue={read.purchaseDate ?? today()}
          max={today()}
          className="h-11 sm:max-w-64"
        />
        <p className="text-xs text-muted-foreground">
          {read.purchaseDate ? "Taken from the receipt. Change it if it's wrong." : "The day you bought the account."}
        </p>
        {fieldErrors.purchaseDate ? <p className="text-xs text-destructive">{fieldErrors.purchaseDate}</p> : null}
      </div>

      {!editing ? (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex items-center gap-1.5 self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <PencilIcon className="size-3.5" aria-hidden /> Something wrong? Fix the details
        </button>
      ) : null}

      <AnimatePresence initial={false}>
        {editing ? <EditFields read={read} errors={fieldErrors} /> : null}
      </AnimatePresence>

      <ErrorNote message={formError} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={pending} className="min-h-12 text-base">
          {pending ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
          {pending ? "Sending…" : "Submit for review"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="min-h-12"
          disabled={pending}
          onClick={() => {
            setPhase({ step: "drop" })
            setEditing(false)
            setClientError(null)
          }}
        >
          Use a different receipt
        </Button>
      </div>
    </form>
  )
}

function Steps({ active }: { active: number }) {
  const steps = ["Drop receipt", "We read it", "Check and submit"]
  return (
    <ol className="flex items-center gap-2 text-xs" aria-label="Steps">
      {steps.map((label, i) => (
        <li key={label} className="flex items-center gap-2" aria-current={i === active ? "step" : undefined}>
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full border font-mono text-[10px] transition-colors",
              i < active && "border-primary bg-primary text-primary-foreground",
              i === active && "border-primary text-primary shadow-[0_0_10px_-2px] shadow-primary/70",
              i > active && "text-muted-foreground",
            )}
          >
            {i < active ? "✓" : i + 1}
          </span>
          <span className={cn(i === active ? "text-foreground" : "text-muted-foreground", "hidden sm:inline")}>
            {label}
          </span>
          {i < steps.length - 1 ? <span className="h-px w-4 bg-border sm:w-8" aria-hidden /> : null}
        </li>
      ))}
    </ol>
  )
}

function ScanPreview({ src }: { src: string }) {
  const reduce = useReducedMotion()
  return (
    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg ring-1 ring-primary/40">
      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
      <img src={src} alt="" className="size-full object-cover object-top opacity-80" />
      {reduce ? null : (
        <motion.span
          aria-hidden
          className="absolute inset-x-0 h-6 bg-gradient-to-b from-transparent via-primary/50 to-transparent"
          initial={{ top: "-20%" }}
          animate={{ top: ["-20%", "100%"] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <ScanTextIcon className="absolute right-1 bottom-1 size-4 text-primary" aria-hidden />
    </div>
  )
}

function ReadRow({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate">
        {children ?? <span className="text-muted-foreground italic">Not found, Nad will fill this in</span>}
      </dd>
    </div>
  )
}

function CodeNote({ read }: { read: ReceiptRead }) {
  if (read.codeSeen) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-primary">
        <CheckCircle2Icon className="size-3.5" aria-hidden /> Code {CODE} found on the receipt
      </p>
    )
  }
  return (
    <p className="flex items-start gap-1.5 text-xs text-amber-400">
      <AlertTriangleIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      {read.codeOnReceipt
        ? `This receipt shows code ${read.codeOnReceipt}, not ${CODE}. Only purchases made with ${CODE} earn cashback.`
        : `We didn't see code ${CODE} on it. That's fine if the firm doesn't print codes. Nad checks it either way.`}
    </p>
  )
}

function EditFields({ read, errors }: { read: ReceiptRead; errors: Partial<Record<string, string>> }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="flex flex-col gap-4 overflow-hidden"
    >
      <FirmPicker error={errors.firm} defaultValue={read.firm} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Account size ($)" name="accountSize" error={errors.accountSize}>
          <SizeInput defaultValue={dollars(read.accountSizeCents)} />
        </Field>
        <Field label="Amount paid ($)" name="amountPaid" error={errors.amountPaid}>
          <Input
            id="amountPaid"
            name="amountPaid"
            inputMode="decimal"
            autoComplete="off"
            placeholder="149.00"
            defaultValue={dollars(read.amountPaidCents)}
            className="h-11"
          />
        </Field>
        <Field label="Order ID" name="orderId" error={errors.orderId} className="sm:col-span-2">
          <Input
            id="orderId"
            name="orderId"
            maxLength={100}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="From the firm's receipt email"
            defaultValue={read.orderId ?? ""}
            className="h-11 font-mono"
          />
        </Field>
      </div>
      <p className="text-xs text-muted-foreground">Leave anything you&apos;re unsure about empty. Nad fills it in.</p>
    </motion.div>
  )
}

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      {message}
    </p>
  )
}

function Field({
  label,
  name,
  error,
  className,
  children,
}: {
  label: string
  name: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)} data-invalid={error ? "true" : undefined}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
