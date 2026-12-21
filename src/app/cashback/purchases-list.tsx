"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import { CircleAlertIcon, ExternalLinkIcon, InboxIcon, WalletIcon } from "lucide-react"
import { useState, useTransition } from "react"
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
import { StatusBadge } from "./_components/status-badge"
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

export function PurchasesList({ entries }: { entries: Purchase[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const reduce = useReducedMotion()
  const match = (e: Purchase, f: Filter) => (f === "all" ? true : f === "paid" ? Boolean(e.paidAt) : e.status === f)
  const shown = entries.filter((e) => match(e, filter))
  const count = (f: Filter) => entries.filter((e) => match(e, f)).length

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
      <div role="tablist" aria-label="Filter purchases" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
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

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Nothing {filter} right now.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((e, i) => (
              <motion.li
                key={e.id}
                layout
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.03 }}
              >
                <PurchaseCard e={e} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}

function PurchaseCard({ e }: { e: Purchase }) {
  return (
    <article
      className={cn(
        "relative grid grid-cols-[auto_1fr_auto] items-start gap-x-3 gap-y-2 overflow-hidden rounded-xl border border-border bg-muted/30 p-3.5 pl-4 transition-colors before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-r-full hover:border-primary/30 sm:p-4 sm:pl-5",
        accent[e.status],
      )}
    >
      {e.firm ? (
        <FirmMark name={e.firm} className="size-10 rounded-xl" />
      ) : (
        <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">
          ?
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate font-medium">{e.firm || "Firm being checked"}</p>
        <p className="text-xs text-muted-foreground">
          {formatDate(e.purchaseDate)}
          {e.accountSizeCents > 0 ? ` · ${formatUsd(e.accountSizeCents)}` : ""}
        </p>
        {e.orderId ? <p className="truncate font-mono text-[11px] text-muted-foreground">#{e.orderId}</p> : null}
      </div>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <StatusBadge status={e.status} />
        {e.paidAt ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
            <WalletIcon className="size-3" aria-hidden /> Paid
          </span>
        ) : null}
      </span>

      <div className="col-span-3 border-t border-border/60 pt-2.5">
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
      </div>
      {e.status === "rejected" ? (
        <p className="col-span-3 flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{e.rejectReason ? `Reason: ${e.rejectReason}` : "Not eligible. Message Nad if you think this is a mistake."}</span>
        </p>
      ) : null}
      <div className="col-span-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <span className="text-muted-foreground">
          {e.amountPaidCents > 0 ? (
            <>
              Spent <span className="font-medium text-foreground">{formatUsd(e.amountPaidCents)}</span>
            </>
          ) : (
            "Amount being checked"
          )}
        </span>
        {e.status === "approved" ? (
          <span className="flex items-center gap-1.5">
            <span className="font-medium text-primary">+{formatUsd(e.cashbackCents)}</span>
            <span className="text-xs text-muted-foreground">at {formatRate(e.rateBp)}</span>
          </span>
        ) : e.status === "pending" ? (
          <span className="text-xs text-muted-foreground">
            {e.estimateCents ? (
              <>
                About <span className="font-medium text-foreground">{formatUsd(e.estimateCents)}</span>
                {e.estimateRateBp ? ` at ${formatRate(e.estimateRateBp)}` : ""} if approved
              </>
            ) : (
              "Waiting for review"
            )}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">No cashback</span>
        )}
      </div>
      <div className="col-span-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <a
          href={`/cashback/receipt/${e.id}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-8 items-center gap-1 text-primary underline-offset-4 hover:underline"
        >
          View receipt <ExternalLinkIcon className="size-3" aria-hidden />
        </a>
        <span className="flex items-center gap-3">
          {e.paidAt ? (
            e.payoutTxUrl ? (
              <a
                href={e.payoutTxUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-primary underline-offset-4 hover:underline"
              >
                Paid {formatDate(e.paidAt.slice(0, 10))} · transaction <ExternalLinkIcon className="size-3" aria-hidden />
              </a>
            ) : (
              <span className="text-primary">Cashback paid {formatDate(e.paidAt.slice(0, 10))}</span>
            )
          ) : null}
          {e.status === "approved" ? <CardDownload id={e.id} /> : null}
          {e.status === "pending" ? <RemovePurchase id={e.id} firm={e.firm} /> : null}
        </span>
      </div>
    </article>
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
