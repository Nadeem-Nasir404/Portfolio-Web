"use client"

import { useActionState, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { updateSettingsAction, type FormState } from "@/lib/cashback/admin-actions"
import { formatUsd } from "@/lib/cashback/format"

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
  const [live, setLive] = useState({ base: String(baseRate), up: String(upgradedRate), threshold: String(threshold) })
  const pct = (v: string) => (Number.isFinite(Number(v)) ? Number(v) : 0)
  const example = 100_000 // $1,000 in cents
  return (
    <form
      action={action}
      className="flex flex-col gap-4"
      onChange={(e) => {
        const t = e.target as unknown as HTMLInputElement
        if (t.name === "baseRate") setLive((l) => ({ ...l, base: t.value }))
        if (t.name === "upgradedRate") setLive((l) => ({ ...l, up: t.value }))
        if (t.name === "threshold") setLive((l) => ({ ...l, threshold: t.value.replace(/[$,\s]/g, "") }))
      }}
    >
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
      <p className="surface-inset rounded-xl px-3 py-2 text-xs text-muted-foreground text-pretty">
        A {formatUsd(example)} purchase earns{" "}
        <span className="font-medium text-foreground">{formatUsd(Math.round((example * pct(live.base)) / 100))}</span>,
        or <span className="font-medium text-primary">{formatUsd(Math.round((example * pct(live.up)) / 100))}</span>{" "}
        once a buyer has {formatUsd(Math.round(pct(live.threshold) * 100))} approved.
      </p>
      {state.status !== "idle" ? (
        <p role="status" className={`text-sm ${state.status === "error" ? "text-destructive" : "text-primary"}`}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className="self-start">
        {pending ? "Saving…" : "Save rates"}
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
