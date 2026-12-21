"use client"

import { useRef, useState, type ComponentProps, type ReactNode } from "react"

import { Modal } from "@/components/modal"
import { Button } from "@/components/ui/button"

/**
 * A submit button that asks first. Put it inside the form it submits: the popup's
 * Confirm button submits that form with this button's name and value, the same as a
 * plain submit button would. Anything rendered in `body` is inside the form too,
 * so an input there (like a reject reason) is sent with it.
 */
export function ConfirmSubmit({
  name,
  value,
  title,
  body,
  confirmLabel,
  danger,
  children,
  ...button
}: {
  name?: string
  value?: string
  title: string
  body?: ReactNode
  confirmLabel: string
  danger?: boolean
  children: ReactNode
} & Omit<ComponentProps<typeof Button>, "type" | "name" | "value" | "onClick">) {
  const [open, setOpen] = useState(false)
  const submit = useRef<HTMLButtonElement>(null)
  return (
    <>
      <Button type="button" {...button} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <button ref={submit} type="submit" name={name} value={value} hidden tabIndex={-1} aria-hidden />
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        variant="sheet"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" className="min-h-12" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              size="lg"
              variant={danger ? "destructive" : "default"}
              className="min-h-12"
              autoFocus
              onClick={() => {
                setOpen(false)
                const btn = submit.current
                btn?.form?.requestSubmit(btn)
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-3 px-4 py-5 text-sm sm:px-6">
          {body}
        </div>
      </Modal>
    </>
  )
}
