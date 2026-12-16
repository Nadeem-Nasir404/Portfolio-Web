"use client"

import { useActionState } from "react"

import { requestResetAction, type ResetRequestState } from "@/lib/cashback/buyer-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function ForgotPassword() {
  const [state, action, pending] = useActionState(requestResetAction, { status: "idle" } as ResetRequestState)
  return (
    <form action={action} className="flex flex-col gap-2 border-t pt-4">
      <p className="text-sm font-medium">Forgot password?</p>
      <label htmlFor="reset-email" className="text-xs text-muted-foreground">
        Email me a link
      </label>
      <Input id="reset-email" name="email" type="email" autoComplete="email" required />
      <Button type="submit" variant="outline" className="min-h-11" disabled={pending}>
        {pending ? "Sending…" : "Email me a link"}
      </Button>
      {state.status === "sent" ? <p className="text-sm text-muted-foreground">{state.message}</p> : null}
      {state.status === "error" ? <p className="text-sm text-destructive">{state.message}</p> : null}
    </form>
  )
}
