"use client"

import { XIcon } from "lucide-react"
import { useEffect, useRef, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * A native dialog: Esc closes it, focus stays inside, and a tap on the backdrop closes it.
 * "sheet" rises from the bottom on a phone, "full" covers the whole phone screen.
 * The body is only rendered while open, so closed popups cost nothing.
 */
export function Modal({
  open,
  onClose,
  title,
  variant = "full",
  wide,
  footer,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  variant?: "sheet" | "full"
  wide?: boolean
  /** Sits under the scrolling body, so it never covers the panel content. */
  footer?: ReactNode
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // The page behind must not scroll while a popup is open.
  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const before = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      html.style.overflow = before
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className={cn(
        "m-0 w-full max-w-none overflow-hidden border bg-background p-0 text-foreground backdrop:bg-black/60 backdrop:backdrop-blur-sm",
        "sm:m-auto sm:max-h-[90dvh] sm:rounded-3xl",
        wide ? "sm:max-w-4xl" : "sm:max-w-xl",
        variant === "full" ? "h-dvh max-h-none rounded-none" : "mt-auto mb-0 max-h-[88dvh] rounded-t-3xl",
      )}
    >
      {open ? (
        <div
          className={cn(
            "flex min-h-0 flex-col overflow-hidden",
            variant === "full" ? "h-dvh sm:h-auto sm:max-h-[90dvh]" : "max-h-[88dvh] sm:max-h-[90dvh]",
          )}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
            <h2 className="font-serif text-xl">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-11 place-items-center rounded-full border outline-none hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <XIcon aria-hidden className="size-4" />
            </button>
          </div>
          <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>
          {footer ? (
            <div className="shrink-0 border-t bg-background px-4 py-3 sm:px-6">{footer}</div>
          ) : null}
        </div>
      ) : null}
    </dialog>
  )
}
