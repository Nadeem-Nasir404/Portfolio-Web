"use client"

import { AlertTriangleIcon, CheckCircle2Icon, Loader2Icon, PencilIcon, ScanTextIcon, SparklesIcon, XCircleIcon } from "lucide-react"
import { toast } from "sonner"
import { useActionState, useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { firms } from "@/content/site"
import { EARLIEST_PURCHASE_DATE } from "@/lib/cashback/config"
import { rereadReceiptAction, updateEntryDetailsAction, type FormState } from "@/lib/cashback/admin-actions"
import type { BuyerEdits, EditableField } from "@/lib/cashback/data"
import { formatDate, formatUsd } from "@/lib/cashback/format"
import type { ReceiptRead } from "@/lib/cashback/receipt-reader"
import { cn } from "@/lib/utils"

const CODE = "NADXBT"

const labels: Record<EditableField, string> = {
  firm: "firm",
  accountSizeCents: "account size",
  amountPaidCents: "amount",
  orderId: "order ID",
  purchaseDate: "date",
}

function show(field: EditableField, value: string | number | null) {
  if (value === null || value === "") return "nothing"
  if (field === "accountSizeCents" || field === "amountPaidCents") return formatUsd(Number(value))
  if (field === "purchaseDate") return formatDate(String(value))
  return String(value)
}

/** Flags from the AI read: how it went, the referral code, and fields the buyer changed. */
export function ReadFlags({
  aiRead,
  buyerEdits,
  missing,
  offerCode,
}: {
  /** A time-limited code that also counts for this entry's firm. */
  offerCode?: string
  aiRead: ReceiptRead | null
  buyerEdits: BuyerEdits | null
  missing: string[]
}) {
  const chips: {
    tone: "good" | "warn" | "bad" | "muted"
    icon: React.ReactNode
    text: string
  }[] = []
  if (!aiRead) chips.push({ tone: "muted", icon: null, text: "Entered by hand" })
  else if (aiRead.status === "read") chips.push({ tone: "good", icon: <SparklesIcon />, text: "Read by AI" })
  else if (aiRead.status === "failed")
    chips.push({
      tone: "warn",
      icon: <AlertTriangleIcon />,
      text: "AI couldn't read it",
    })
  else chips.push({ tone: "muted", icon: null, text: "AI reading off" })

  if (aiRead?.status === "read") {
    if (offerCode && aiRead.codeOnReceipt?.toUpperCase() === offerCode)
      chips.push({
        tone: "good",
        icon: <CheckCircle2Icon />,
        text: `${offerCode} on receipt, check my partner panel`,
      })
    else if (aiRead.codeSeen)
      chips.push({
        tone: "good",
        icon: <CheckCircle2Icon />,
        text: `${CODE} on receipt`,
      })
    else if (aiRead.codeOnReceipt)
      chips.push({
        tone: "bad",
        icon: <XCircleIcon />,
        text: `Code ${aiRead.codeOnReceipt}, not ${CODE}`,
      })
    else
      chips.push({
        tone: "warn",
        icon: <AlertTriangleIcon />,
        text: `${CODE} not seen`,
      })
  }
  if (missing.length)
    chips.push({
      tone: "warn",
      icon: <AlertTriangleIcon />,
      text: `Needs ${missing.join(", ")}`,
    })

  const edits = Object.entries(buyerEdits ?? {}) as [EditableField, string | number | null][]
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <span
            key={c.text}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] [&_svg]:size-3",
              c.tone === "good" && "border-primary/40 bg-primary/10 text-primary",
              c.tone === "warn" && "border-warning/50 bg-warning/15 text-warning",
              c.tone === "bad" && "border-destructive/50 bg-destructive/15 text-destructive",
              c.tone === "muted" && "text-muted-foreground",
            )}
          >
            {c.icon}
            {c.text}
          </span>
        ))}
      </div>
      {edits.length ? (
        <ul className="flex flex-col gap-0.5 text-xs text-warning">
          {edits.map(([field, read]) => (
            <li key={field} className="flex items-start gap-1">
              <AlertTriangleIcon className="mt-px size-3 shrink-0" aria-hidden />
              Buyer changed the {labels[field]}. Receipt said {show(field, read)}.
            </li>
          ))}
        </ul>
      ) : null}
      {aiRead?.note ? <p className="text-xs text-muted-foreground">AI note: {aiRead.note}</p> : null}
    </div>
  )
}

type Details = {
  id: string
  purchaseDate: string
  firm: string
  accountSizeCents: number
  amountPaidCents: number
  orderId: string
}

const money = (cents: number) => (cents > 0 ? (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2) : "")

/** Inline form to correct or fill in an entry's details. */
export function EditDetails({ entry, missing }: { entry: Details; missing: boolean }) {
  const [open, setOpen] = useState(false)
  const [state, action, pending] = useActionState<FormState, FormData>(updateEntryDetailsAction, { status: "idle" })
  const errors = state.status === "error" ? (state.fields ?? {}) : {}

  if (!open) {
    return missing ? (
      <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)} className="self-start">
        <PencilIcon aria-hidden /> Add missing details
      </Button>
    ) : (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-8 items-center gap-1 self-start text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <PencilIcon className="size-3" aria-hidden /> Edit details
      </button>
    )
  }

  const listId = `firms-${entry.id}`
  return (
    <form action={action} className="flex flex-col gap-2 rounded-lg border border-dashed p-2.5">
      <input type="hidden" name="id" value={entry.id} />
      <datalist id={listId}>
        {firms.map((f) => (
          <option key={f.id} value={f.name} />
        ))}
      </datalist>
      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
        <Small label="Firm" error={errors.firm} className="min-[420px]:col-span-2">
          <Input name="firm" list={listId} defaultValue={entry.firm} className="h-10 w-full min-w-0" />
        </Small>
        <Small label="Date" error={errors.purchaseDate}>
          <Input name="purchaseDate" type="date" min={EARLIEST_PURCHASE_DATE} defaultValue={entry.purchaseDate} className="h-10 w-full min-w-0" />
        </Small>
        <Small label="Order ID (optional)" error={errors.orderId}>
          <Input name="orderId" defaultValue={entry.orderId} className="h-10 w-full min-w-0 font-mono" />
        </Small>
        <Small label="Account size ($)" error={errors.accountSize}>
          <Input
            name="accountSize"
            inputMode="decimal"
            defaultValue={money(entry.accountSizeCents)}
            className="h-10 w-full min-w-0"
          />
        </Small>
        <Small label="Amount paid ($)" error={errors.amountPaid}>
          <Input
            name="amountPaid"
            inputMode="decimal"
            defaultValue={money(entry.amountPaidCents)}
            className="h-10 w-full min-w-0"
          />
        </Small>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? <Loader2Icon className="animate-spin" aria-hidden /> : null} Save details
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Close
        </Button>
        {state.status === "error" ? <span className="text-xs text-destructive">{state.message}</span> : null}
        {state.status === "success" ? <span className="text-xs text-primary">Saved</span> : null}
      </div>
    </form>
  )
}

function Small({
  label,
  error,
  className,
  children,
}: {
  label: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1 text-xs", className)}>
      <span className="text-muted-foreground">{label}</span>
      {children}
      {error ? <span className="text-destructive">{error}</span> : null}
    </label>
  )
}

/** Runs the AI receipt read again, for receipts it couldn't read the first time. Only the AI flags change. */
export function RereadReceipt({ entryId, label = "Read receipt again" }: { entryId: string; label?: string }) {
  const [pending, start] = useTransition()
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="min-h-10 w-fit"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const data = new FormData()
          data.set("id", entryId)
          const result = await rereadReceiptAction(data)
          toast(result.message)
        })
      }
    >
      {pending ? <Loader2Icon className="animate-spin" aria-hidden /> : <ScanTextIcon aria-hidden />}
      {pending ? "Reading…" : label}
    </Button>
  )
}
