"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { updateSettingsAction, type FormState } from "@/lib/cashback/admin-actions"

export function SettingsForm({
  baseRate,
  upgradedRate,
  threshold,
}: {
  baseRate: number
  upgradedRate: number
  threshold: number
}) {
  const [state, action, pending] = useActionState(updateSettingsAction, { status: "idle" } as FormState)
  const errors = state.status === "error" ? (state.fields ?? {}) : {}
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Base rate (%)" name="baseRate" defaultValue={String(baseRate)} error={errors.baseRate} />
        <Field
          label="Upgraded rate (%)"
          name="upgradedRate"
          defaultValue={String(upgradedRate)}
          error={errors.upgradedRate}
        />
      </div>
      <Field
        label="Upgrade threshold ($ approved)"
        name="threshold"
        defaultValue={String(threshold)}
        error={errors.threshold}
      />
      {state.status !== "idle" ? (
        <p role="status" className={`text-sm ${state.status === "error" ? "text-destructive" : "text-primary"}`}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className="self-start">
        Save
      </Button>
    </form>
  )
}

function Field({
  label,
  name,
  defaultValue,
  error,
}: {
  label: string
  name: string
  defaultValue: string
  error?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <Input id={name} name={name} inputMode="decimal" defaultValue={defaultValue} className="h-10" />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
