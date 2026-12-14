"use client"

import { EyeIcon, EyeOffIcon, KeyRoundIcon, Loader2Icon, LockIcon, MailIcon, UserIcon } from "lucide-react"
import { useActionState, useState } from "react"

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
        ? Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)
        : null}
      {fields.map((f) => (
        <div key={f.name} className="flex flex-col gap-1.5">
          <label htmlFor={f.name} className="text-sm font-medium">
            {f.label}
          </label>
          <FieldInput field={f} invalid={Boolean(errors[f.name])} />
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

const icons = { email: MailIcon, name: UserIcon, password: LockIcon, confirm: KeyRoundIcon } as const

function FieldInput({ field: f, invalid }: { field: AuthField; invalid: boolean }) {
  const [visible, setVisible] = useState(false)
  const Icon = icons[f.name as keyof typeof icons] ?? UserIcon
  const isPassword = f.type === "password"
  return (
    <div className="relative">
      <Icon
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        id={f.name}
        name={f.name}
        type={isPassword && visible ? "text" : (f.type ?? "text")}
        autoComplete={f.autoComplete}
        autoCapitalize={f.type === "email" || isPassword ? "off" : undefined}
        spellCheck={isPassword ? false : undefined}
        required
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${f.name}-error` : undefined}
        className={isPassword ? "h-12 pr-12 pl-10" : "h-12 pl-10"}
      />
      {isPassword ? (
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {visible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      ) : null}
    </div>
  )
}
