"use client"

import { upload } from "@vercel/blob/client"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  ImagePlusIcon,
  ImageUpIcon,
  Loader2Icon,
  PencilIcon,
  ScanTextIcon,
  SendIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react"
import { useActionState, useCallback, useEffect, useId, useRef, useState, startTransition } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { readReceiptAction, submitEntry, type SubmitState } from "@/lib/cashback/buyer-actions"
import { EARLIEST_PURCHASE_DATE } from "@/lib/cashback/config"
import { formatUsd } from "@/lib/cashback/format"
import type { ReceiptRead } from "@/lib/cashback/receipt-reader"
import { cn } from "@/lib/utils"

import { FirmMark } from "./_components/firm-mark"
import { FirmPicker } from "./_components/firm-picker"
import { SizeInput } from "./_components/size-input"

const MAX_BYTES = 5 * 1024 * 1024
const MAX_AT_ONCE = 10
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

type Item = {
  key: string
  name: string
  preview: string
} & (
  | { step: "reading" }
  | { step: "failed"; message: string }
  | { step: "review"; readId: string; read: ReceiptRead }
  | { step: "sent" }
)

/**
 * Drop one or more receipts. Each one is uploaded, read by AI, and shown as its own card,
 * where the buyer checks the date (and the amount if it couldn't be read) and sends it.
 */
export function SubmitForm({ buyerId, mode }: { buyerId: string; mode: "blob" | "local" }) {
  const [items, setItems] = useState<Item[]>([])
  const [dropError, setDropError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const forms = useRef(new Map<string, HTMLFormElement>())

  const update = useCallback((key: string, next: Partial<Item>) => {
    setItems((list) => list.map((it) => (it.key === key ? ({ ...it, ...next } as Item) : it)))
  }, [])

  const remove = useCallback((key: string) => {
    setItems((list) => {
      const gone = list.find((it) => it.key === key)
      if (gone) URL.revokeObjectURL(gone.preview)
      return list.filter((it) => it.key !== key)
    })
  }, [])

  async function readOne(key: string, file: File) {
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
      if (result.status === "error") update(key, { step: "failed", message: result.message })
      else update(key, { step: "review", readId: result.readId, read: result.read })
    } catch {
      update(key, { step: "failed", message: "The upload didn't go through. Check your connection and try again." })
    }
  }

  async function takeFiles(list: FileList | null) {
    setDropError(null)
    const files = Array.from(list ?? [])
    if (!files.length) return
    const open = items.filter((it) => it.step !== "sent").length
    const room = MAX_AT_ONCE - open
    if (room <= 0) return setDropError(`Send the receipts below first. Up to ${MAX_AT_ONCE} at a time.`)

    const accepted: { key: string; file: File }[] = []
    const skipped: string[] = []
    for (const file of files.slice(0, room)) {
      if (!TYPES.includes(file.type)) skipped.push(`${file.name} isn't a PNG, JPG or WebP`)
      else if (file.size > MAX_BYTES) skipped.push(`${file.name} is over 5 MB`)
      else accepted.push({ key: `${Date.now()}-${Math.random().toString(36).slice(2)}`, file })
    }
    if (files.length > room) skipped.push(`only ${room} more fit right now`)
    if (skipped.length) setDropError(`Skipped: ${skipped.join("; ")}.`)

    setItems((current) => [
      ...accepted.map(({ key, file }) => ({
        key,
        name: file.name,
        preview: URL.createObjectURL(file),
        step: "reading" as const,
      })),
      ...current,
    ])
    // Read two at a time so a big batch doesn't stall the phone.
    const queue = [...accepted]
    const worker = async () => {
      for (let next = queue.shift(); next; next = queue.shift()) await readOne(next.key, next.file)
    }
    await Promise.all([worker(), worker()])
  }

  const ready = items.filter((it) => it.step === "review")
  const sentCount = items.filter((it) => it.step === "sent").length

  function submitAll() {
    for (const it of ready) forms.current.get(it.key)?.requestSubmit()
  }

  return (
    <div className="flex flex-col gap-4">
      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          void takeFiles(e.dataTransfer.files)
        }}
        className={cn(
          "group relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-4 transition-all hover:border-primary/70 hover:bg-primary/10 focus-within:ring-3 focus-within:ring-ring/50",
          items.length ? "min-h-20" : "min-h-48 flex-col justify-center p-6 text-center",
          dragging && "scale-[1.01] border-primary bg-primary/15 shadow-[0_0_40px_-8px] shadow-primary/60",
        )}
      >
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/30 transition-transform group-hover:-translate-y-0.5",
            items.length ? "size-11" : "size-14",
          )}
        >
          {items.length ? (
            <ImagePlusIcon className="size-5" aria-hidden />
          ) : (
            <ImageUpIcon className="size-7" aria-hidden />
          )}
        </span>
        <span className="flex flex-col gap-1">
          <span className="text-base font-medium">
            <span className="text-primary">{items.length ? "Add more receipts" : "Drop your receipts"}</span>
            {items.length ? null : " or tap to choose"}
          </span>
          {items.length ? null : (
            <span className="text-sm text-muted-foreground">
              Screenshots of your order confirmations. Pick several at once, we try to read each one.
            </span>
          )}
          <span className="text-xs text-muted-foreground">PNG, JPG or WebP, up to 5 MB each</span>
        </span>
        <input
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          aria-label="Receipt screenshots"
          className="sr-only"
          onChange={(e) => {
            void takeFiles(e.target.files)
            e.target.value = ""
          }}
        />
      </label>
      <ErrorNote message={dropError} />

      {ready.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2">
          <p className="text-sm">
            <span className="font-medium">{ready.length}</span> receipts ready to send
          </p>
          <Button size="sm" onClick={submitAll}>
            <SendIcon aria-hidden /> Send all
          </Button>
        </div>
      ) : null}

      <ul className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {items.map((it) => (
            <motion.li
              key={it.key}
              layout
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
            >
              <ReceiptCard
                item={it}
                onRemove={() => remove(it.key)}
                onSent={() => update(it.key, { step: "sent" })}
                registerForm={(el) => {
                  if (el) forms.current.set(it.key, el)
                  else forms.current.delete(it.key)
                }}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {sentCount ? (
        <p className="text-xs text-muted-foreground" role="status">
          {sentCount} sent for review. They show below as pending until Nad approves them.
        </p>
      ) : null}
    </div>
  )
}

function ReceiptCard({
  item,
  onRemove,
  onSent,
  registerForm,
}: {
  item: Item
  onRemove: () => void
  onSent: () => void
  registerForm: (el: HTMLFormElement | null) => void
}) {
  if (item.step === "reading") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-3" role="status">
        <ScanPreview src={item.preview} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="flex items-center gap-2 font-medium">
            <Loader2Icon className="size-4 animate-spin text-primary" aria-hidden />
            Reading receipt…
          </p>
          <p className="truncate text-xs text-muted-foreground">{item.name}</p>
        </div>
      </div>
    )
  }
  if (item.step === "failed") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-3">
        <Thumb src={item.preview} />
        <p className="min-w-0 flex-1 text-sm text-destructive">{item.message}</p>
        <RemoveButton onClick={onRemove} />
      </div>
    )
  }
  if (item.step === "sent") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-3" role="status">
        <Thumb src={item.preview} />
        <p className="flex min-w-0 flex-1 items-center gap-2 text-sm">
          <CheckCircle2Icon className="size-4 shrink-0 text-primary" aria-hidden /> Sent for review
        </p>
        <RemoveButton onClick={onRemove} label="Hide" />
      </div>
    )
  }
  return <ReviewForm item={item} onRemove={onRemove} onSent={onSent} registerForm={registerForm} />
}

function ReviewForm({
  item,
  onRemove,
  onSent,
  registerForm,
}: {
  item: Extract<Item, { step: "review" }>
  onRemove: () => void
  onSent: () => void
  registerForm: (el: HTMLFormElement | null) => void
}) {
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(submitEntry, { status: "idle" })
  const [editing, setEditing] = useState(false)
  const uid = useId()
  const { read } = item
  const readOk = read.status === "read"
  const needAmount = read.amountPaidCents === null
  const errors = state.status === "error" ? state.fields : {}

  const [seen, setSeen] = useState(state)
  if (state !== seen) {
    setSeen(state)
    if (state.status === "error" && (state.fields.orderId || state.fields.firm || state.fields.accountSize)) {
      setEditing(true)
    }
  }
  useEffect(() => {
    if (state.status === "success") onSent()
  }, [state, onSent])

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    startTransition(() => formAction(data))
  }

  return (
    <form
      ref={registerForm}
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border bg-card/40 p-3 sm:p-4"
    >
      <input type="hidden" name="readId" value={item.readId} />

      <div className="flex gap-3">
        <a href={item.preview} target="_blank" rel="noreferrer" className="shrink-0" aria-label="Open receipt">
          {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
          <img
            src={item.preview}
            alt=""
            className="h-24 w-20 rounded-lg object-cover object-top ring-1 ring-white/10"
          />
        </a>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              {readOk ? (
                <>
                  <SparklesIcon className="size-4 shrink-0 text-primary" aria-hidden /> Here&apos;s what we read
                </>
              ) : (
                <>
                  <AlertTriangleIcon className="size-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden /> Add
                  the date and amount
                </>
              )}
            </p>
            <RemoveButton onClick={onRemove} />
          </div>
          {readOk ? (
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
              <ReadRow label="Firm" className="col-span-2">
                {read.firm ? (
                  <span className="flex min-w-0 items-center gap-1.5">
                    <FirmMark name={read.firm} className="size-5 rounded text-[8px]" />
                    <span className="truncate">{read.firm}</span>
                  </span>
                ) : null}
              </ReadRow>
              <ReadRow label="Account">
                {read.accountSizeCents !== null ? formatUsd(read.accountSizeCents) : null}
              </ReadRow>
              <ReadRow label="Paid">{read.amountPaidCents !== null ? formatUsd(read.amountPaidCents) : null}</ReadRow>
              <ReadRow label="Order ID" className="col-span-2">
                {read.orderId ? <span className="font-mono">{read.orderId}</span> : null}
              </ReadRow>
            </dl>
          ) : (
            <p className="text-xs text-muted-foreground">
              We couldn&apos;t read this one. Nad fills in the firm and order ID when he checks it.
            </p>
          )}
        </div>
      </div>

      {readOk ? <CodeNote read={read} /> : null}
      {read.note ? <p className="text-xs text-muted-foreground">{read.note}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Purchase date" htmlFor={`${uid}-date`} error={errors.purchaseDate}>
          <Input
            id={`${uid}-date`}
            name="purchaseDate"
            type="date"
            required
            defaultValue={read.purchaseDate ?? today()}
            min={EARLIEST_PURCHASE_DATE}
            max={today()}
            className="h-11 w-full min-w-0"
          />
        </Field>
        {needAmount && !editing ? (
          <Field label="Amount paid ($)" htmlFor={`${uid}-amount`} error={errors.amountPaid}>
            <Input
              id={`${uid}-amount`}
              name="amountPaid"
              required
              inputMode="decimal"
              autoComplete="off"
              placeholder="149.00"
              className="h-11"
            />
          </Field>
        ) : null}
      </div>

      {!editing ? (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex min-h-9 items-center gap-1.5 self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <PencilIcon className="size-3.5" aria-hidden />
          {readOk ? "Something wrong? Fix the details" : "Add firm, size or order ID (optional)"}
        </button>
      ) : null}

      <AnimatePresence initial={false}>
        {editing ? <EditFields uid={uid} read={read} errors={errors} /> : null}
      </AnimatePresence>

      <ErrorNote message={state.status === "error" ? state.message : null} />

      <Button type="submit" size="lg" disabled={pending} className="min-h-12 w-full text-base sm:w-auto sm:self-start">
        {pending ? <Loader2Icon className="animate-spin" aria-hidden /> : <SendIcon aria-hidden />}
        {pending ? "Sending…" : "Submit for review"}
      </Button>
    </form>
  )
}

function EditFields({
  uid,
  read,
  errors,
}: {
  uid: string
  read: ReceiptRead
  errors: Partial<Record<string, string>>
}) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="flex flex-col gap-4 overflow-hidden"
    >
      <FirmPicker error={errors.firm} defaultValue={read.firm} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Amount paid ($)" htmlFor={`${uid}-amount`} error={errors.amountPaid}>
          <Input
            id={`${uid}-amount`}
            name="amountPaid"
            inputMode="decimal"
            autoComplete="off"
            placeholder="149.00"
            defaultValue={dollars(read.amountPaidCents)}
            className="h-11"
          />
        </Field>
        <Field label="Account size ($)" htmlFor={`${uid}-size`} error={errors.accountSize}>
          <SizeInput id={`${uid}-size`} defaultValue={dollars(read.accountSizeCents)} />
        </Field>
        <Field label="Order ID" htmlFor={`${uid}-order`} error={errors.orderId} className="sm:col-span-2">
          <Input
            id={`${uid}-order`}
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

function ScanPreview({ src }: { src: string }) {
  const reduce = useReducedMotion()
  return (
    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg ring-1 ring-primary/40">
      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
      <img src={src} alt="" className="size-full object-cover object-top opacity-80" />
      {reduce ? null : (
        <motion.span
          aria-hidden
          className="absolute inset-x-0 h-5 bg-gradient-to-b from-transparent via-primary/50 to-transparent"
          initial={{ top: "-20%" }}
          animate={{ top: ["-20%", "100%"] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <ScanTextIcon className="absolute right-0.5 bottom-0.5 size-3.5 text-primary" aria-hidden />
    </div>
  )
}

function Thumb({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
    <img src={src} alt="" className="h-12 w-10 shrink-0 rounded-md object-cover object-top ring-1 ring-white/10" />
  )
}

function RemoveButton({ onClick, label = "Remove" }: { onClick: () => void; label?: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={onClick}
      className="-mt-1 -mr-1 size-9 shrink-0"
    >
      <XIcon />
    </Button>
  )
}

function ReadRow({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate">
        {children ?? <span className="text-xs text-muted-foreground italic">Nad fills this in</span>}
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
    <p className="flex items-start gap-1.5 text-xs text-amber-600 dark:text-amber-400">
      <AlertTriangleIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      {read.codeOnReceipt
        ? `This receipt shows code ${read.codeOnReceipt}, not ${CODE}. Only purchases made with ${CODE} earn cashback.`
        : `We didn't see code ${CODE} on it. That's fine if the firm doesn't print codes. Nad checks it either way.`}
    </p>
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
