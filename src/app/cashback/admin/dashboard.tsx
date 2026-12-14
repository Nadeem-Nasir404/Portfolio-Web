"use client"

import {
  BanknoteIcon,
  CoinsIcon,
  DownloadIcon,
  ExternalLinkIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PercentIcon,
  ReceiptTextIcon,
  UserPlusIcon,
  UsersIcon,
  type LucideIcon,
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
  { id: "overview", label: "Overview", icon: LayoutDashboardIcon, hint: "What needs you and where the money stands" },
  { id: "entries", label: "Entries", icon: InboxIcon, hint: "Check each receipt, then approve, reject or mark paid" },
  { id: "buyers", label: "Buyers", icon: UsersIcon, hint: "Accounts, wallets and what each buyer is owed" },
  { id: "rates", label: "Rates", icon: PercentIcon, hint: "Cashback rates and the upgrade threshold" },
] as const
type View = (typeof views)[number]["id"]

const navItem =
  "flex min-h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50"
const quiet = cn(navItem, "text-muted-foreground hover:bg-muted/60 hover:text-foreground")

const tones = {
  amber: { chip: "bg-amber-400/15 text-amber-700 dark:text-amber-300", edge: "bg-amber-500" },
  violet: { chip: "bg-violet-400/15 text-violet-700 dark:text-violet-300", edge: "bg-violet-500" },
  cyan: { chip: "bg-primary/15 text-primary", edge: "bg-primary" },
  emerald: { chip: "bg-emerald-400/15 text-emerald-700 dark:text-emerald-300", edge: "bg-emerald-500" },
} as const

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Approved purchases for the six months ending at the newest one. */
function lastSixMonths(approved: AdminEntry[]) {
  const key = (e: AdminEntry) => e.purchaseDate.slice(0, 7)
  const newest = approved.map(key).sort().at(-1)
  if (!newest) return []
  const [year, month] = newest.split("-").map(Number)
  return Array.from({ length: 6 }, (_, i) => {
    const index = year * 12 + month - 1 - (5 - i)
    const id = `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`
    const cents = approved.filter((e) => key(e) === id).reduce((s, e) => s + e.amountPaidCents, 0)
    return { id, label: months[index % 12], cents }
  })
}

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
  const current = views.find((v) => v.id === view)!

  return (
    <div className="mx-auto w-full max-w-[1500px] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col gap-4 border-b p-3 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0 lg:p-4">
        <p className="flex items-center gap-2.5 px-2 pt-1 font-serif text-xl tracking-tight">
          <span aria-hidden className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <CoinsIcon className="size-4" />
          </span>
          Cashback admin
        </p>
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
        <header className="flex items-center gap-4 border-b pb-5">
          <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <current.icon className="size-6" />
          </span>
          <div className="min-w-0">
            <h1 className="font-serif text-3xl tracking-tight md:text-4xl">{current.label}</h1>
            <p className="text-sm text-muted-foreground">{current.hint}</p>
          </div>
        </header>
        {view === "overview" ? <Overview entries={entries} buyers={buyers} go={go} /> : null}
        {view === "entries" ? <EntriesPanel entries={entries} initialOpen={openId} /> : null}
        {view === "buyers" ? <BuyersPanel buyers={buyers} /> : null}
        {view === "rates" ? (
          <div className="grid max-w-2xl grid-cols-3 gap-3">
            <Kpi label="Base rate" note="every buyer" tone="cyan" icon={PercentIcon}>
              {rates.baseRate}%
            </Kpi>
            <Kpi label="Upgraded" note="past the threshold" tone="emerald" icon={PercentIcon}>
              {rates.upgradedRate}%
            </Kpi>
            <Kpi label="Threshold" note="approved spend" tone="violet" icon={BanknoteIcon}>
              {formatUsd(rates.threshold * 100)}
            </Kpi>
          </div>
        ) : null}
        {view === "rates" ? (
          <Card className="max-w-2xl">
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
  const monthly = lastSixMonths(approved)
  const peak = Math.max(1, ...monthly.map((m) => m.cents))
  const statuses = [
    { label: "Pending", count: pending.length, color: "bg-amber-500" },
    { label: "Approved", count: approved.length, color: "bg-emerald-500" },
    { label: "Rejected", count: entries.length - pending.length - approved.length, color: "bg-destructive" },
  ]

  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="To review" note="entries waiting" tone="amber" icon={ReceiptTextIcon} onClick={() => go("entries")}>
          {pending.length}
        </Kpi>
        <Kpi label="New accounts" note="waiting for approval" tone="violet" icon={UserPlusIcon} onClick={() => go("buyers")}>
          {waiting}
        </Kpi>
        <Kpi label="Cashback owed" note={`${formatUsd(paid)} paid so far`} tone="cyan" icon={CoinsIcon}>
          <CountUp cents={owed} />
        </Kpi>
        <Kpi label="Approved purchases" note={`${approved.length} ${approved.length === 1 ? "entry" : "entries"}`} tone="emerald" icon={BanknoteIcon}>
          <CountUp cents={sum("approvedCents")} />
        </Kpi>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <Card>
          <CardHeader>
            <CardTitle>Approved purchases, last 6 months</CardTitle>
          </CardHeader>
          <CardContent>
            {monthly.length === 0 ? (
              <p className="text-sm text-muted-foreground">No approved purchases yet.</p>
            ) : (
              <ul className="flex h-44 items-end gap-3">
                {monthly.map((m) => (
                  <li key={m.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="truncate font-mono text-[11px] text-muted-foreground tabular-nums">
                      {m.cents ? formatUsd(m.cents) : ""}
                    </span>
                    <span
                      aria-hidden
                      className="w-full max-w-12 rounded-t-[4px] bg-primary"
                      style={{ height: `${(m.cents / peak) * 70}%`, minHeight: 2 }}
                    />
                    <span className="text-xs text-muted-foreground">{m.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Entries by status</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="font-serif text-4xl tracking-tight">
              {entries.length} <span className="font-sans text-sm text-muted-foreground">total</span>
            </p>
            <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted">
              {statuses.map((s) => (s.count ? <span key={s.label} className={s.color} style={{ flexGrow: s.count }} /> : null))}
            </div>
            <ul className="flex flex-col gap-2 text-sm">
              {statuses.map((s) => (
                <li key={s.label} className="flex items-center gap-2">
                  <span aria-hidden className={cn("size-2.5 rounded-full", s.color)} />
                  {s.label}
                  <span className="ml-auto font-mono tabular-nums">{s.count}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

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
  tone,
  icon: Icon,
  onClick,
  children,
}: {
  label: string
  note: string
  tone: keyof typeof tones
  icon: LucideIcon
  onClick?: () => void
  children: ReactNode
}) {
  const Tag = onClick ? "button" : "div"
  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn(
        "surface relative flex min-w-0 flex-col gap-1 overflow-hidden rounded-2xl p-4 text-left outline-none",
        onClick && "surface-hover focus-visible:ring-3 focus-visible:ring-ring/50",
      )}
    >
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1", tones[tone].edge)} />
      <span className="flex items-start justify-between gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span aria-hidden className={cn("hidden size-9 shrink-0 items-center justify-center rounded-xl sm:flex", tones[tone].chip)}>
          <Icon className="size-4" />
        </span>
      </span>
      <span className="truncate font-serif text-3xl tracking-tight md:text-4xl">{children}</span>
      <span className="truncate text-xs text-muted-foreground">{note}</span>
    </Tag>
  )
}
