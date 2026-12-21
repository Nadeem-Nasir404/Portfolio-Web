"use client"

import { PencilIcon } from "lucide-react"
import { useActionState, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { changePasswordAction, saveProfileAction, type PasswordState, type PayoutState } from "@/lib/cashback/buyer-actions"

import { XAvatar } from "./_components/x-avatar"

const box =
  "flex h-12 items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:ring-3 focus-within:ring-ring/50"
const input = "min-w-0 flex-1 bg-transparent text-base font-normal outline-none read-only:text-muted-foreground"

export function EditProfile({
  name,
  email,
  username,
  xHandle,
}: {
  name: string
  email: string
  username: string | null
  xHandle: string | null
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, action, pending] = useActionState<PayoutState, FormData>(saveProfileAction, { status: "idle" })
  const errors = state.status === "error" ? state.fields : {}
  const [handle, setHandle] = useState(xHandle ?? "")
  // Only fetch a picture once the field is left, not on every keystroke.
  const [preview, setPreview] = useState(xHandle)

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="flex min-h-11 min-w-0 items-center gap-3 rounded-full pr-3 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <XAvatar handle={xHandle} name={name} className="size-11" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{username ? `@${username}` : name}</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <PencilIcon className="size-3" aria-hidden /> Edit profile
          </span>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="profile-heading"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl border bg-card p-6 text-foreground backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:p-8"
      >
        <form action={action} noValidate className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 id="profile-heading" className="font-serif text-3xl tracking-tight">
              Edit profile
            </h2>
            <p className="text-sm break-all text-muted-foreground">{email}</p>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Username
            <span className={box}>
              <span aria-hidden className="text-muted-foreground">@</span>
              <input
                key={username}
                name="username"
                defaultValue={username ?? ""}
                readOnly={Boolean(username)}
                autoCapitalize="off"
                autoComplete="off"
                spellCheck={false}
                maxLength={21}
                className={input}
              />
            </span>
            <span className={errors.username ? "text-xs font-normal text-destructive" : "text-xs font-normal text-muted-foreground"}>
              {errors.username ?? (username ? "Your username is permanent and can't be changed." : "Pick carefully: you can't change it later.")}
            </span>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>
              X handle <span className="font-normal text-muted-foreground">optional</span>
            </span>
            <span className={box}>
              <span aria-hidden className="text-muted-foreground">@</span>
              <input
                name="xHandle"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                onBlur={() => setPreview(/^@?[A-Za-z0-9_]{1,15}$/.test(handle) ? handle.replace("@", "") : null)}
                autoCapitalize="off"
                autoComplete="off"
                spellCheck={false}
                maxLength={16}
                className={input}
              />
            </span>
            <span className={errors.xHandle ? "text-xs font-normal text-destructive" : "text-xs font-normal text-muted-foreground"}>
              {errors.xHandle ?? "Shows your X profile picture here. Not verified, so use your own."}
            </span>
          </label>

          <div className="flex items-center gap-4">
            <XAvatar handle={preview} name={name} className="size-16" />
            <div className="min-w-0">
              <p className="truncate font-medium">{preview ? `@${preview}` : name}</p>
              <p className="text-sm text-muted-foreground">{preview ? "Your X profile picture" : "No picture yet"}</p>
            </div>
          </div>

          {state.status !== "idle" ? (
            <p role="status" className={state.status === "error" ? "text-sm text-destructive" : "text-sm text-primary"}>
              {state.message}
            </p>
          ) : null}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="min-h-11" onClick={() => dialog.current?.close()}>
              Cancel
            </Button>
            <Button type="submit" className="min-h-11" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
        <ChangePassword />
      </dialog>
    </>
  )
}

/** Change the password while signed in. Other devices are signed out. */
function ChangePassword() {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePasswordAction, { status: "idle" })
  const fields = state.status === "error" ? (state.fields ?? {}) : {}
  const row = (name: "current" | "password" | "confirm", label: string, autoComplete: string) => (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <span className={box}>
        <input
          key={state.status === "success" ? `done-${name}` : name}
          type="password"
          name={name}
          autoComplete={autoComplete}
          maxLength={200}
          className={input}
        />
      </span>
      {fields[name] ? <span className="text-xs font-normal text-destructive">{fields[name]}</span> : null}
    </label>
  )
  return (
    <details className="group mt-6 border-t pt-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
        Change password
        <span className="text-muted-foreground transition-transform group-open:rotate-180" aria-hidden>
          ▾
        </span>
      </summary>
      <form action={action} noValidate className="mt-4 flex flex-col gap-4">
        {row("current", "Current password", "current-password")}
        {row("password", "New password", "new-password")}
        {row("confirm", "New password again", "new-password")}
        {state.status !== "idle" ? (
          <p role="status" className={state.status === "error" ? "text-sm text-destructive" : "text-sm text-primary"}>
            {state.message}
          </p>
        ) : null}
        <Button type="submit" variant="outline" className="min-h-11 self-end" disabled={pending}>
          {pending ? "Saving…" : "Change password"}
        </Button>
      </form>
    </details>
  )
}
