"use client"

import { upload } from "@vercel/blob/client"
import { CheckCircle2Icon, ImageUpIcon, Loader2Icon, XIcon } from "lucide-react"
import { useActionState, useEffect, useRef, useState, startTransition } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { submitEntry, type SubmitState } from "@/lib/cashback/buyer-actions"
import { cn } from "@/lib/utils"

const MAX_BYTES = 5 * 1024 * 1024
const TYPES = ["image/png", "image/jpeg", "image/webp"]

function today() {
  const d = new Date()
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

export function SubmitForm({ buyerId, mode }: { buyerId: string; mode: "blob" | "local" }) {
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(submitEntry, {
    status: "idle",
  })
  const [formKey, setFormKey] = useState(0)
  const [showSuccess, setShowSuccess] = useState(false)
  const [lastSuccessAt, setLastSuccessAt] = useState<number | null>(null)
  const [uploading, setUploading] = useState(false)
  const [clientError, setClientError] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const successRef = useRef<HTMLDivElement>(null)

  // Show the success panel once per successful submit.
  if (state.status === "success" && state.at !== lastSuccessAt) {
    setLastSuccessAt(state.at)
    setShowSuccess(true)
    setFile(null)
    setPreview(null)
    setFormKey((k) => k + 1)
  }

  // A receipt the server refused is dropped so the buyer picks another one.
  const [seenState, setSeenState] = useState(state)
  if (state !== seenState) {
    setSeenState(state)
    if (state.status === "error" && state.fields.receipt) {
      setFile(null)
      setPreview(null)
    }
  }

  useEffect(() => {
    if (showSuccess) successRef.current?.focus()
  }, [showSuccess])

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const busy = pending || uploading
  const fieldErrors = state.status === "error" ? state.fields : {}
  const formError = clientError ?? (state.status === "error" ? state.message : null)

  function pickFile(next: File | null) {
    setClientError(null)
    if (!next) {
      setFile(null)
      setPreview(null)
      return
    }
    if (!TYPES.includes(next.type)) {
      setClientError("Upload a PNG, JPG or WebP image.")
      return
    }
    if (next.size > MAX_BYTES) {
      setClientError("That image is over 5 MB. Crop it or take a smaller screenshot.")
      return
    }
    setFile(next)
    setPreview(URL.createObjectURL(next))
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setClientError(null)
    const form = event.currentTarget
    const data = new FormData(form)
    data.delete("receipt")
    if (!file) {
      setClientError("Attach a receipt screenshot.")
      return
    }
    if (mode === "blob") {
      setUploading(true)
      try {
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
        const blob = await upload(`incoming/${buyerId}/receipt.${ext}`, file, {
          access: "private",
          handleUploadUrl: "/cashback/upload",
          contentType: file.type,
        })
        data.set("receiptPath", blob.pathname)
      } catch {
        setClientError("The upload didn't go through. Check your connection and try again.")
        setUploading(false)
        return
      }
      setUploading(false)
    } else {
      data.set("receipt", file)
    }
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
          <p className="font-serif text-lg">Receipt received</p>
          <p className="text-sm text-muted-foreground">
            {state.status === "success" ? state.message : null} You&apos;ll see it in the list below.
          </p>
        </div>
        <Button size="lg" className="min-h-11" onClick={() => setShowSuccess(false)}>
          Submit another
        </Button>
      </div>
    )
  }

  return (
    <form key={formKey} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Purchase date" name="purchaseDate" error={fieldErrors.purchaseDate}>
          <Input
            id="purchaseDate"
            name="purchaseDate"
            type="date"
            required
            defaultValue={today()}
            max={today()}
            className="h-11"
          />
        </FormField>
        <FormField label="Firm" name="firm" error={fieldErrors.firm}>
          <Input
            id="firm"
            name="firm"
            required
            maxLength={80}
            autoComplete="off"
            placeholder="e.g. Apex, Topstep"
            className="h-11"
          />
        </FormField>
        <FormField label="Account size ($)" name="accountSize" error={fieldErrors.accountSize}>
          <Input
            id="accountSize"
            name="accountSize"
            required
            inputMode="decimal"
            autoComplete="off"
            placeholder="50000"
            className="h-11"
          />
        </FormField>
        <FormField label="Amount paid ($)" name="amountPaid" error={fieldErrors.amountPaid}>
          <Input
            id="amountPaid"
            name="amountPaid"
            required
            inputMode="decimal"
            autoComplete="off"
            placeholder="149.00"
            className="h-11"
          />
        </FormField>
        <FormField
          label="Order ID"
          name="orderId"
          error={fieldErrors.orderId}
          className="sm:col-span-2"
        >
          <Input
            id="orderId"
            name="orderId"
            required
            maxLength={100}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="From the firm's receipt email"
            className="h-11 font-mono"
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium" id="receipt-label">
          Receipt screenshot
        </span>
        {file && preview ? (
          <div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
            <img src={preview} alt="" className="size-16 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{file.name}</p>
              <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              aria-label="Remove image"
              onClick={() => pickFile(null)}
            >
              <XIcon />
            </Button>
          </div>
        ) : (
          <label
            className={cn(
              "flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 text-center text-sm transition-colors hover:bg-primary/10 focus-within:ring-3 focus-within:ring-ring/50",
              fieldErrors.receipt && "border-destructive/60",
            )}
          >
            <ImageUpIcon className="size-6 text-primary" aria-hidden />
            <span>
              <span className="font-medium text-primary">Choose an image</span>
              <span className="text-muted-foreground"> · PNG, JPG, WebP, max 5 MB</span>
            </span>
            <input
              type="file"
              name="receipt"
              accept="image/png,image/jpeg,image/webp"
              aria-labelledby="receipt-label"
              className="sr-only"
              onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
            />
          </label>
        )}
        {fieldErrors.receipt ? <p className="text-xs text-destructive">{fieldErrors.receipt}</p> : null}
      </div>

      {formError ? (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={busy} className="min-h-12 w-full text-base sm:w-auto sm:self-start">
        {busy ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
        {uploading ? "Uploading…" : pending ? "Checking receipt…" : "Submit purchase"}
      </Button>
    </form>
  )
}

function FormField({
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
