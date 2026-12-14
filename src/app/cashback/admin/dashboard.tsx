"use client"

import {
  DownloadIcon,
  ExternalLinkIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PercentIcon,
  UsersIcon,
} from "lucide-react"
import { useLayoutEffect, useState, type ReactNode } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { adminLogoutAction } from "@/lib/cashback/admin-actions"
import { formatDate, formatUsd } from "@/lib/cashback/format"
import { cn } from "@/lib/utils"

import { FirmMark } from "../_components/firm-mark"
import { CountUp } from "../_components/motion"
import { BuyersPanel, type AdminBuyer } from "./buyers-panel"
import { EntriesPanel, type AdminEntry } from "./entries-panel"
import { SettingsForm } from "./settings-form"

const views = [
  { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
  { id: "entries", label: "Entries", icon: InboxIcon },
  { id: "buyers", label: "Buyers", icon: UsersIcon },
  { id: "rates", label: "Rates", icon: PercentIcon },
] as const
type View = (typeof views)[number]["id"]

const navItem =
  "flex min-h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50"
const quiet = cn(navItem, "text-muted-foreground hover:bg-muted/60 hover:text-foreground")

export function AdminDashboard({
  entries,
  buyers,
  rates,
}: {
  entries: AdminEntry[]
  buyers: AdminBuyer[]
  rates: { baseRate: number; upgradedRate: number; threshold: number }
}) {
  const [view, setView] = useState<View>("overview")
  const [openId, setOpenId] = useState<string | null>(null)

  // Hides the public header and footer while the dashboard is on screen.
  useLayoutEffect(() => {
    document.documentElement.dataset.admin = ""
    return () => {
      delete document.documentElement.dataset.admin
    }
  }, [])

  const badge: Partial<Record<View, number>> = {
    entries: entries.filter((e) => e.status === "pending").length,
    buyers: buyers.filter((b) => b.status === "pending").length,
  }
  const go = (next: View, entryId: string | null = null) => {
    setOpenId(entryId)
    setView(next)
    window.scrollTo(0, 0)
  }
  const title = views.find((v) => v.id === view)!.label

  return (
    <div className="mx-auto w-full max-w-[1500px] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col gap-4 border-b p-3 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0 lg:p-4">
        <p className="px-3 pt-1 font-serif text-xl tracking-tight">Cashback admin</p>
        <nav aria-label="Dashboard" className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:flex lg:flex-col">
          {views.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={view === id ? "page" : undefined}
              onClick={() => go(id)}
              className={view === id ? cn(navItem, "bg-primary/15 font-medium text-primary") : quiet}
            >
              <Icon className="size-4" aria-hidden />
              {label}
              {badge[id] ? (
                <span className="ml-auto rounded-full bg-primary px-1.5 font-mono text-[11px] text-primary-foreground">
                  {badge[id]}
                </span>
              ) : null}
            </button>
          ))}
        </nav>
        <div className="flex flex-wrap gap-1 lg:mt-auto lg:flex-col">
          <a href="/cashback/admin/export" className={quiet}>
            <DownloadIcon className="size-4" aria-hidden /> Export CSV
          </a>
          {/* A full page load, so the public header comes back clean. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className={quiet}>
            <ExternalLinkIcon className="size-4" aria-hidden /> View site
          </a>
          <form action={adminLogoutAction} className="contents">
            <button type="submit" className={quiet}>
              <LogOutIcon className="size-4" aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6 px-4 py-6 pb-24 md:px-8 md:py-8">
        <h1 className="font-serif text-3xl tracking-tight md:text-4xl">{title}</h1>
        {view === "overview" ? <Overview entries={entries} buyers={buyers} go={go} /> : null}
        {view === "entries" ? <EntriesPanel entries={entries} initialOpen={openId} /> : null}
        {view === "buyers" ? <BuyersPanel buyers={buyers} /> : null}
        {view === "rates" ? (
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle>Rates and threshold</CardTitle>
              <CardDescription>
                Each unpaid entry&apos;s rate is recalculated from these values and the buyer&apos;s approved purchases
                dated before it. Paid entries don&apos;t change.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SettingsForm {...rates} />
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  )
}

function Overview({
  entries,
  buyers,
  go,
}: {
  entries: AdminEntry[]
  buyers: AdminBuyer[]
  go: (view: View, entryId?: string | null) => void
}) {
  const pending = entries.filter((e) => e.status === "pending")
  const approved = entries.filter((e) => e.status === "approved")
  const waiting = buyers.filter((b) => b.status === "pending").length
  const sum = (key: "approvedCents" | "dueCents" | "paidCents") => buyers.reduce((s, b) => s + b[key], 0)
  const paid = sum("paidCents")
  const owed = sum("dueCents") - paid

  const byFirm = new Map<string, number>()
  for (const e of approved) byFirm.set(e.firm, (byFirm.get(e.firm) ?? 0) + e.amountPaidCents)
  const firmRows = [...byFirm].sort((a, b) => b[1] - a[1])
  const top = firmRows[0]?.[1] || 1

  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="To review" note="entries waiting" accent={pending.length > 0} onClick={() => go("entries")}>
          {pending.length}
        </Kpi>
        <Kpi label="New accounts" note="waiting for approval" accent={waiting > 0} onClick={() => go("buyers")}>
          {waiting}
        </Kpi>
        <Kpi label="Cashback owed" note={`${formatUsd(paid)} paid so far`} accent={owed > 0}>
          <CountUp cents={owed} />
        </Kpi>
        <Kpi label="Approved purchases" note={`${approved.length} ${approved.length === 1 ? "entry" : "entries"}`}>
          <CountUp cents={sum("approvedCents")} />
        </Kpi>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <Card>
          <CardHeader>
            <CardTitle>Waiting for review</CardTitle>
          </CardHeader>
          <CardContent>
            {pending.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing to review.</p>
            ) : (
              <ul className="divide-y">
                {pending.slice(0, 6).map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => go("entries", e.id)}
                      className="flex w-full items-center gap-3 rounded-lg py-2.5 text-left outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {e.firm ? <FirmMark name={e.firm} /> : <span className="size-9 shrink-0 rounded-lg bg-muted" />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{e.buyerName}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {e.firm || "Firm unknown"} · {formatDate(e.purchaseDate)}
                        </span>
                      </span>
                      <span className="font-mono text-sm tabular-nums">
                        {e.amountPaidCents > 0 ? formatUsd(e.amountPaidCents) : "No amount"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Approved purchases by firm</CardTitle>
          </CardHeader>
          <CardContent>
            {firmRows.length === 0 ? (
              <p className="text-sm text-muted-foreground">No approved purchases yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {firmRows.map(([firm, cents]) => (
                  <li key={firm} className="flex flex-col gap-1">
                    <span className="flex justify-between gap-3 text-sm">
                      <span className="truncate">{firm}</span>
                      <span className="font-mono tabular-nums">{formatUsd(cents)}</span>
                    </span>
                    <span aria-hidden className="h-1.5 rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${(cents / top) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}

function Kpi({
  label,
  note,
  accent,
  onClick,
  children,
}: {
  label: string
  note: string
  accent?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  const Tag = onClick ? "button" : "div"
  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn(
        "surface flex min-w-0 flex-col gap-1 rounded-2xl p-4 text-left outline-none",
        onClick && "surface-hover focus-visible:ring-3 focus-visible:ring-ring/50",
      )}
    >
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={cn("truncate font-serif text-3xl tracking-tight", accent && "text-primary")}>{children}</span>
      <span className="truncate text-xs text-muted-foreground">{note}</span>
    </Tag>
  )
}
