"use client"

import { AlertTriangleIcon, CheckIcon, ClockIcon, CopyIcon, InboxIcon, KeyRoundIcon, PercentIcon, SearchIcon, UsersIcon, WalletIcon } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState, useState, useTransition } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  markBuyerPaidAction,
  resetLinkAction,
  saveBuyerNoteAction,
  setBuyerRateAction,
  updateBuyerAction,
  type FormState,
} from "@/lib/cashback/admin-actions"
import { formatRate, formatUsd } from "@/lib/cashback/format"
import { cn } from "@/lib/utils"

import { StatTile } from "../_components/stat-tile"
import { XAvatar } from "../_components/x-avatar"
import { ConfirmSubmit } from "./confirm"

export type AdminBuyer = {
  id: string
  name: string
  email: string
  status: "pending" | "active" | "disabled"
  createdAt: string
  approvedCents: number
  dueCents: number
  paidCents: number
  payoutNetwork: string | null
  payoutAddress: string | null
  payoutUpdatedAt: string | null
  username: string | null
  xHandle: string | null
  adminNote: string | null
  /** This buyer's own rates at single firms. Every other firm uses its normal rate. */
  rateExceptions: { firmId: string; firmName: string; firstBp: number; repeatBp: number }[]
}

/** A firm and its normal rates in percent, for the rate exception picker. */
export type RateFirm = { id: string; name: string; first: number; repeat: number }

const statusStyle = {
  pending: "border-warning/50 bg-warning/15 text-warning",
  active: "border-primary/40 bg-primary/10 text-primary",
  disabled: "border-border text-muted-foreground",
} as const

const order = { pending: 0, active: 1, disabled: 2 } as const
const PAGE = 12

export function BuyersPanel({ buyers, firms }: { buyers: AdminBuyer[]; firms: RateFirm[] }) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const query = params.get("q") ?? ""
  const status = params.get("status") ?? ""
  const setParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString())
    for (const [key, value] of Object.entries(patch)) {
      if (!value) next.delete(key)
      else next.set(key, value)
    }
    const s = next.toString()
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false })
  }
  const [showAll, setShowAll] = useState(false)
  const q = query.trim().toLowerCase()
  const owedOf = (b: AdminBuyer) => Math.max(0, b.dueCents - b.paidCents)
  // Waiting accounts first, then whoever is owed the most, then newest.
  const sorted = [...buyers].sort(
    (a, b) => order[a.status] - order[b.status] || owedOf(b) - owedOf(a) || (a.createdAt < b.createdAt ? 1 : -1),
  )
  const matches = sorted.filter((b) => {
    if (status === "owed") {
      if (owedOf(b) <= 0) return false
    } else if (status && b.status !== status) return false
    if (!q) return true
    return `${b.name} ${b.email} ${b.username ?? ""} ${b.xHandle ?? ""}`.toLowerCase().includes(q)
  })
  const visible = showAll || q ? matches : matches.slice(0, PAGE)

  if (buyers.length === 0) {
    return (
      <Card>
        <CardContent className="text-sm text-muted-foreground">
          No accounts yet. Send buyers the sign-up page: <SignupLink />
        </CardContent>
      </Card>
    )
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile icon={<UsersIcon />} label="Buyers" value={buyers.length} note={`${buyers.filter((b) => b.status === "active").length} active`} />
        <StatTile icon={<ClockIcon />} tone="warn" label="Pending" value={buyers.filter((b) => b.status === "pending").length} note="Need a decision" />
        <StatTile icon={<WalletIcon />} tone="accent" label="Cashback owed" value={formatUsd(buyers.reduce((n, b) => n + Math.max(0, b.dueCents - b.paidCents), 0))} note="Across all buyers" />
        <StatTile icon={<KeyRoundIcon />} tone="bad" label="No wallet yet" value={buyers.filter((b) => b.status === "active" && !b.payoutAddress && b.dueCents - b.paidCents > 0).length} note="Owed but can't be paid" />
      </div>
      <p className="text-sm text-muted-foreground">
        Buyers sign up at <SignupLink />. New accounts wait here for approval.
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <div role="tablist" aria-label="Filter buyers" className="flex gap-1 overflow-x-auto rounded-full bg-muted p-1">
          {([["", "All"], ["pending", "Pending"], ["owed", "Owed"], ["active", "Active"], ["disabled", "Disabled"]] as const).map(([value, label]) => (
            <button
              key={value}
              role="tab"
              aria-selected={status === value}
              onClick={() => setParams({ status: value || null })}
              className={cn(
                "min-h-9 shrink-0 rounded-full px-4 text-sm transition-colors",
                status === value ? "bg-card font-medium text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}{" "}
              <span className="font-mono text-xs opacity-70">
                {value === "owed"
                  ? buyers.filter((b) => owedOf(b) > 0).length
                  : value
                    ? buyers.filter((b) => b.status === value).length
                    : buyers.length}
              </span>
            </button>
          ))}
        </div>
        <label className="relative min-w-52 max-w-sm flex-1">
          <span className="sr-only">Search buyers</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setParams({ q: e.target.value || null })}
            placeholder={`Search ${buyers.length} buyers`}
            className="h-10 w-full rounded-xl border border-input bg-card pr-3 pl-9 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
          />
        </label>
      </div>
      {/* grid-cols-1 caps the column at the screen width. Without it one long wallet address widened every card past the edge on phones. */}
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {visible.map((b) => {
          const owed = b.dueCents - b.paidCents
          return (
            <li key={b.id} className="min-w-0">
              <Card className="h-full min-w-0">
                <CardContent className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <XAvatar handle={b.xHandle} name={b.name} className="size-11" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{b.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{b.email}</p>
                        {b.xHandle ? (
                          <a
                            href={`https://x.com/${b.xHandle}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block truncate text-xs text-primary underline-offset-4 hover:underline"
                          >
                            @{b.xHandle}
                          </a>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <Badge variant="outline" className={cn("capitalize", statusStyle[b.status])}>
                        {b.status === "pending" ? "awaiting approval" : b.status}
                      </Badge>
                      {b.rateExceptions.map((x) => (
                        <Badge key={x.firmId} variant="outline" className="border-primary bg-primary text-primary-foreground">
                          {x.firmName} {ratePair(x)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <dl className="grid grid-cols-3 gap-2">
                    {[
                      ["Spent", formatUsd(b.approvedCents), false],
                      ["Earned", formatUsd(b.dueCents), false],
                      ["Owed", formatUsd(owed), owed > 0],
                    ].map(([label, value, hot]) => (
                      <div key={String(label)} className={cn("rounded-xl bg-muted/60 p-2.5", hot && "bg-primary/10")}>
                        <dt className="text-[11px] text-muted-foreground">{label}</dt>
                        <dd className={cn("truncate text-base font-semibold tabular-nums", hot && "text-primary")}>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex items-start gap-2.5 rounded-xl border px-3 py-2 text-xs">
                    <WalletIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                    {b.payoutAddress ? (
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="text-muted-foreground">
                          <span className="font-medium text-foreground">USDT {b.payoutNetwork}</span>
                          {b.payoutUpdatedAt ? ` · changed ${new Date(b.payoutUpdatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}` : ""}
                        </p>
                        <CopyText text={b.payoutAddress} label={b.payoutAddress} />
                        {recentlyChanged(b.payoutUpdatedAt) && owed > 0 ? (
                          <p className="flex items-start gap-1.5 font-medium text-warning">
                            <AlertTriangleIcon className="mt-px size-3.5 shrink-0" aria-hidden />
                            Wallet changed in the last 7 days. Check it with the buyer before you pay.
                          </p>
                        ) : null}
                      </div>
                    ) : owed > 0 ? (
                      <p className="font-medium text-warning">No wallet yet, so the {formatUsd(owed)} owed can&apos;t be paid</p>
                    ) : (
                      <p className="text-muted-foreground">No wallet yet</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* Without a wallet the row above already says so, so no second "No wallet" button. */}
                    {owed > 0 && b.status === "active" && b.payoutAddress ? <PayBuyer buyer={b} owed={owed} /> : null}
                    <form action={updateBuyerAction} className="contents">
                      <input type="hidden" name="id" value={b.id} />
                      {b.status === "pending" ? (
                        <Button type="submit" name="action" value="approve" size="sm">
                          <CheckIcon aria-hidden /> Approve
                        </Button>
                      ) : null}
                      {b.status === "disabled" ? (
                        <Button type="submit" name="action" value="enable" size="sm" variant="outline">
                          Turn on
                        </Button>
                      ) : (
                        <ConfirmSubmit
                          name="action"
                          value="disable"
                          size="sm"
                          variant="ghost"
                          danger
                          title={b.status === "pending" ? `Decline ${b.name}?` : `Turn off ${b.name}?`}
                          confirmLabel={b.status === "pending" ? "Decline" : "Turn off"}
                          body={
                            <p className="text-muted-foreground">
                              They are signed out and can&apos;t add purchases. You can turn the account back on later.
                            </p>
                          }
                        >
                          {b.status === "pending" ? "Decline" : "Turn off"}
                        </ConfirmSubmit>
                      )}
                    </form>
                    <ResetLink buyerId={b.id} />
                    <Link
                      href={`/cashback/admin/entries?status=all&q=${encodeURIComponent(b.name)}`}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <InboxIcon className="size-4" aria-hidden /> Entries
                    </Link>
                  </div>
                  <BuyerRates buyerId={b.id} name={b.name} exceptions={b.rateExceptions} firms={firms} />
                  <details className="group border-t pt-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-xs text-muted-foreground [&::-webkit-details-marker]:hidden">
                      Admin note{b.adminNote ? " · has note" : ""}
                      <span className="transition-transform group-open:rotate-180" aria-hidden>▾</span>
                    </summary>
                    <form action={saveBuyerNoteAction} className="mt-2 flex flex-col gap-2">
                      <label htmlFor={`buyer-note-${b.id}`} className="sr-only">Admin note</label>
                      <textarea id={`buyer-note-${b.id}`} name="note" defaultValue={b.adminNote ?? ""} rows={2} className="rounded-xl border bg-background p-2 text-sm" />
                      <input type="hidden" name="id" value={b.id} />
                      <Button type="submit" size="sm" variant="outline" className="min-h-10 w-fit">Save note</Button>
                    </form>
                  </details>
                </CardContent>
              </Card>
            </li>
          )
        })}
      </ul>
      {!q && matches.length > PAGE ? (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setShowAll((v) => !v)}>
          {showAll ? "Show fewer" : `Show all ${matches.length}`}
        </Button>
      ) : null}
      {q && matches.length === 0 ? <p className="text-sm text-muted-foreground">No buyer matches that.</p> : null}
    </div>
  )
}

const WEEK = 7 * 86_400_000

function recentlyChanged(iso: string | null) {
  return Boolean(iso && Date.now() - new Date(iso).getTime() < WEEK)
}

/** Marks every approved, unpaid purchase of this buyer as paid, after a check of the amount and wallet. */
function PayBuyer({ buyer, owed }: { buyer: AdminBuyer; owed: number }) {
  const [pending, start] = useTransition()
  return (
    <form
      action={(data) =>
        start(async () => {
          const result = await markBuyerPaidAction(data)
          toast(result.message)
        })
      }
      className="contents"
    >
      <input type="hidden" name="id" value={buyer.id} />
      <ConfirmSubmit
        size="sm"
        disabled={pending}
        title={`Mark ${formatUsd(owed)} paid to ${buyer.name}?`}
        confirmLabel={`Mark ${formatUsd(owed)} paid`}
        body={
          <>
            <p className="text-muted-foreground">
              Send the USDT first. This marks every approved, unpaid purchase of {buyer.name} as paid and locks its amount.
            </p>
            <dl className="surface-inset flex flex-col gap-1 rounded-xl p-3">
              <dt className="text-xs text-muted-foreground">Wallet (USDT {buyer.payoutNetwork})</dt>
              <dd className="font-mono text-xs break-all">{buyer.payoutAddress}</dd>
            </dl>
            <label className="flex flex-col gap-1.5">
              <span className="text-muted-foreground">Transaction hash or explorer link (optional, the buyer sees it)</span>
              <input
                name="tx"
                autoComplete="off"
                spellCheck={false}
                placeholder="0x…"
                className="h-11 rounded-lg border bg-background px-3 font-mono text-base sm:text-sm"
              />
            </label>
            {recentlyChanged(buyer.payoutUpdatedAt) ? (
              <p className="font-medium text-warning">This wallet changed in the last 7 days.</p>
            ) : null}
          </>
        }
      >
        <WalletIcon aria-hidden /> {pending ? "Saving…" : `Pay ${formatUsd(owed)}`}
      </ConfirmSubmit>
    </form>
  )
}

function SignupLink() {
  return <CopyText text="/cashback/signup" label="/cashback/signup" absolute />
}

/** "15%" when first and later buys match, "15% then 10%" when they don't. */
function ratePair(r: { firstBp: number; repeatBp: number }) {
  return r.firstBp === r.repeatBp ? formatRate(r.firstBp) : `${formatRate(r.firstBp)} then ${formatRate(r.repeatBp)}`
}

function BuyerRates({
  buyerId,
  name,
  exceptions,
  firms,
}: {
  buyerId: string
  name: string
  exceptions: AdminBuyer["rateExceptions"]
  firms: RateFirm[]
}) {
  const [state, action, pending] = useActionState(setBuyerRateAction, { status: "idle" } as FormState)
  const [firmId, setFirmId] = useState("")
  const picked = firms.find((f) => f.id === firmId)
  const current = exceptions.find((x) => x.firmId === firmId)
  return (
    <details className="group border-t pt-3" open={state.status === "error" || undefined}>
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs text-muted-foreground [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-1.5">
          <PercentIcon className="size-3.5" aria-hidden />
          Cashback rate ·{" "}
          {exceptions.length ? (
            <span className="font-medium text-primary">
              {exceptions.map((x) => `${ratePair(x)} at ${x.firmName}`).join(", ")}
            </span>
          ) : (
            "normal rates"
          )}
        </span>
        <span className="transition-transform group-open:rotate-180" aria-hidden>▾</span>
      </summary>
      <div className="mt-2 flex flex-col gap-2">
        {exceptions.length ? (
          <ul className="flex flex-col gap-1">
            {exceptions.map((x) => (
              <li key={x.firmId} className="flex items-center justify-between gap-2 rounded-lg bg-muted/60 px-2.5 py-1.5 text-sm">
                <span>
                  {x.firmName} <span className="font-semibold text-primary">{ratePair(x)}</span>
                  <span className="block text-xs text-muted-foreground">
                    {x.firstBp === x.repeatBp ? "every buy" : "first buy, then later buys"}
                  </span>
                </span>
                <form action={action}>
                  <input type="hidden" name="id" value={buyerId} />
                  <input type="hidden" name="firm" value={x.firmId} />
                  <Button type="submit" name="intent" value="remove" size="sm" variant="ghost" disabled={pending}>
                    Remove
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        ) : null}
        <form action={action} noValidate className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={buyerId} />
          <label htmlFor={`buyer-rate-firm-${buyerId}`} className="sr-only">
            Firm for {name}&apos;s own rate
          </label>
          <select
            id={`buyer-rate-firm-${buyerId}`}
            name="firm"
            value={firmId}
            onChange={(e) => setFirmId(e.target.value)}
            className="h-11 min-h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm"
          >
            <option value="">Pick a firm</option>
            {firms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} (normally {f.first}%{f.repeat !== f.first ? `, then ${f.repeat}%` : ""})
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            {(["first", "repeat"] as const).map((kind) => (
              <label key={kind} className="flex flex-col gap-0.5 text-[11px] text-muted-foreground">
                {kind === "first" ? "First buy %" : "Later buys %"}
                <Input
                  // Remounts when the firm or its saved rate changes.
                  key={`${kind}:${firmId}:${current?.firstBp ?? ""}:${current?.repeatBp ?? ""}`}
                  name={kind}
                  inputMode="decimal"
                  aria-label={`${name}'s ${kind === "first" ? "first-buy" : "later-buy"} percent at ${picked?.name ?? "this firm"}`}
                  placeholder={kind === "first" ? "e.g. 15" : "same"}
                  defaultValue={current ? String((kind === "first" ? current.firstBp : current.repeatBp) / 100) : ""}
                  className="h-10 w-20 text-foreground"
                />
              </label>
            ))}
          </div>
          <Button type="submit" size="sm" variant="outline" disabled={pending || !firmId} className="min-h-10">
            {pending ? "Saving…" : "Save"}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">
          An exception for this buyer at one firm only. It replaces that firm&apos;s first-buy and later-buy rates.
          Leave &quot;Later buys&quot; empty to use the first-buy rate on every buy. Other firms and other buyers keep
          the normal rates. Paid entries don&apos;t change.
        </p>
        {state.status !== "idle" ? (
          <p role="status" className={`text-xs ${state.status === "error" ? "text-destructive" : "text-primary"}`}>
            {state.message}
          </p>
        ) : null}
      </div>
    </details>
  )
}

function ResetLink({ buyerId }: { buyerId: string }) {
  const [state, action, pending] = useActionState(resetLinkAction, { status: "idle" } as FormState)
  return (
    <>
      <form action={action}>
        <input type="hidden" name="id" value={buyerId} />
        <Button type="submit" size="sm" variant="ghost" disabled={pending}>
          <KeyRoundIcon aria-hidden /> Reset link
        </Button>
      </form>
      {state.status === "success" && state.token ? (
        <div className="flex w-full flex-col gap-1 rounded-lg border border-primary/30 bg-primary/5 p-2">
          <CopyText text={`/cashback/reset?t=${state.token}`} label="Copy reset link" absolute />
          <p className="text-xs text-muted-foreground">{state.message}</p>
        </div>
      ) : null}
      {state.status === "error" ? <p className="text-xs text-destructive">{state.message}</p> : null}
    </>
  )
}

function CopyText({ text, label, absolute }: { text: string; label: string; absolute?: boolean }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        const value = absolute ? `${window.location.origin}${text}` : text
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 2000)
        } catch {
          window.prompt("Copy this link", value)
        }
      }}
      className="inline-flex max-w-full min-w-0 items-start gap-1 text-left font-mono text-xs text-primary underline-offset-4 hover:underline"
    >
      {copied ? <CheckIcon className="mt-px size-3.5 shrink-0" aria-hidden /> : <CopyIcon className="mt-px size-3.5 shrink-0" aria-hidden />}
      <span className="min-w-0 break-all">{copied ? "Copied" : label}</span>
    </button>
  )
}
