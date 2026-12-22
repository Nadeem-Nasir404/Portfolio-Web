"use client"

import { CheckCircle2Icon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, InboxIcon, RotateCcwIcon, SlidersHorizontalIcon, Trash2Icon, WalletIcon, XCircleIcon, XIcon } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Fragment, useEffect, useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { FirmMark } from "../_components/firm-mark"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { bulkEntryAction, saveEntryNoteAction, updateEntryAction } from "@/lib/cashback/admin-actions"
import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
import type { BuyerEdits } from "@/lib/cashback/data"
import type { EntryStatus } from "@/lib/cashback/rates"
import type { ReceiptRead } from "@/lib/cashback/receipt-reader"
import { cn } from "@/lib/utils"

import { StatTile } from "../_components/stat-tile"
import { StatusBadge } from "../_components/status-badge"
import { EditDetails, ReadFlags, RereadReceipt } from "./entry-review"
import { ConfirmSubmit } from "./confirm"
import { Modal } from "@/components/modal"
import { firms, liveOffer } from "@/content/site"
import { firmKey } from "@/lib/cashback/rates"
import { payoutTxUrl } from "@/lib/cashback/payout"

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
  payoutTx?: string | null
}

function missingOf(e: AdminEntry) {
  const missing: string[] = []
  if (!e.firm) missing.push("firm")
  if (!(e.amountPaidCents > 0)) missing.push("amount")
  return missing
}

const filters = ["pending", "approved", "rejected", "all"] as const
type Filter = (typeof filters)[number]

const ageOf = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
  return days <= 0 ? "today" : days === 1 ? "1 day ago" : `${days} days ago`
}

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
  const activeFilters = [from, to, firm, paid].filter(Boolean).length
  const [moreOpen, setMoreOpen] = useState(activeFilters > 0)
  const openIndex = openEntry ? shown.findIndex((e) => e.id === openEntry.id) : -1
  const step = (dir: -1 | 1) => {
    const next = shown[openIndex + dir]
    if (next) setParams({ open: next.id })
  }
  useEffect(() => {
    if (!openId) return
    const onKey = (event: KeyboardEvent) => {
      const el = event.target as HTMLElement | null
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return
      // A popup (reject, delete) handles its own keys.
      if (document.querySelector("dialog[open]")) return
      if (event.key === "Escape") setParams({ open: null })
      if (event.key === "ArrowRight" || event.key === "j") step(1)
      if (event.key === "ArrowLeft" || event.key === "k") step(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers read current params each render
  }, [openId, openIndex, shown.length])
  const cash = (list: AdminEntry[]) => list.reduce((s, e) => s + cashbackOf(e), 0)
  const pendingList = entries.filter((e) => e.status === "pending")
  const toPay = entries.filter((e) => e.status === "approved" && !e.paidAt)
  const paidList = entries.filter((e) => e.paidAt)
  const rejectedList = entries.filter((e) => e.status === "rejected")

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile icon={<ClockIcon />} tone="warn" label="Waiting" value={pendingList.length} note={`${formatUsd(cash(pendingList))} if approved`} />
        <StatTile icon={<CheckCircle2Icon />} tone="accent" label="Approved, unpaid" value={formatUsd(cash(toPay))} note={`${toPay.length} to pay`} />
        <StatTile icon={<WalletIcon />} tone="good" label="Paid out" value={formatUsd(cash(paidList))} note={`${paidList.length} entries`} />
        <StatTile icon={<XCircleIcon />} tone="bad" label="Rejected" value={rejectedList.length} note="Not eligible" />
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <div role="tablist" aria-label="Filter entries" className="flex w-full gap-1 overflow-x-auto rounded-full bg-muted p-1 sm:w-fit">
          {filters.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setParams({ status: f })}
              className={cn(
                "min-h-9 shrink-0 rounded-full px-4 text-sm capitalize transition-colors",
                filter === f
                  ? "bg-card font-medium text-foreground shadow-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground",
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
          className="h-11 min-h-11 min-w-56 flex-1 rounded-xl border border-input bg-card px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <button
          type="button"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((v) => !v)}
          className="flex h-11 min-h-11 items-center gap-2 rounded-xl border border-input bg-card px-3 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <SlidersHorizontalIcon className="size-4" aria-hidden /> Filters
          {activeFilters ? <span className="rounded-full bg-primary/15 px-1.5 text-xs font-medium text-primary">{activeFilters}</span> : null}
        </button>
        <select value={sort} onChange={(e) => setParams({ sort: e.target.value })} aria-label="Sort" className="h-10 rounded-xl border border-input bg-card px-2 text-sm">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="amount">Biggest</option>
        </select>
      </div>
      {moreOpen ? (
        <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border bg-muted/30 p-3">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            From
            <input type="date" value={from} onChange={(e) => setParams({ from: e.target.value || null })} className="h-10 rounded-xl border border-input bg-card px-2 text-sm text-foreground" />
          </label>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            To
            <input type="date" value={to} onChange={(e) => setParams({ to: e.target.value || null })} className="h-10 rounded-xl border border-input bg-card px-2 text-sm text-foreground" />
          </label>
          <input value={firm} onChange={(e) => setParams({ firm: e.target.value || null })} placeholder="Firm" aria-label="Firm" className="h-10 w-36 rounded-xl border border-input bg-card px-3 text-sm" />
          <select value={paid} onChange={(e) => setParams({ paid: e.target.value || null })} aria-label="Paid" className="h-10 rounded-xl border border-input bg-card px-2 text-sm">
            <option value="">Paid or not</option>
            <option value="yes">Paid</option>
            <option value="no">Unpaid</option>
          </select>
          {activeFilters ? (
            <button type="button" onClick={() => setParams({ from: null, to: null, firm: null, paid: null })} className="ml-auto text-sm text-muted-foreground underline-offset-4 hover:underline">
              Clear filters
            </button>
          ) : null}
        </div>
      ) : null}

      {picked.length > 0 ? <BulkBar picked={picked} onDone={() => setPicked([])} onClear={() => setPicked([])} /> : null}
      {shown.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <InboxIcon className="size-6" aria-hidden />
            </span>
            <p className="font-medium">{entries.length === 0 ? "No purchases yet" : "Nothing matches"}</p>
            <p className="text-sm text-muted-foreground">
              {entries.length === 0 ? "Receipts show up here as soon as a buyer submits one." : "Try another tab or clear the filters."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden py-0">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground">
              <tr className="[&>th]:px-3 [&>th]:py-3 [&>th]:font-medium">
                <th>
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      aria-label="Select all shown"
                      className="size-5 shrink-0"
                      checked={shown.length > 0 && shown.every((e) => picked.includes(e.id))}
                      onChange={(event) => setPicked(event.target.checked ? shown.map((e) => e.id) : [])}
                    />
                    Buyer and firm
                  </span>
                </th>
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
                      className={cn("cursor-pointer transition-colors [&>td]:px-3 [&>td]:py-3", open ? "bg-primary/5" : picked.includes(e.id) ? "bg-muted/60" : "hover:bg-muted/30")}
                    >
                      <td
                        className={cn(
                          "w-full max-w-0 border-l-4",
                          e.status === "pending" && "border-l-warning",
                          e.status === "approved" && "border-l-success",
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
                            <span className="block truncate text-xs text-muted-foreground">
                              {/* On phones the amount leads, so a long firm name is what gets cut, not the money. */}
                              <span className="font-medium text-foreground tabular-nums sm:hidden">
                                {e.amountPaidCents > 0 ? formatUsd(e.amountPaidCents) : <span className="text-warning">Amount needed</span>}
                                {" · "}
                              </span>
                              {e.firm || "Firm unknown"}
                              {e.status === "pending" ? (
                                <span className="text-warning">
                                  {" · "}
                                  <span className="hidden sm:inline">waiting </span>
                                  {ageOf(e.createdAt).replace(" ago", "")}
                                </span>
                              ) : null}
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
                          <span className="text-warning">Needed</span>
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
          <div className="relative z-10 flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-background shadow-2xl md:h-full md:max-h-none md:w-[34rem] md:rounded-none md:border-l">
            <header className="flex items-center gap-3 border-b px-4 py-3">
              {openEntry.firm ? <FirmMark name={openEntry.firm} /> : <span className="size-9 shrink-0 rounded-lg bg-muted" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{openEntry.buyerName}</p>
                <p className="truncate text-xs text-muted-foreground">{openEntry.firm || "Firm unknown"} · {formatDate(openEntry.purchaseDate)}</p>
              </div>
              <StatusBadge status={openEntry.status} />
              <div className="flex items-center" role="group" aria-label="Browse entries">
                <button type="button" onClick={() => step(-1)} disabled={openIndex <= 0} aria-label="Previous entry" className="grid size-9 place-items-center rounded-full hover:bg-muted disabled:opacity-30">
                  <ChevronLeftIcon className="size-4" aria-hidden />
                </button>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">{openIndex + 1}/{shown.length}</span>
                <button type="button" onClick={() => step(1)} disabled={openIndex < 0 || openIndex >= shown.length - 1} aria-label="Next entry" className="grid size-9 place-items-center rounded-full hover:bg-muted disabled:opacity-30">
                  <ChevronRightIcon className="size-4" aria-hidden />
                </button>
              </div>
              <button type="button" onClick={() => setParams({ open: null })} aria-label="Close review" className="grid size-10 place-items-center rounded-full border hover:bg-muted">
                <XIcon className="size-4" aria-hidden />
              </button>
            </header>
            <EntryDetail key={openEntry.id} entry={openEntry} />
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
  const missing = missingOf(e)
  const receipt = `/cashback/admin/receipt/${e.id}`
  const facts = [
    // The buyer form no longer asks for an order ID, so the row only shows when the receipt reader found one.
    ...(e.orderId ? [["Order ID", e.orderId]] : []),
    ["Account size", e.accountSizeCents > 0 ? formatUsd(e.accountSizeCents) : "Unknown"],
    ["Bought", formatDate(e.purchaseDate)],
    ["Cashback", `${formatUsd(cashbackOf(e))} at ${formatRate(e.rateBp)}`],
    ["At this firm", e.first ? "First purchase" : "Later purchase"],
    ...(e.paidAt ? [["Paid on", new Date(e.paidAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })]] : []),
  ]
  return (
    <>
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3 rounded-2xl bg-primary/10 p-4">
        <div>
          <p className="text-xs text-muted-foreground">{e.paidAt ? "Cashback paid" : "Cashback owed"}</p>
          <p className="text-3xl font-semibold tabular-nums text-primary">{formatUsd(cashbackOf(e))}</p>
        </div>
        <p className="text-right text-xs text-muted-foreground">
          {e.amountPaidCents > 0 ? formatUsd(e.amountPaidCents) : "Amount needed"} at {formatRate(e.rateBp)}
          <br />
          Submitted {ageOf(e.createdAt)}
        </p>
      </div>
      <ReceiptPreview src={receipt} label={`Open receipt from ${e.buyerName}`} />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="[overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>
        {payoutTxUrl(e.payoutTx ?? null) ? (
          <a
            href={payoutTxUrl(e.payoutTx ?? null)!}
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit text-sm text-primary underline-offset-4 hover:underline"
          >
            View payout transaction
          </a>
        ) : null}
        <ReadFlags aiRead={e.aiRead} buyerEdits={e.buyerEdits} missing={missing} offerCode={offerFor(e)?.code} />
        {e.aiRead?.status !== "read" && !e.paidAt ? <RereadReceipt entryId={e.id} /> : null}
        {!e.paidAt ? <EditDetails entry={e} missing={missing.length > 0} /> : null}
        <form action={saveEntryNoteAction} className="flex flex-col gap-2">
          <label htmlFor={`note-${e.id}`} className="text-xs text-muted-foreground">Admin note</label>
          <textarea id={`note-${e.id}`} name="note" defaultValue={e.adminNote ?? ""} rows={3} className="rounded-lg border bg-background p-2 text-sm" />
          <input type="hidden" name="id" value={e.id} />
          <Button type="submit" size="sm" variant="outline" className="min-h-11 w-fit">Save note</Button>
        </form>
      </div>
    </div>
    </div>
        <form action={updateEntryAction} className="flex flex-wrap items-center gap-2 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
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
            <ConfirmSubmit
              name="action"
              value="reject"
              size="sm"
              variant="destructive"
              danger
              title={`Reject ${e.buyerName}'s purchase?`}
              confirmLabel="Reject"
              body={<RejectReason />}
            >
              <XIcon aria-hidden /> Reject
            </ConfirmSubmit>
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
            <ConfirmSubmit
              name="action"
              value="delete"
              size="sm"
              variant="ghost"
              className="ml-auto text-destructive"
              danger
              title="Delete this entry?"
              confirmLabel="Delete for good"
              body={<p className="text-muted-foreground">The entry and its receipt are removed. This can&apos;t be undone.</p>}
            >
              <Trash2Icon aria-hidden /> Delete
            </ConfirmSubmit>
          ) : null}
        </form>
    </>
  )
}

const REJECT_REASONS = [
  "Not bought with code NADXBT or my link",
  "Already submitted",
  "Refunded or charged back",
  "Receipt can't be read",
  "Doesn't match the receipt",
]

/** The reject reason box, with one-tap reasons. The buyer sees this text on the purchase. */
function RejectReason({ name = "reason" }: { name?: string }) {
  const [value, setValue] = useState("")
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="reject-reason" className="text-muted-foreground">
        Reason the buyer will see (optional)
      </label>
      <input
        id="reject-reason"
        name={name}
        value={value}
        maxLength={500}
        onChange={(event) => setValue(event.target.value)}
        className="h-11 rounded-lg border bg-background px-3 text-base sm:text-sm"
      />
      <div className="flex flex-wrap gap-1.5">
        {REJECT_REASONS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setValue(r)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs transition-colors",
              value === r ? "border-primary/50 bg-primary/10 text-primary" : "text-muted-foreground hover:border-primary/30",
            )}
          >
            {r}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * The receipt image, with a loading state while the private image streams in.
 * The box takes the image's own shape once it loads, so a wide screenshot no longer leaves a tall empty box.
 */
function ReceiptPreview({ src, label }: { src: string; label: string }) {
  const [state, setState] = useState<"loading" | "slow" | "ready" | "error">("loading")
  useEffect(() => {
    const slow = window.setTimeout(() => setState((s) => (s === "loading" ? "slow" : s)), 12_000)
    return () => window.clearTimeout(slow)
  }, [src])
  const waiting = state === "loading" || state === "slow"
  return (
    <div className="flex flex-col gap-1.5">
      <a
        href={src}
        target="_blank"
        rel="noreferrer"
        className={cn("relative block w-full overflow-hidden rounded-2xl border bg-muted", state === "ready" ? "" : "h-48")}
        aria-label={label}
      >
        {state !== "ready" ? (
          <span className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted-foreground">
            {waiting ? (
              <span className="flex flex-col items-center gap-2">
                <span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden />
                {state === "slow" ? "Still loading. Tap to open it in a new tab." : "Loading receipt…"}
              </span>
            ) : (
              "Couldn't load the receipt. Tap to open it in a new tab."
            )}
          </span>
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image */}
        <img
          ref={(el) => {
            // An image that finished before React attached onLoad (a cached image, or a page opened on ?open=)
            // never fires onLoad, which could leave the box blank for good.
            if (el?.complete && waiting) setState(el.naturalWidth > 0 ? "ready" : "error")
          }}
          src={src}
          alt=""
          onLoad={() => setState("ready")}
          onError={() => setState("error")}
          className={cn(
            "mx-auto block max-h-[26rem] w-auto max-w-full object-contain transition-opacity",
            state === "ready" ? "opacity-100" : "absolute size-0 opacity-0",
          )}
        />
      </a>
      {state === "ready" ? (
        <a href={src} target="_blank" rel="noreferrer" className="w-fit text-xs text-primary underline-offset-4 hover:underline">
          Open full size
        </a>
      ) : null}
    </div>
  )
}

const BULK_LABEL = { approve: "Approve", reject: "Reject", paid: "Mark paid" } as const

/** Actions for the picked entries. Each one asks first and says what was done. */
function BulkBar({ picked, onDone, onClear }: { picked: string[]; onDone: () => void; onClear: () => void }) {
  const [action, setAction] = useState<keyof typeof BULK_LABEL | null>(null)
  const [pending, start] = useTransition()
  const form = useRef<HTMLFormElement>(null)
  const n = picked.length
  const noun = n === 1 ? "receipt" : "receipts"
  return (
    <>
      <div className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-3xl flex-col gap-2 rounded-2xl border bg-card/95 p-3 shadow-2xl backdrop-blur sm:flex-row sm:items-center lg:bottom-6">
        <div className="flex items-center justify-between gap-3 sm:mr-auto">
          <span className="text-sm font-medium">{n} selected</span>
          <button type="button" onClick={onClear} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            Clear
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button type="button" size="sm" className="min-h-11" disabled={pending} onClick={() => setAction("approve")}>
            Approve
          </Button>
          <Button type="button" size="sm" variant="destructive" className="min-h-11" disabled={pending} onClick={() => setAction("reject")}>
            Reject
          </Button>
          <Button type="button" size="sm" variant="outline" className="min-h-11" disabled={pending} onClick={() => setAction("paid")}>
            Mark paid
          </Button>
        </div>
      </div>
      <Modal
        open={action !== null}
        onClose={() => setAction(null)}
        title={action ? `${BULK_LABEL[action]} ${n} ${noun}?` : ""}
        variant="sheet"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" className="min-h-12" onClick={() => setAction(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              size="lg"
              variant={action === "reject" ? "destructive" : "default"}
              className="min-h-12"
              autoFocus
              onClick={() => {
                if (!action || !form.current) return
                const data = new FormData(form.current)
                data.set("action", action)
                for (const id of picked) data.append("id", id)
                setAction(null)
                start(async () => {
                  const result = await bulkEntryAction(data)
                  toast(result.message)
                  onDone()
                })
              }}
            >
              {action ? `${BULK_LABEL[action]} ${n}` : "OK"}
            </Button>
          </div>
        }
      >
        <form ref={form} onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-3 px-4 py-5 text-sm sm:px-6">
          {action === "approve" ? (
            <p className="text-muted-foreground">Entries missing the firm or amount are skipped. Buyers get an email if email is on.</p>
          ) : null}
          {action === "paid" ? (
            <p className="text-muted-foreground">Only approved, unpaid entries are marked. Send the USDT first.</p>
          ) : null}
          {action === "reject" ? <RejectReason /> : null}
        </form>
      </Modal>
    </>
  )
}
