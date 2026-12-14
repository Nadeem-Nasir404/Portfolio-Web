"use client"

import { CheckIcon, ChevronDownIcon, RotateCcwIcon, Trash2Icon, WalletIcon, XIcon } from "lucide-react"
import { Fragment, useState } from "react"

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
import { firms, liveOffer } from "@/content/site"
import { firmKey } from "@/lib/cashback/rates"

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
  first: boolean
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

const cashbackOf = (e: AdminEntry) => (e.paidAt ? e.cashbackCents : Math.round((e.amountPaidCents * e.rateBp) / 10_000))

export function EntriesPanel({ entries, initialOpen }: { entries: AdminEntry[]; initialOpen?: string | null }) {
  const [filter, setFilter] = useState<Filter>(() => (entries.some((e) => e.status === "pending") ? "pending" : "all"))
  const [openId, setOpenId] = useState(initialOpen ?? null)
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
        <Card className="py-0">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground">
              <tr className="[&>th]:px-3 [&>th]:py-3 [&>th]:font-medium">
                <th>Buyer and firm</th>
                <th className="hidden md:table-cell">Bought</th>
                <th className="hidden text-right sm:table-cell">Paid</th>
                <th className="hidden text-right md:table-cell">Cashback</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {shown.map((e) => {
                const open = openId === e.id
                const toggle = () => setOpenId(open ? null : e.id)
                return (
                  <Fragment key={e.id}>
                    <tr
                      onClick={toggle}
                      className={cn("cursor-pointer [&>td]:px-3 [&>td]:py-2.5", open ? "bg-muted/50" : "hover:bg-muted/30")}
                    >
                      <td
                        className={cn(
                          "w-full max-w-0 border-l-4",
                          e.status === "pending" && "border-l-amber-500",
                          e.status === "approved" && "border-l-emerald-500",
                          e.status === "rejected" && "border-l-destructive",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          {e.firm ? <FirmMark name={e.firm} /> : <span className="size-9 shrink-0 rounded-lg bg-muted" />}
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{e.buyerName}</span>
                            <span className="block truncate text-xs text-muted-foreground">{e.firm || "Firm unknown"}
                              <span className="sm:hidden">
                                {" · "}
                                {e.amountPaidCents > 0 ? formatUsd(e.amountPaidCents) : "amount needed"}
                              </span>
                            </span>
                          </span>
                        </span>
                      </td>
                      <td className="hidden whitespace-nowrap text-muted-foreground md:table-cell">
                        {formatDate(e.purchaseDate)}
                      </td>
                      <td className="hidden text-right font-mono whitespace-nowrap tabular-nums sm:table-cell">
                        {e.amountPaidCents > 0 ? (
                          formatUsd(e.amountPaidCents)
                        ) : (
                          <span className="text-amber-700 dark:text-amber-300">Needed</span>
                        )}
                      </td>
                      <td className="hidden text-right font-mono whitespace-nowrap tabular-nums md:table-cell">
                        {formatUsd(cashbackOf(e))}
                        <span className="block text-[11px] text-muted-foreground">
                          {e.paidAt ? "paid" : formatRate(e.rateBp)}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={e.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-label={`Details for ${e.buyerName}`}
                          onClick={(event) => {
                            event.stopPropagation()
                            toggle()
                          }}
                          className="flex size-8 items-center justify-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
                        </button>
                      </td>
                    </tr>
                    {open ? (
                      <tr className="bg-muted/20">
                        <td colSpan={6} className="p-3 md:p-4">
                          <EntryDetail entry={e} />
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}

/** The firm's time-limited code, if it was running on the purchase date. */
const offerFor = (e: AdminEntry) => {
  const firm = firms.find((f) => firmKey(f.name) === firmKey(e.firm))
  return firm ? liveOffer(firm, new Date(e.purchaseDate)) : null
}

function EntryDetail({ entry: e }: { entry: AdminEntry }) {
  const receipt = `/cashback/admin/receipt/${e.id}`
  const missing = missingOf(e)
  const facts = [
    ["Order ID", e.orderId || "Missing"],
    ["Account size", e.accountSizeCents > 0 ? formatUsd(e.accountSizeCents) : "Unknown"],
    ["Bought", formatDate(e.purchaseDate)],
    ["Cashback", `${formatUsd(cashbackOf(e))} at ${formatRate(e.rateBp)}`],
    ["At this firm", e.first ? "First purchase" : "Later purchase"],
    ...(e.paidAt ? [["Paid on", new Date(e.paidAt).toLocaleDateString()]] : []),
  ]
  return (
    <div className="flex flex-col gap-4 md:flex-row">
      <a
        href={receipt}
        target="_blank"
        rel="noreferrer"
        className="block h-72 w-full shrink-0 overflow-hidden rounded-lg border bg-muted md:w-60"
        aria-label={`Open receipt from ${e.buyerName}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image */}
        <img src={receipt} alt="" loading="lazy" className="size-full object-contain" />
      </a>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="[overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>
        <ReadFlags aiRead={e.aiRead} buyerEdits={e.buyerEdits} missing={missing} offerCode={offerFor(e)?.code} />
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
    </div>
  )
}
