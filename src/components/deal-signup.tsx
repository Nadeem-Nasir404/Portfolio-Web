"use client"

import { useActionState } from "react"

import { subscribeDeals } from "@/lib/deals/subscribe"
import { Button } from "@/components/ui/button"

export function DealSignup() {
  const [state, action, pending] = useActionState(
    async (_prev: { ok: boolean; message: string } | null, formData: FormData) => subscribeDeals(formData),
    null,
  )
  return (
    <form action={action} className="surface flex flex-col gap-3 rounded-2xl p-4 sm:p-5">
      <p className="text-sm font-medium">Get new deals by email</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="deal-email">Email</label>
        <input
          id="deal-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@email.com"
          className="h-11 min-h-11 w-full min-w-0 rounded-xl border bg-background px-3 text-base sm:flex-1 sm:text-sm"
        />
        <Button type="submit" size="lg" className="min-h-11 px-5" disabled={pending}>
          {pending ? "Saving…" : "Email me"}
        </Button>
      </div>
      {state ? <p className={state.ok ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>{state.message}</p> : null}
    </form>
  )
}
