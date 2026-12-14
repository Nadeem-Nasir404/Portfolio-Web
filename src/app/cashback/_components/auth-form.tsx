"use client"

import { Loader2Icon } from "lucide-react"
import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { AuthState } from "@/lib/cashback/buyer-actions"

export type AuthField = {
  name: string
  label: string
  type?: "text" | "email" | "password"
  autoComplete?: string
  hint?: string
}

export function AuthForm({
  action,
  fields,
  submitLabel,
  hidden,
}: {
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>
  fields: AuthField[]
  submitLabel: string
  hidden?: Record<string, string>
}) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as AuthState)
  const errors = state.status === "error" ? state.fields : {}

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {hidden
        ? Object.entries(hidden).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))
        : null}
      {fields.map((f) => (
        <div key={f.name} className="flex flex-col gap-1.5">
          <label htmlFor={f.name} className="text-sm font-medium">
            {f.label}
          </label>
          <Input
            id={f.name}
            name={f.name}
            type={f.type ?? "text"}
            autoComplete={f.autoComplete}
            autoCapitalize={f.type === "email" ? "off" : undefined}
            required
            aria-invalid={errors[f.name] ? true : undefined}
            aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
            className="h-11"
          />
          {errors[f.name] ? (
            <p id={`${f.name}-error`} className="text-xs text-destructive">
              {errors[f.name]}
            </p>
          ) : f.hint ? (
            <p className="text-xs text-muted-foreground">{f.hint}</p>
          ) : null}
        </div>
      ))}
      {state.status === "error" ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className="min-h-12 w-full text-base">
        {pending ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
        {submitLabel}
      </Button>
    </form>
  )
}
