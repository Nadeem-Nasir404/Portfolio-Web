"use client"

import { CheckIcon, ChevronDownIcon, RotateCcwIcon, Trash2Icon, WalletIcon, XIcon } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Fragment, useState } from "react"

import { FirmMark } from "../_components/firm-mark"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { bulkEntryAction, saveEntryNoteAction, updateEntryAction } from "@/lib/cashback/admin-actions"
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
  adminNote: string | null
  rejectReason: string | null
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

export function EntriesPanel({ entries }: { entries: AdminEntry[] }) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const filter = (filters.includes(params.get("status") as Filter) ? params.get("status") : entries.some((e) => e.status === "pending") ? "pending" : "all") as Filter
  const query = params.get("q") ?? ""
  const from = params.get("from") ?? ""
  const to = params.get("to") ?? ""
  const firm = params.get("firm") ?? ""
  const paid = params.get("paid") ?? ""
  const sort = params.get("sort") ?? "newest"
  const openId = params.get("open")
  const setParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString())
    for (const [key, value] of Object.entries(patch)) {
      if (!value) next.delete(key)
      else next.set(key, value)
    }
    const s = next.toString()
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false })
  }
  const q = query.trim().toLowerCase()
  const shown = entries
    .filter((e) => {
      if (filter !== "all" && e.status !== filter) return false
      if (q && !`${e.buyerName} ${e.firm} ${e.orderId}`.toLowerCase().includes(q)) return false
      if (from && e.purchaseDate < from) return false
      if (to && e.purchaseDate > to) return false
      if (firm && !e.firm.toLowerCase().includes(firm.toLowerCase())) return false
      if (paid === "yes" && !e.paidAt) return false
      if (paid === "no" && e.paidAt) return false
      return true
    })
    .sort((a, b) => {
      if (sort === "amount") return b.amountPaidCents - a.amountPaidCents
      if (sort === "oldest") return a.createdAt < b.createdAt ? -1 : 1
      return a.createdAt < b.createdAt ? 1 : -1
    })
  const count = (f: Filter) => (f === "all" ? entries.length : entries.filter((e) => e.status === f).length)
  const openEntry = entries.find((e) => e.id === openId) ?? null
  const [picked, setPicked] = useState<string[]>([])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Filter entries" className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setParams({ status: f })}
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
          onChange={(e) => setParams({ q: e.target.value || null })}
          placeholder="Search buyer, firm, order ID"
          aria-label="Search entries"
          className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-xs"
        />
        <input type="date" value={from} onChange={(e) => setParams({ from: e.target.value || null })} aria-label="From" className="h-11 rounded-lg border px-2 text-sm" />
        <input type="date" value={to} onChange={(e) => setParams({ to: e.target.value || null })} aria-label="To" className="h-11 rounded-lg border px-2 text-sm" />
        <input value={firm} onChange={(e) => setParams({ firm: e.target.value || null })} placeholder="Firm" aria-label="Firm" className="h-11 rounded-lg border px-2 text-sm" />
        <select value={paid} onChange={(e) => setParams({ paid: e.target.value || null })} aria-label="Paid" className="h-11 rounded-lg border bg-background px-2 text-sm">
          <option value="">Paid or not</option>
          <option value="yes">Paid</option>
          <option value="no">Unpaid</option>
        </select>
        <select value={sort} onChange={(e) => setParams({ sort: e.target.value })} aria-label="Sort" className="h-11 rounded-lg border bg-background px-2 text-sm">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="amount">Amount</option>
        </select>
      </div>

      {picked.length > 0 ? (
        <form
          action={bulkEntryAction}
          onSubmit={(event) => {
            if (!window.confirm(`Apply this to ${picked.length} receipts?`)) event.preventDefault()
          }}
          className="flex flex-wrap items-center gap-2"
        >
          {picked.map((id) => (
            <input key={id} type="hidden" name="id" value={id} />
          ))}
          <span className="text-sm text-muted-foreground">{picked.length} selected</span>
          <Button type="submit" name="action" value="approve" size="sm" className="min-h-11">Approve</Button>
          <input name="reason" placeholder="Reject reason" aria-label="Reject reason for selected" className="h-11 rounded-lg border px-2 text-sm" />
          <Button type="submit" name="action" value="reject" size="sm" variant="destructive" className="min-h-11">Reject</Button>
          <Button type="submit" name="action" value="paid" size="sm" variant="outline" className="min-h-11">Mark paid</Button>
        </form>
      ) : null}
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
                const toggle = () => setParams({ open: open ? null : e.id })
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
                          <input
                            type="checkbox"
                            checked={picked.includes(e.id)}
                            aria-label={`Select ${e.buyerName}`}
                            className="size-5 shrink-0"
                            onClick={(event) => event.stopPropagation()}
                            onChange={(event) =>
                              setPicked((cur) => (event.target.checked ? [...cur, e.id] : cur.filter((id) => id !== e.id)))
                            }
                          />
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
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}
      {openEntry ? (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-black/40 md:items-stretch">
          <button type="button" className="absolute inset-0" aria-label="Close review" onClick={() => setParams({ open: null })} />
          <div className="relative z-10 max-h-[88dvh] w-full overflow-y-auto rounded-t-3xl bg-background p-4 shadow-2xl md:h-full md:max-h-none md:w-[32rem] md:rounded-none">
            <EntryDetail entry={openEntry} />
          </div>
        </div>
      ) : null}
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
    <div className="flex flex-col gap-4">
      <a
        href={receipt}
        target="_blank"
        rel="noreferrer"
        className="block h-72 w-full overflow-hidden rounded-lg border bg-muted"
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
        <form action={saveEntryNoteAction} className="flex flex-col gap-2">
          <label htmlFor={`note-${e.id}`} className="text-xs text-muted-foreground">Admin note</label>
          <textarea id={`note-${e.id}`} name="note" defaultValue={e.adminNote ?? ""} rows={3} className="rounded-lg border bg-background p-2 text-sm" />
          <input type="hidden" name="id" value={e.id} />
          <Button type="submit" size="sm" variant="outline" className="min-h-11 w-fit">Save note</Button>
        </form>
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
            <>
              <input name="reason" placeholder="Reject reason (optional)" aria-label="Reject reason" className="h-11 min-w-40 flex-1 rounded-lg border px-2 text-sm" />
              <Button type="submit" name="action" value="reject" size="sm" variant="destructive">
                <XIcon aria-hidden /> Reject
              </Button>
            </>
          ) : null}
          {e.rejectReason ? <p className="w-full text-sm text-destructive">Reason: {e.rejectReason}</p> : null}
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
