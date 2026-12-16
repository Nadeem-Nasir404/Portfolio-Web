"use client"

import { CheckIcon, CopyIcon, KeyRoundIcon, SearchIcon } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { resetLinkAction, saveBuyerNoteAction, updateBuyerAction, type FormState } from "@/lib/cashback/admin-actions"
import { formatUsd } from "@/lib/cashback/format"
import { cn } from "@/lib/utils"

import { XAvatar } from "../_components/x-avatar"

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
}

const statusStyle = {
  pending: "border-amber-500/50 bg-amber-400/15 text-amber-700 dark:text-amber-300",
  active: "border-primary/40 bg-primary/10 text-primary",
  disabled: "border-border text-muted-foreground",
} as const

const order = { pending: 0, active: 1, disabled: 2 } as const
const PAGE = 12

export function BuyersPanel({ buyers }: { buyers: AdminBuyer[] }) {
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
  const sorted = [...buyers].sort((a, b) => order[a.status] - order[b.status] || (a.createdAt < b.createdAt ? 1 : -1))
  const matches = sorted.filter((b) => {
    if (status && b.status !== status) return false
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
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Buyers sign up at <SignupLink />. New accounts wait here for approval.
      </p>
      <div className="flex flex-wrap gap-2">
        <label className="relative max-w-sm flex-1">
          <span className="sr-only">Search buyers</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setParams({ q: e.target.value || null })}
            placeholder={`Search ${buyers.length} buyers`}
            className="h-11 w-full rounded-full border border-input bg-transparent pr-3 pl-9 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
          />
        </label>
        <select value={status} onChange={(e) => setParams({ status: e.target.value || null })} aria-label="Status" className="h-11 rounded-lg border bg-background px-2 text-sm">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>
      <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {visible.map((b) => (
          <li key={b.id}>
            <Card size="sm" className="h-full">
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <XAvatar handle={b.xHandle} name={b.name} className="size-9" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{b.name}</p>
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
                  <Badge variant="outline" className={cn("capitalize", statusStyle[b.status])}>
                    {b.status === "pending" ? "awaiting approval" : b.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatUsd(b.approvedCents)} approved · {formatUsd(b.dueCents)} earned ·{" "}
                  {formatUsd(b.dueCents - b.paidCents)} owed
                </p>
                {b.payoutAddress ? (
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">USDT {b.payoutNetwork}</span>{" "}
                    <CopyText text={b.payoutAddress} label={b.payoutAddress} />
                    {b.payoutUpdatedAt ? ` · changed ${new Date(b.payoutUpdatedAt).toLocaleDateString()}` : ""}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">No wallet yet</p>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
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
                      <Button type="submit" name="action" value="disable" size="sm" variant="ghost">
                        {b.status === "pending" ? "Decline" : "Turn off"}
                      </Button>
                    )}
                  </form>
                  <ResetLink buyerId={b.id} />
                </div>
                <form action={saveBuyerNoteAction} className="flex flex-col gap-2">
                  <label htmlFor={`buyer-note-${b.id}`} className="text-xs text-muted-foreground">Admin note</label>
                  <textarea id={`buyer-note-${b.id}`} name="note" defaultValue={b.adminNote ?? ""} rows={2} className="rounded-lg border bg-background p-2 text-sm" />
                  <input type="hidden" name="id" value={b.id} />
                  <Button type="submit" size="sm" variant="outline" className="min-h-11 w-fit">Save note</Button>
                </form>
              </CardContent>
            </Card>
          </li>
        ))}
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

function SignupLink() {
  return <CopyText text="/cashback/signup" label="/cashback/signup" absolute />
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
      className="inline-flex max-w-full items-center gap-1 text-left font-mono text-xs break-all text-primary underline-offset-4 hover:underline"
    >
      {copied ? <CheckIcon className="size-3.5" aria-hidden /> : <CopyIcon className="size-3.5" aria-hidden />}
      {copied ? "Copied" : label}
    </button>
  )
}
