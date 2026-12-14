"use client"

import { CheckIcon, RotateCcwIcon, Trash2Icon, WalletIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { FirmMark } from "../_components/firm-mark"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { updateEntryAction } from "@/lib/cashback/admin-actions"
import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
import type { BuyerEdits } from "@/lib/cashback/data"
import type { EntryStatus } from "@/lib/cashback/rates"
import type { ReceiptRead } from "@/lib/cashback/receipt-reader"
import { cn } from "@/lib/utils"

import { StatusBadge } from "../_components/status-badge"
import { EditDetails, ReadFlags } from "./entry-review"

export type AdminEntry = {
  id: string
  buyerName: string
  purchaseDate: string
  firm: string
  accountSizeCents: number
  amountPaidCents: number
  orderId: string
  status: EntryStatus
  rateBp: number
  approvedBeforeCents: number
  cashbackCents: number
  paidAt: string | null
  createdAt: string
  aiRead: ReceiptRead | null
  buyerEdits: BuyerEdits | null
}

function missingOf(e: AdminEntry) {
  const missing: string[] = []
  if (!e.firm) missing.push("firm")
  if (!(e.amountPaidCents > 0)) missing.push("amount")
  if (!e.orderId) missing.push("order ID")
  return missing
}

const filters = ["pending", "approved", "rejected", "all"] as const
type Filter = (typeof filters)[number]

export function EntriesPanel({ entries }: { entries: AdminEntry[] }) {
  const [filter, setFilter] = useState<Filter>("pending")
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const shown = entries.filter(
    (e) =>
      (filter === "all" || e.status === filter) &&
      (!q || `${e.buyerName} ${e.firm} ${e.orderId}`.toLowerCase().includes(q)),
  )
  const count = (f: Filter) => (f === "all" ? entries.length : entries.filter((e) => e.status === f).length)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Filter entries" className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "min-h-9 rounded-full border px-3 text-sm capitalize transition-colors",
                filter === f
                  ? "border-primary/50 bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {f} <span className="font-mono text-xs opacity-70">{count(f)}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search buyer, firm, order ID"
          aria-label="Search entries"
          className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-xs"
        />
      </div>

      {shown.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">No entries here.</CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {shown.map((e) => (
            <li key={e.id}>
              <EntryCard entry={e} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function EntryCard({ entry: e }: { entry: AdminEntry }) {
  const receipt = `/cashback/admin/receipt/${e.id}`
  const missing = missingOf(e)
  return (
    <Card size="sm" className="h-full">
      <CardContent className="flex flex-col gap-3 sm:flex-row">
        <a
          href={receipt}
          target="_blank"
          rel="noreferrer"
          className="block h-32 w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:size-28"
          aria-label={`Open receipt from ${e.buyerName}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image */}
          <img src={receipt} alt="" loading="lazy" className="size-full object-cover object-top" />
        </a>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium [overflow-wrap:anywhere]">
                {e.firm ? <FirmMark name={e.firm} className="size-6 rounded-md text-[9px]" /> : null}
                {e.buyerName} · {e.firm || "Firm unknown"}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDate(e.purchaseDate)} · {e.accountSizeCents > 0 ? formatUsd(e.accountSizeCents) : "size unknown"}{" "}
                · <span className="font-mono">{e.orderId ? `#${e.orderId}` : "no order ID"}</span>
              </p>
            </div>
            <StatusBadge status={e.status} className="shrink-0" />
          </div>
          <p className="text-sm">
            {e.amountPaidCents > 0 ? (
              <>
                Paid <span className="font-medium">{formatUsd(e.amountPaidCents)}</span>
              </>
            ) : (
              <span className="text-amber-700 dark:text-amber-300">Amount needed</span>
            )}
            <span className="text-muted-foreground">
              {" "}
              · {formatRate(e.rateBp)} → {formatUsd(e.paidAt ? e.cashbackCents : Math.round((e.amountPaidCents * e.rateBp) / 10_000))}
            </span>
          </p>
          <p className="text-xs text-muted-foreground">
            {formatUsd(e.approvedBeforeCents)} approved before this
            {e.paidAt ? ` · paid ${new Date(e.paidAt).toLocaleDateString()}` : ""}
          </p>
          <ReadFlags aiRead={e.aiRead} buyerEdits={e.buyerEdits} missing={missing} />
          {!e.paidAt ? <EditDetails entry={e} missing={missing.length > 0} /> : null}
          <form action={updateEntryAction} className="flex flex-wrap gap-1.5">
            <input type="hidden" name="id" value={e.id} />
            {e.status !== "approved" ? (
              <Button
                type="submit"
                name="action"
                value="approve"
                size="sm"
                disabled={missing.length > 0}
                title={missing.length ? `Fill in the ${missing.join(", ")} first` : undefined}
              >
                <CheckIcon aria-hidden /> Approve
              </Button>
            ) : null}
            {e.status !== "rejected" && !e.paidAt ? (
              <Button type="submit" name="action" value="reject" size="sm" variant="destructive">
                <XIcon aria-hidden /> Reject
              </Button>
            ) : null}
            {e.status === "approved" && !e.paidAt ? (
              <Button type="submit" name="action" value="paid" size="sm" variant="outline">
                <WalletIcon aria-hidden /> Mark paid
              </Button>
            ) : null}
            {e.status === "approved" && e.paidAt ? (
              <Button type="submit" name="action" value="unpaid" size="sm" variant="ghost">
                <RotateCcwIcon aria-hidden /> Undo paid
              </Button>
            ) : null}
            {e.status !== "pending" && !e.paidAt ? (
              <Button type="submit" name="action" value="pending" size="sm" variant="ghost">
                <RotateCcwIcon aria-hidden /> Back to pending
              </Button>
            ) : null}
            {!e.paidAt ? (
              <Button
                type="submit"
                name="action"
                value="delete"
                size="sm"
                variant="ghost"
                className="ml-auto text-destructive"
                onClick={(event) => {
                  if (!window.confirm("Delete this entry and its receipt? This can't be undone.")) event.preventDefault()
                }}
              >
                <Trash2Icon aria-hidden /> Delete
              </Button>
            ) : null}
          </form>
        </div>
      </CardContent>
    </Card>
  )
}
