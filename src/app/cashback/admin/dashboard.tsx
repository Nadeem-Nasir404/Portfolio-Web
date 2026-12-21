"use client"

import {
  CoinsIcon,
  DownloadIcon,
  ExternalLinkIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MailIcon,
  PercentIcon,
  ReceiptTextIcon,
  UserPlusIcon,
  UsersIcon,
  ChevronRightIcon,
  type LucideIcon,
} from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLayoutEffect, type ReactNode } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { adminLogoutAction } from "@/lib/cashback/admin-actions"
import type { ClickStat } from "@/lib/cashback/clicks"
import { formatDate, formatUsd } from "@/lib/cashback/format"
import { cn } from "@/lib/utils"

import { ThemeToggle } from "@/components/theme-toggle"
import { FirmMark } from "../_components/firm-mark"
import { CountUp } from "../_components/motion"
import type { AdminBuyer } from "./buyers-panel"
import type { AdminEntry } from "./entries-panel"

const views = [
  { href: "/cashback/admin", label: "Overview", icon: LayoutDashboardIcon, hint: "What needs you and where the money stands" },
  { href: "/cashback/admin/entries", label: "Entries", icon: InboxIcon, hint: "Check each receipt, then approve, reject or mark paid" },
  { href: "/cashback/admin/buyers", label: "Buyers", icon: UsersIcon, hint: "Accounts, wallets and what each buyer is owed" },
  { href: "/cashback/admin/rates", label: "Rates", icon: PercentIcon, hint: "Cashback rate per firm, first buy and later buys" },
  { href: "/cashback/admin/emails", label: "Emails", icon: MailIcon, hint: "People who asked for new deals by email" },
] as const

const navGroups = [
  { label: "Review", items: views.slice(0, 3) },
  { label: "Setup", items: views.slice(3) },
] as const

const navItem =
  "flex min-h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50"
const quiet = cn(navItem, "text-muted-foreground hover:bg-muted/60 hover:text-foreground")

const tones = {
  amber: { chip: "bg-warning/15 text-warning", edge: "bg-warning" },
  violet: { chip: "bg-primary/15 text-primary", edge: "bg-primary" },
  cyan: { chip: "bg-primary/15 text-primary", edge: "bg-primary" },
  emerald: { chip: "bg-success/15 text-success", edge: "bg-success" },
} as const

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Approved purchases for the six months ending this month (or at the newest purchase, if later). */
function lastSixMonths(approved: AdminEntry[]) {
  const key = (e: AdminEntry) => e.purchaseDate.slice(0, 7)
  const latest = approved.map(key).sort().at(-1)
  if (!latest) return []
  const thisMonth = new Date().toISOString().slice(0, 7)
  const newest = latest > thisMonth ? latest : thisMonth
  const [year, month] = newest.split("-").map(Number)
  return Array.from({ length: 6 }, (_, i) => {
    const index = year * 12 + month - 1 - (5 - i)
    const id = `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`
    const cents = approved.filter((e) => key(e) === id).reduce((s, e) => s + e.amountPaidCents, 0)
    return { id, label: months[index % 12], cents }
  })
}

export function AdminFrame({
  children,
  pendingEntries,
  pendingBuyers,
  warnShortPassword,
}: {
  children: ReactNode
  pendingEntries: number
  pendingBuyers: number
  warnShortPassword: boolean
}) {
  const pathname = usePathname()
  const reduce = useReducedMotion()
  useLayoutEffect(() => {
    document.documentElement.dataset.admin = ""
    return () => {
      delete document.documentElement.dataset.admin
    }
  }, [])
  const badge: Record<string, number> = {
    "/cashback/admin/entries": pendingEntries,
    "/cashback/admin/buyers": pendingBuyers,
  }
  const current = views.find((v) => v.href === pathname) ?? views[0]

  return (
    <div className="mx-auto w-full max-w-[1500px] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden min-w-0 flex-col gap-6 border-r bg-sidebar p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <div className="flex items-center gap-3 px-1 pt-1">
          <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <CoinsIcon className="size-5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">NadXBT</p>
            <p className="text-xs text-muted-foreground">Cashback admin</p>
          </div>
        </div>
        <nav aria-label="Dashboard" className="flex flex-col gap-5">
          {navGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <p className="px-3 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground/80 uppercase">{group.label}</p>
              {group.items.map(({ href, label, icon: Icon }) => {
                const on = pathname === href
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "group relative flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                      on ? "bg-card font-medium text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                    )}
                  >
                    {on ? <span aria-hidden className="absolute top-2.5 bottom-2.5 left-0 w-0.5 rounded-full bg-primary" /> : null}
                    <Icon className={cn("size-4", on && "text-primary")} aria-hidden />
                    {label}
                    {badge[href] ? (
                      <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">{badge[href]}</span>
                    ) : null}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          {pendingEntries + pendingBuyers > 0 ? (
            <Link
              href={pendingBuyers > 0 && pendingEntries === 0 ? "/cashback/admin/buyers?status=pending" : "/cashback/admin/entries?status=pending"}
              className="surface flex flex-col gap-1 rounded-2xl p-3.5 text-sm outline-none transition-colors hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="text-xs text-muted-foreground">Needs you</span>
              <span className="font-semibold">
                {pendingEntries} {pendingEntries === 1 ? "receipt" : "receipts"}
                {pendingBuyers ? `, ${pendingBuyers} ${pendingBuyers === 1 ? "account" : "accounts"}` : ""}
              </span>
              <span className="text-xs text-primary">Review now</span>
            </Link>
          ) : (
            <p className="surface rounded-2xl p-3.5 text-xs text-muted-foreground">All caught up. Nothing is waiting.</p>
          )}
          <div className="flex flex-col gap-0.5 border-t pt-3">
            <a href="/cashback/admin/export" className={cn(quiet, "min-h-10")}>
              <DownloadIcon className="size-4" aria-hidden /> Export CSV
            </a>
            <Link href="/" className={cn(quiet, "min-h-10")}>
              <ExternalLinkIcon className="size-4" aria-hidden /> View site
            </Link>
            <form action={adminLogoutAction} className="contents">
              <button type="submit" className={cn(quiet, "min-h-10")}>
                <LogOutIcon className="size-4" aria-hidden /> Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col gap-6 px-4 py-6 pb-28 md:px-8 md:py-8 lg:pb-8">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <p className="text-lg font-semibold">Cashback admin</p>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <a
              href="/cashback/admin/export"
              aria-label="Export CSV"
              title="Export CSV"
              className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <DownloadIcon className="size-4" aria-hidden />
            </a>
            <Link
              href="/"
              aria-label="View site"
              title="View site"
              className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ExternalLinkIcon className="size-4" aria-hidden />
            </Link>
            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <LogOutIcon className="size-4" aria-hidden /> Sign out
              </button>
            </form>
          </div>
        </div>
        {warnShortPassword ? (
          <p className="rounded-xl border border-warning/40 bg-warning/10 px-3 py-2 text-sm">
            This admin password is shorter than 16 characters. Set a longer CASHBACK_ADMIN_PASSWORD in the host
            environment, then sign in again.
          </p>
        ) : null}
        <header className="flex items-center gap-3.5 border-b pb-5">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-foreground">
            <current.icon className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{current.label}</h1>
            <p className="text-sm text-muted-foreground">{current.hint}</p>
          </div>
          <div className="ml-auto hidden lg:block">
            <ThemeToggle />
          </div>
        </header>
        <motion.div
          key={pathname}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {children}
        </motion.div>
      </div>
      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background/95 backdrop-blur-md lg:hidden">
        {views.map(({ href, label, icon: Icon }) => {
          const on = pathname === href
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px]", on ? "text-primary" : "text-muted-foreground")}>
              <Icon className="size-5" aria-hidden />
              {label}
              {badge[href] ? (
                <span className="absolute top-1 right-[22%] rounded-full bg-primary px-1.5 font-mono text-[10px] text-primary-foreground">
                  {badge[href]}
                </span>
              ) : null}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

export function Overview({
  entries,
  buyers,
  clicks,
}: {
  entries: AdminEntry[]
  buyers: AdminBuyer[]
  /** Null when the clicks couldn't be loaded. */
  clicks: ClickStat[] | null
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
    { label: "Pending", count: pending.length, color: "bg-warning" },
    { label: "Approved", count: approved.length, color: "bg-success" },
    { label: "Rejected", count: entries.length - pending.length - approved.length, color: "bg-destructive" },
  ]

  const volume = approved.reduce((s, e) => s + e.amountPaidCents, 0)
  const paidPct = paid + owed > 0 ? Math.round((paid / (paid + owed)) * 100) : 0
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr] [&>*]:min-w-0">
        <section aria-label="Money" className="surface relative flex flex-col gap-5 overflow-hidden rounded-3xl p-6 ring-1 ring-primary/30 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Cashback owed</p>
              <p className="text-4xl font-semibold tracking-tight text-primary md:text-5xl">
                <CountUp cents={owed} />
              </p>
            </div>
            <Link
              href="/cashback/admin/buyers?status=owed"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Pay buyers <ChevronRightIcon className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${paidPct}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">{paidPct}% of all earned cashback is paid out</p>
          </div>
          {/* Two columns on phones: three side by side ran "$15,025.73" into the entries count. */}
          <dl className="grid grid-cols-2 gap-x-3 gap-y-4 border-t pt-5 sm:grid-cols-3 [&>div]:min-w-0">
            <div>
              <dt className="text-xs text-muted-foreground">Paid out</dt>
              <dd className="truncate text-xl font-semibold tabular-nums">{formatUsd(paid)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Purchase volume</dt>
              <dd className="truncate text-xl font-semibold tabular-nums">{formatUsd(volume)}</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-xs text-muted-foreground">Entries</dt>
              <dd className="flex flex-col gap-1.5">
                <span className="text-xl font-semibold tabular-nums">{entries.length}</span>
                <span aria-hidden className="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-muted">
                  {statuses.map((st) => (st.count ? <span key={st.label} className={st.color} style={{ flexGrow: st.count }} title={`${st.label} ${st.count}`} /> : null))}
                </span>
              </dd>
            </div>
          </dl>
        </section>
        <section aria-label="Needs you" className="flex flex-col gap-3">
          <Kpi label="Receipts waiting" note="Need a decision" tone="amber" icon={ReceiptTextIcon} href="/cashback/admin/entries?status=pending">
            {pending.length}
          </Kpi>
          <Kpi label="Accounts waiting" note="Need approval" tone="violet" icon={UserPlusIcon} href="/cashback/admin/buyers?status=pending">
            {waiting}
          </Kpi>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <Card>
          <CardHeader>
            <CardTitle>Approved purchases, last 6 months <span className="ml-2 font-mono text-sm font-normal text-muted-foreground">{formatUsd(monthly.reduce((n, m) => n + m.cents, 0))}</span></CardTitle>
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
                      className={cn("w-full max-w-12 rounded-t-md", m.id === monthly[monthly.length - 1]?.id ? "bg-primary" : "bg-primary/35")}
                      style={{ height: `${(m.cents / peak) * 70}%`, minHeight: 2 }}
                    />
                    <span className="text-xs text-muted-foreground">{m.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <ToPay buyers={buyers} />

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
                    <Link
                      href={`/cashback/admin/entries?status=pending&open=${e.id}`}
                      className="flex min-h-11 w-full items-center gap-3 rounded-lg py-2.5 text-left outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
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
                    </Link>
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
                      <span className="flex min-w-0 items-center gap-2">
                        {firm ? <FirmMark name={firm} className="size-6 rounded-md text-[9px]" /> : null}
                        <span className="truncate">{firm || "Firm unknown"}</span>
                      </span>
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

        <LinkClicks clicks={clicks} />
      </div>
    </div>
  )
}

/** Clicks on each firm's referral link, counted on the site. A click is not a sale. */
function LinkClicks({ clicks }: { clicks: ClickStat[] | null }) {
  const total7 = clicks?.reduce((n, c) => n + c.last7, 0) ?? 0
  const total30 = clicks?.reduce((n, c) => n + c.last30, 0) ?? 0
  const top = clicks?.[0]?.last30 || 1
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Link clicks
          <span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
            {total7} this week · {total30} in 30 days
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {clicks === null ? (
          <p className="text-sm text-muted-foreground">Couldn&apos;t load clicks. Reload to try again.</p>
        ) : clicks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No clicks on firm links in the last 30 days yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {clicks.map((c) => (
              <li key={c.firmId} className="flex flex-col gap-1">
                <span className="flex justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <FirmMark name={c.firmName} className="size-6 rounded-md text-[9px]" />
                    <span className="truncate">{c.firmName}</span>
                  </span>
                  <span className="shrink-0 font-mono tabular-nums">
                    {c.last7} <span className="text-muted-foreground">/ {c.last30}</span>
                  </span>
                </span>
                <span aria-hidden className="h-1.5 rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${(c.last30 / top) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted-foreground">7 days / 30 days. Visits and page views are in Vercel Analytics.</p>
      </CardContent>
    </Card>
  )
}

/** Buyers who are owed cashback, biggest first, with whether a wallet is on file so you know who you can pay now. */
function ToPay({ buyers }: { buyers: AdminBuyer[] }) {
  const owed = buyers
    .map((b) => ({ b, cents: b.dueCents - b.paidCents }))
    .filter((r) => r.cents > 0)
    .sort((a, c) => c.cents - a.cents)
    .slice(0, 6)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cashback to pay</CardTitle>
      </CardHeader>
      <CardContent>
        {owed.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nobody is owed anything right now.</p>
        ) : (
          <ul className="divide-y">
            {owed.map(({ b, cents }) => (
              <li key={b.id}>
                <Link
                  href={`/cashback/admin/buyers?q=${encodeURIComponent(b.email)}`}
                  className="flex min-h-12 items-center gap-3 rounded-lg py-2.5 outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-xs font-medium">
                    {b.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{b.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {b.payoutAddress ? `${b.payoutNetwork ?? "Wallet"} wallet on file` : "No wallet yet"}
                    </span>
                  </span>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", b.payoutAddress ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>
                    {b.payoutAddress ? "Ready" : "Needs wallet"}
                  </span>
                  <span className="w-20 text-right font-mono text-sm tabular-nums">{formatUsd(cents)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function Kpi({
  label,
  note,
  tone,
  icon: Icon,
  href,
  children,
}: {
  label: string
  note: string
  tone: keyof typeof tones
  icon: LucideIcon
  href?: string
  children: ReactNode
}) {
  const className = cn(
    "surface relative flex min-h-11 min-w-0 flex-1 flex-col justify-between gap-3 overflow-hidden rounded-3xl p-5 text-left outline-none md:p-6",
    href && "surface-hover focus-visible:ring-3 focus-visible:ring-ring/50",
  )
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">
            <Icon className="size-4" />
          </span>
          {label}
        </span>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", Number(children) > 0 ? tones[tone].chip : "bg-muted text-muted-foreground")}>{note}</span>
      </span>
      <span className="truncate text-3xl font-semibold tracking-tight">{children}</span>
    </>
  )
  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  )
}
