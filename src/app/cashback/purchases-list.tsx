"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import { DownloadIcon, ExternalLinkIcon, InboxIcon, WalletIcon } from "lucide-react"
import { useState } from "react"

import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
import type { EntryStatus } from "@/lib/cashback/rates"
import { cn } from "@/lib/utils"

import { purchaseTimeline } from "@/lib/cashback/timeline"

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
}

const filters = ["all", "pending", "approved", "rejected"] as const
type Filter = (typeof filters)[number]

const accent: Record<EntryStatus, string> = {
  pending: "before:bg-amber-400",
  approved: "before:bg-primary",
  rejected: "before:bg-destructive",
}

export function PurchasesList({ entries }: { entries: Purchase[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const reduce = useReducedMotion()
  const shown = filter === "all" ? entries : entries.filter((e) => e.status === filter)
  const count = (f: Filter) => (f === "all" ? entries.length : entries.filter((e) => e.status === f).length)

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
        "surface relative grid grid-cols-[auto_1fr_auto] items-start gap-x-3 gap-y-2 overflow-hidden rounded-2xl p-3.5 pl-4 transition-colors before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-r-full hover:border-primary/30 sm:p-4 sm:pl-5",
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
      <StatusBadge status={e.status} className="shrink-0" />

      <div className="col-span-3 border-t border-border/60 pt-2.5">
        <StatusTracker
          steps={purchaseTimeline({
            status: e.status,
            createdAt: e.createdAt,
            reviewedAt: e.reviewedAt,
            paidAt: e.paidAt,
            rejectReason: e.rejectReason,
          })}
        />
      </div>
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
            {e.paidAt ? <WalletIcon className="size-3.5 text-primary" aria-label="Paid out" /> : null}
            <span className="font-medium text-primary">+{formatUsd(e.cashbackCents)}</span>
            <span className="text-xs text-muted-foreground">at {formatRate(e.rateBp)}</span>
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">
            {e.status === "pending" ? "Waiting for review" : "Not eligible"}
          </span>
        )}
      </div>
      <div className="col-span-3 flex items-center justify-between text-xs">
        <a
          href={`/cashback/receipt/${e.id}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-8 items-center gap-1 text-primary underline-offset-4 hover:underline"
        >
          View receipt <ExternalLinkIcon className="size-3" aria-hidden />
        </a>
        {e.status === "approved" ? (
          <span className="flex items-center gap-1.5">
            {(["dark", "light"] as const).map((theme) => (
              <a
                key={theme}
                href={`/cashback/card/${e.id}?download=1&theme=${theme}`}
                download
                className="flex min-h-9 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 font-medium text-primary capitalize transition-colors hover:bg-primary/20"
              >
                <DownloadIcon className="size-3.5" aria-hidden /> Card, {theme}
              </a>
            ))}
          </span>
        ) : e.paidAt ? (
          <span className="text-primary">Cashback paid</span>
        ) : null}
      </div>
    </article>
  )
}
