"use client"

import { useActionState } from "react"

import { FirmLogo } from "@/components/firm-logo"
import { Input } from "@/components/ui/input"
import { updateSettingsAction, type FormState } from "@/lib/cashback/admin-actions"

import { ConfirmSubmit } from "./confirm"

export type AdminRate = { id: string; name: string; logo: string | null; first: number; repeat: number }

export function SettingsForm({ rates }: { rates: AdminRate[] }) {
  const [state, action, pending] = useActionState(updateSettingsAction, { status: "idle" } as FormState)
  const errors = state.status === "error" ? (state.fields ?? {}) : {}
  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <div aria-hidden className="grid grid-cols-[1fr_5.5rem_5.5rem] gap-3 text-xs text-muted-foreground">
        <span>Firm</span>
        <span>First buy %</span>
        <span>Later buys %</span>
      </div>
      <ul className="flex flex-col gap-2">
        {rates.map((r) => (
          <li key={r.id} className="grid grid-cols-[1fr_5.5rem_5.5rem] items-center gap-3">
            <span className="flex min-w-0 items-center gap-2.5">
              <FirmLogo firm={r} className="size-9 rounded-lg" />
              <span className="min-w-0 text-sm font-medium text-pretty">
                {r.name}
                {errors[r.id] ? <span className="block text-xs font-normal text-destructive">{errors[r.id]}</span> : null}
              </span>
            </span>
            {(["first", "repeat"] as const).map((kind) => (
              <Input
                // Remounts after a save: React resets the form after an action.
                key={`${kind}:${r[kind]}`}
                name={`${kind}:${r.id}`}
                aria-label={`${r.name}, ${kind === "first" ? "first purchase" : "later purchases"} percent`}
                inputMode="decimal"
                defaultValue={String(r[kind])}
                className="h-10"
              />
            ))}
          </li>
        ))}
      </ul>
      {state.status !== "idle" ? (
        <p role="status" className={`text-sm ${state.status === "error" ? "text-destructive" : "text-primary"}`}>
          {state.message}
        </p>
      ) : null}
      <ConfirmSubmit
        size="lg"
        disabled={pending}
        className="self-start"
        title="Save these rates?"
        confirmLabel="Save rates"
        body={
          <p className="text-muted-foreground">
            Every unpaid entry is recalculated with the new rates, including approved ones waiting to be paid. Paid
            entries keep the rate they were paid at. Buyers see the new rates right away.
          </p>
        }
      >
        {pending ? "Saving…" : "Save rates"}
      </ConfirmSubmit>
    </form>
  )
}
