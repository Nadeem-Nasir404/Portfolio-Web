"use client"

import { CheckIcon, CopyIcon, KeyRoundIcon } from "lucide-react"
import { useActionState, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { resetLinkAction, updateBuyerAction, type FormState } from "@/lib/cashback/admin-actions"
import { formatUsd } from "@/lib/cashback/format"
import { cn } from "@/lib/utils"

type AdminBuyer = {
  id: string
  name: string
  email: string
  status: "pending" | "active" | "disabled"
  createdAt: string
  approvedCents: number
  dueCents: number
  paidCents: number
}

const statusStyle = {
  pending: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  active: "border-primary/40 bg-primary/10 text-primary",
  disabled: "border-border text-muted-foreground",
} as const

export function BuyersPanel({ buyers }: { buyers: AdminBuyer[] }) {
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
      <ul className="flex flex-col gap-3">
        {buyers.map((b) => (
          <li key={b.id}>
            <Card size="sm">
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{b.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{b.email}</p>
                  </div>
                  <Badge variant="outline" className={cn("capitalize", statusStyle[b.status])}>
                    {b.status === "pending" ? "awaiting approval" : b.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatUsd(b.approvedCents)} approved · {formatUsd(b.dueCents)} earned ·{" "}
                  {formatUsd(b.dueCents - b.paidCents)} owed
                </p>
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
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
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
      className="inline-flex items-center gap-1 font-mono text-xs text-primary underline-offset-4 hover:underline"
    >
      {copied ? <CheckIcon className="size-3.5" aria-hidden /> : <CopyIcon className="size-3.5" aria-hidden />}
      {copied ? "Copied" : label}
    </button>
  )
}
