"use client"

import { upload } from "@vercel/blob/client"
import { AnimatePresence, motion } from "framer-motion"
import { CheckCircle2Icon, ImageUpIcon, Loader2Icon, SendIcon, StarIcon, XIcon } from "lucide-react"
import { useActionState, useEffect, useId, useState, startTransition } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { readReceiptAction, submitEntry, type SubmitState } from "@/lib/cashback/buyer-actions"
import { EARLIEST_PURCHASE_DATE } from "@/lib/cashback/config"
import { cn } from "@/lib/utils"

import { FirmMark } from "./_components/firm-mark"
import { FirmPicker } from "./_components/firm-picker"
import { SizeInput } from "./_components/size-input"

export type Favorite = { firm: string; accountSizeCents: number; count: number }

const MAX_BYTES = 5 * 1024 * 1024
const TYPES = ["image/png", "image/jpeg", "image/webp"]

function today() {
  const d = new Date()
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

const sizeLabel = (cents: number) =>
  cents >= 100_000_00 ? `${cents / 100_000_00}M` : `${Math.round(cents / 100_000)}K`

/**
 * The everyday way to add a purchase: firm, size, date and amount, then the receipt.
 * The buyer's usual firm + size combos sit on top as one-tap favorites.
 */
export function ManualForm({
  buyerId,
  mode,
  favorites,
}: {
  buyerId: string
  mode: "blob" | "local"
  favorites: Favorite[]
}) {
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(submitEntry, { status: "idle" })
  const first = favorites[0]
  const [preset, setPreset] = useState<{ firm: string; size: string; key: number }>({
    firm: first?.firm ?? "",
    size: first && first.accountSizeCents > 0 ? String(first.accountSizeCents / 100) : "",
    key: 0,
  })
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [readId, setReadId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [clientError, setClientError] = useState<string | null>(null)
  const [clientFields, setClientFields] = useState<Record<string, string>>({})
  const [sentAt, setSentAt] = useState<number | null>(null)
  const [formKey, setFormKey] = useState(0)
  const uid = useId()

  // After a successful send, clear the form but keep the firm and size for the next one.
  if (state.status === "success" && state.at !== sentAt) {
    setSentAt(state.at)
    setFile(null)
    setPreview(null)
    setReadId(null)
    setFormKey((k) => k + 1)
  }

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const errors = { ...(state.status === "error" ? state.fields : {}), ...clientFields } as Record<string, string>
  const formError = clientError ?? (state.status === "error" ? state.message : null)
  const busy = pending || uploading
  const showSent = state.status === "success" && sentAt === state.at

  function pickFile(next: File | null) {
    setClientError(null)
    setClientFields((f) => ({ ...f, receipt: "" }))
    if (!next) return
    if (!TYPES.includes(next.type)) return setClientError("Upload a PNG, JPG or WebP image.")
    if (next.size > MAX_BYTES) return setClientError("That image is over 5 MB. Crop it or take a smaller screenshot.")
    setFile(next)
    setPreview(URL.createObjectURL(next))
    setReadId(null)
    if (!Object.values({ ...clientFields, receipt: "" }).some(Boolean)) setClientError(null)
  }

  function applyPreset(f: Favorite) {
    setPreset((p) => ({
      firm: f.firm,
      size: f.accountSizeCents > 0 ? String(f.accountSizeCents / 100) : "",
      key: p.key + 1,
    }))
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setClientError(null)
    const data = new FormData(event.currentTarget)
    const missing: Record<string, string> = {}
    if (!String(data.get("firm") ?? "").trim()) missing.firm = "Pick the firm"
    if (!String(data.get("amountPaid") ?? "").trim()) missing.amountPaid = "Enter the amount paid"
    if (!file) missing.receipt = "Attach the receipt"
    setClientFields(missing)
    if (Object.keys(missing).length) return setClientError("Fill in the highlighted fields.")

    // Upload and store the receipt once; a retry after an error reuses it.
    let id = readId
    if (!id && file) {
      setUploading(true)
      try {
        const up = new FormData()
        if (mode === "blob") {
          const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
          const blob = await upload(`incoming/${buyerId}/receipt.${ext}`, file, {
            access: "private",
            handleUploadUrl: "/cashback/upload",
            contentType: file.type,
          })
          up.set("receiptPath", blob.pathname)
        } else {
          up.set("receipt", file)
        }
        const result = await readReceiptAction(up)
        if (result.status === "error") {
          setClientError(result.message)
          setUploading(false)
          return
        }
        id = result.readId
        setReadId(id)
      } catch {
        setClientError("The upload didn't go through. Check your connection and try again.")
        setUploading(false)
        return
      }
      setUploading(false)
    }
    data.set("readId", id ?? "")
    startTransition(() => formAction(data))
  }

  return (
    <div className="flex flex-col gap-5">
      {favorites.length ? (
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <StarIcon className="size-3.5 text-primary" aria-hidden /> Your usual
          </p>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {favorites.map((f) => {
              const active =
                preset.firm.toLowerCase() === f.firm.toLowerCase() &&
                preset.size === (f.accountSizeCents > 0 ? String(f.accountSizeCents / 100) : "")
              return (
                <button
                  key={`${f.firm}-${f.accountSizeCents}`}
                  type="button"
                  onClick={() => applyPreset(f)}
                  aria-pressed={active}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-xl border py-1.5 pr-3 pl-1.5 text-sm transition-all",
                    active
                      ? "border-primary/60 bg-primary/12 shadow-[0_0_18px_-6px] shadow-primary/70"
                      : "hover:border-primary/40",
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
            className="flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-sm"
          >
            <CheckCircle2Icon className="size-4 shrink-0 text-primary" aria-hidden />
            Sent for review. Add the next one below.
          </motion.p>
        ) : null}
      </AnimatePresence>

      <form
        key={formKey}
        onSubmit={onSubmit}
        onChange={(e) => {
          const name = (e.target as unknown as HTMLInputElement).name
          if (!name || !clientFields[name]) return
          const rest = { ...clientFields, [name]: "" }
          setClientFields(rest)
          if (!Object.values(rest).some(Boolean)) setClientError(null)
        }}
        noValidate
        className="flex flex-col gap-4"
      >
        <FirmPicker
          key={`firm-${preset.key}`}
          defaultValue={preset.firm || null}
          collapseOnPick
          onChange={() => setClientFields((f) => ({ ...f, firm: "" }))}
          error={errors.firm || undefined}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Purchase date" htmlFor={`${uid}-date`} error={errors.purchaseDate}>
            <Input
              id={`${uid}-date`}
              name="purchaseDate"
              type="date"
              required
              defaultValue={today()}
              min={EARLIEST_PURCHASE_DATE}
              max={today()}
              className="h-11 w-full min-w-0"
            />
          </Field>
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
          <Field label="Account size ($)" htmlFor={`${uid}-size`} error={errors.accountSize}>
            <SizeInput key={`size-${preset.key}`} id={`${uid}-size`} defaultValue={preset.size} />
          </Field>
          <Field label="Order ID (optional)" htmlFor={`${uid}-order`} error={errors.orderId}>
            <Input
              id={`${uid}-order`}
              name="orderId"
              maxLength={100}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="From the receipt email"
              className="h-11 font-mono"
            />
          </Field>
        </div>

        <div className="flex flex-col gap-1.5" data-invalid={errors.receipt ? "true" : undefined}>
          <span className="text-sm font-medium" id={`${uid}-receipt`}>
            Receipt
          </span>
          {file && preview ? (
            <div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
              <img src={preview} alt="" className="h-14 w-12 rounded-lg object-cover object-top" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9"
                aria-label="Remove receipt"
                onClick={() => {
                  setFile(null)
                  setPreview(null)
                  setReadId(null)
                }}
              >
                <XIcon />
              </Button>
            </div>
          ) : (
            <label
              className={cn(
                "flex min-h-20 cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3 text-sm transition-colors hover:bg-primary/10 focus-within:ring-3 focus-within:ring-ring/50",
                errors.receipt && "border-destructive/60",
              )}
            >
              <ImageUpIcon className="size-5 text-primary" aria-hidden />
              <span>
                <span className="font-medium text-primary">Attach receipt</span>
                <span className="text-muted-foreground"> · screenshot, max 5 MB</span>
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-labelledby={`${uid}-receipt`}
                className="sr-only"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              />
            </label>
          )}
          {errors.receipt ? <p className="text-xs text-destructive">{errors.receipt}</p> : null}
        </div>

        {formError ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {formError}
          </p>
        ) : null}

        <Button type="submit" size="lg" disabled={busy} className="min-h-12 w-full text-base sm:w-auto sm:self-start">
          {busy ? <Loader2Icon className="animate-spin" aria-hidden /> : <SendIcon aria-hidden />}
          {uploading ? "Uploading receipt…" : pending ? "Sending…" : "Submit for review"}
        </Button>
      </form>
      {favorites.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Tip: after your first purchase, your usual firm and size show up here as one tap.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Your usual comes from what you&apos;ve bought before, most used first.
        </p>
      )}
    </div>
  )
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-invalid={error ? "true" : undefined}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
