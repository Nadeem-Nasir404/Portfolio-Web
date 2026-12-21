"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import { ChevronDownIcon, CircleAlertIcon, ExternalLinkIcon, InboxIcon, LayoutListIcon, ListIcon, WalletIcon } from "lucide-react"
import { useId, useState, useSyncExternalStore, useTransition } from "react"
import { toast } from "sonner"

import { Modal } from "@/components/modal"
import { Button } from "@/components/ui/button"
import { cancelEntryAction } from "@/lib/cashback/buyer-actions"

import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
import type { EntryStatus } from "@/lib/cashback/rates"
import { cn } from "@/lib/utils"

import { purchaseTimeline } from "@/lib/cashback/timeline"

import { CardDownload } from "./card-dialog"
import { FirmMark } from "./_components/firm-mark"
import { StatusTracker } from "./_components/tracker"

export type Purchase = {
  id: string
  firm: string
  purchaseDate: string
  accountSizeCents: number
  amountPaidCents: number
  orderId: string
  status: EntryStatus
  rateBp: number
  cashbackCents: number
  paidAt: string | null
  createdAt: string
  reviewedAt: string | null
  rejectReason: string | null
  /** What a pending purchase would earn if approved. */
  estimateCents?: number | null
  /** Explorer link for the payout, once Nad records it. */
  payoutTxUrl?: string | null
  estimateRateBp?: number | null
}

const filters = ["all", "pending", "approved", "paid", "rejected"] as const
type Filter = (typeof filters)[number]

const accent: Record<EntryStatus, string> = {
  pending: "before:bg-warning",
  approved: "before:bg-primary",
  rejected: "before:bg-destructive",
}

const VIEW_KEY = "cb-purchases-view"
type View = "detailed" | "compact"

// Remembers Detailed or Compact on this device. Server render and first paint use Detailed.
const viewListeners = new Set<() => void>()
let memoryView: View | null = null
function readView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === "compact" ? "compact" : "detailed"
  } catch {
    return "detailed"
  }
}
function writeView(v: View) {
  try {
    localStorage.setItem(VIEW_KEY, v)
  } catch {
    // Storage blocked: the choice lasts until the page reloads.
    memoryView = v
  }
  for (const fn of viewListeners) fn()
}
function subscribeView(fn: () => void) {
  viewListeners.add(fn)
  return () => viewListeners.delete(fn)
}
function useView(): [View, (v: View) => void] {
  const view = useSyncExternalStore(subscribeView, () => memoryView ?? readView(), () => "detailed" as View)
  return [view, writeView]
}

export function PurchasesList({ entries }: { entries: Purchase[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const [view, setView] = useView()
  // Cards the buyer opened or closed by hand, against the view's default. Switching view starts fresh.
  const [flipped, setFlipped] = useState<Set<string>>(() => new Set())
  const reduce = useReducedMotion()
  const match = (e: Purchase, f: Filter) => (f === "all" ? true : f === "paid" ? Boolean(e.paidAt) : e.status === f)
  const shown = entries.filter((e) => match(e, filter))
  const count = (f: Filter) => entries.filter((e) => match(e, f)).length
  const latestYear = entries.reduce((y, e) => (e.purchaseDate.slice(0, 4) > y ? e.purchaseDate.slice(0, 4) : y), "")

  const isOpen = (id: string) => (view === "detailed") !== flipped.has(id)
  const flip = (id: string) =>
    setFlipped((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })
  const changeView = (v: View) => {
    if (v === view) return
    setFlipped(new Set())
    setView(v)
  }

  if (entries.length === 0) {
    return (
      <div className="surface flex flex-col items-center gap-3 rounded-2xl px-6 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/25">
          <InboxIcon className="size-6" aria-hidden />
        </span>
        <p className="font-medium">No purchases yet</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          Add your first purchase above. It shows up here as pending until Nad approves it.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div role="tablist" aria-label="Filter purchases" className="-mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {filters.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm capitalize transition-colors",
                filter === f
                  ? "border-primary/50 bg-primary/12 text-primary"
                  : "text-muted-foreground hover:border-primary/30 hover:text-foreground",
              )}
            >
              {f}
              <span className="font-mono text-[10px] opacity-70">{count(f)}</span>
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Card view" className="mb-1 flex shrink-0 gap-0.5 rounded-full border p-0.5">
          {(
            [
              { id: "detailed", label: "Detailed", icon: LayoutListIcon },
              { id: "compact", label: "Compact", icon: ListIcon },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={view === id}
              aria-label={`${label} cards`}
              title={`${label} cards`}
              onClick={() => changeView(id)}
              className={cn(
                "flex size-8 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                view === id ? "bg-primary/12 text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden />
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Nothing {filter} right now.
        </p>
      ) : (
        <ul className={cn("flex flex-col", view === "compact" ? "gap-2" : "gap-2.5")}>
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((e, i) => (
              <motion.li
                key={e.id}
                layout="position"
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.03 }}
              >
                <PurchaseCard e={e} open={isOpen(e.id)} onToggle={() => flip(e.id)} latestYear={latestYear} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}

type Chip = { label: string; tone: string; icon?: typeof WalletIcon }

/** One chip per purchase. Paid wins over Approved, so the card never shows two. */
function chipFor(e: Purchase): Chip {
  if (e.status === "approved" && e.paidAt)
    return { label: "Paid", tone: "border-primary/40 bg-primary/12 text-primary", icon: WalletIcon }
  if (e.status === "approved") return { label: "Approved", tone: "border-success/50 bg-success/15 text-success" }
  if (e.status === "rejected") return { label: "Rejected", tone: "border-destructive/40 bg-destructive/10 text-destructive" }
  return { label: "Pending", tone: "border-warning/50 bg-warning/15 text-warning" }
}

function PurchaseCard({
  e,
  open,
  onToggle,
  latestYear,
}: {
  e: Purchase
  open: boolean
  onToggle: () => void
  latestYear: string
}) {
  const reduce = useReducedMotion()
  const detailsId = useId()
  const chip = chipFor(e)
  const ChipIcon = chip.icon

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-muted/30 transition-colors before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-r-full hover:border-primary/30",
        accent[e.status],
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={detailsId}
        className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 p-3 pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset sm:p-3.5 sm:pl-5"
      >
        {e.firm ? (
          <FirmMark name={e.firm} className="size-10 rounded-xl" />
        ) : (
          <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">?</span>
        )}
        <span className="min-w-0">
          <span className="block truncate font-medium">{e.firm || "Firm being checked"}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {shortDate(e.purchaseDate, latestYear)}
            {e.accountSizeCents > 0 ? ` · ${formatSize(e.accountSizeCents)}` : ""}
          </span>
        </span>
        <span className="flex flex-col items-end gap-1">
          <Amount e={e} />
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-px text-[11px] leading-4 font-medium",
              chip.tone,
            )}
          >
            {ChipIcon ? <ChipIcon className="size-3" aria-hidden /> : null}
            {chip.label}
          </span>
        </span>
        <ChevronDownIcon
          className={cn("size-4 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
          aria-hidden
        />
        <span className="sr-only">{open ? "Hide details" : "Show details"}</span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="details"
            id={detailsId}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden"
          >
            <Details e={e} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  )
}

/** The figure a buyer looks for first: what they earned, or would earn. */
function Amount({ e }: { e: Purchase }) {
  if (e.status === "approved")
    return <span className="font-semibold text-primary tabular-nums">+{formatUsd(e.cashbackCents)}</span>
  if (e.status === "pending")
    return e.estimateCents ? (
      <span className="font-medium text-muted-foreground tabular-nums" title="About this much if approved">
        ~{formatUsd(e.estimateCents)}
      </span>
    ) : (
      <span className="text-xs text-muted-foreground">In review</span>
    )
  return <span className="text-xs text-muted-foreground">No cashback</span>
}

/** "Dec 20" when the year is the newest purchase's year, "Dec 20, 2025" for older ones, so the line fits on a phone.
 * (No clock read here: the page may be prerendered.) */
function shortDate(isoDate: string, latestYear: string) {
  const full = formatDate(isoDate)
  return isoDate.startsWith(`${latestYear}-`) ? full.replace(/, \d{4}$/, "") : full
}

/** Account sizes read the way traders say them: $100K, $1.5M. Odd sizes keep the full figure. */
function formatSize(cents: number) {
  const dollars = cents / 100
  if (dollars >= 1_000_000 && dollars % 100_000 === 0) return `$${dollars / 1_000_000}M`
  if (dollars >= 1_000 && dollars % 1_000 === 0) return `$${dollars / 1_000}K`
  return formatUsd(cents)
}

function Details({ e }: { e: Purchase }) {
  const cashback =
    e.status === "approved" ? (
      <>
        <span className="text-primary">+{formatUsd(e.cashbackCents)}</span>
        <span className="block text-xs font-normal text-muted-foreground">at {formatRate(e.rateBp)}</span>
      </>
    ) : e.status === "pending" ? (
      e.estimateCents ? (
        <>
          About {formatUsd(e.estimateCents)}
          <span className="block text-xs font-normal text-muted-foreground">
            {e.estimateRateBp ? `at ${formatRate(e.estimateRateBp)} ` : ""}if approved
          </span>
        </>
      ) : (
        <span className="text-muted-foreground">Worked out once reviewed</span>
      )
    ) : (
      <span className="text-muted-foreground">None</span>
    )

  return (
    <div className="flex flex-col gap-3 border-t border-border/60 px-3.5 pt-3 pb-3.5 pl-4 sm:px-4 sm:pl-5">
      <StatusTracker
        horizontal
        steps={purchaseTimeline({
          status: e.status,
          createdAt: e.createdAt,
          reviewedAt: e.reviewedAt,
          paidAt: e.paidAt,
          rejectReason: e.rejectReason,
        })}
      />

      {e.status === "rejected" ? (
        <p className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{e.rejectReason ? `Reason: ${e.rejectReason}` : "Not eligible. Message Nad if you think this is a mistake."}</span>
        </p>
      ) : null}

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-background/60 px-3 py-2 ring-1 ring-border/60">
          <dt className="text-[11px] text-muted-foreground">Spent</dt>
          <dd className="font-medium tabular-nums">{e.amountPaidCents > 0 ? formatUsd(e.amountPaidCents) : "Being checked"}</dd>
        </div>
        <div className="rounded-lg bg-background/60 px-3 py-2 ring-1 ring-border/60">
          <dt className="text-[11px] text-muted-foreground">Cashback</dt>
          <dd className="font-medium tabular-nums">{cashback}</dd>
        </div>
      </dl>
      {e.orderId ? <p className="-mt-1 truncate font-mono text-[11px] text-muted-foreground">Order #{e.orderId}</p> : null}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <a
          href={`/cashback/receipt/${e.id}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-8 items-center gap-1 text-primary underline-offset-4 hover:underline"
        >
          View receipt <ExternalLinkIcon className="size-3" aria-hidden />
        </a>
        {e.paidAt && e.payoutTxUrl ? (
          <a
            href={e.payoutTxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-8 items-center gap-1 text-primary underline-offset-4 hover:underline"
          >
            Payout transaction <ExternalLinkIcon className="size-3" aria-hidden />
          </a>
        ) : null}
        <span className="ml-auto flex items-center gap-3">
          {e.status === "approved" ? <CardDownload id={e.id} /> : null}
          {e.status === "pending" ? <RemovePurchase id={e.id} firm={e.firm} /> : null}
        </span>
      </div>
    </div>
  )
}

/** Lets the buyer take back a purchase that is still in review, to fix a mistake and add it again. */
function RemovePurchase({ id, firm }: { id: string; firm: string }) {
  const [open, setOpen] = useState(false)
  const [pending, start] = useTransition()
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={pending}
        className="min-h-8 text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
      >
        {pending ? "Removing…" : "Remove"}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Remove this purchase?"
        variant="sheet"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" className="min-h-12" onClick={() => setOpen(false)}>
              Keep it
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="lg"
              className="min-h-12"
              onClick={() => {
                setOpen(false)
                start(async () => {
                  const data = new FormData()
                  data.set("id", id)
                  const result = await cancelEntryAction(data)
                  toast(result.message)
                })
              }}
            >
              Remove
            </Button>
          </div>
        }
      >
        <p className="px-4 py-5 text-sm text-muted-foreground sm:px-6">
          {firm ? `Your ${firm} purchase` : "This purchase"} and its receipt are removed from review. Use this if you made a
          mistake, then add it again with the right details.
        </p>
      </Modal>
    </>
  )
}
