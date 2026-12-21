"use client"

import { DownloadIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Modal } from "@/components/modal"
import { cn } from "@/lib/utils"

const themes = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "glass", label: "Glass" },
] as const
type Theme = (typeof themes)[number]["id"]

/** One Download button. The popup previews the card and lets the buyer pick a style before saving the PNG. */
export function CardDownload({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>("glass")
  const [ready, setReady] = useState(false)
  const src = `/cashback/card/${id}?theme=${theme}`

  // Warm the browser cache so switching styles is instant.
  useEffect(() => {
    if (!open) return
    for (const t of themes) new Image().src = `/cashback/card/${id}?theme=${t.id}`
  }, [open, id])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={() => {
          new Image().src = `/cashback/card/${id}?theme=glass`
        }}
        className="flex min-h-9 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 font-medium text-primary transition-colors hover:bg-primary/20"
      >
        <DownloadIcon className="size-3.5" aria-hidden /> Download card
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Your cashback card"
        variant="sheet"
        wide
        footer={
          <a
            href={`${src}&download=1`}
            download
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:w-fit"
          >
            <DownloadIcon className="size-4" aria-hidden /> Download PNG
          </a>
        }
      >
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div role="radiogroup" aria-label="Card style" className="flex gap-2">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={theme === t.id}
                onClick={() => {
                  if (t.id !== theme) {
                    setReady(false)
                    setTheme(t.id)
                  }
                }}
                className={cn(
                  "min-h-11 flex-1 rounded-xl border text-sm font-medium transition-colors",
                  theme === t.id ? "border-primary/60 bg-primary/15 text-primary" : "text-muted-foreground hover:border-primary/30",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-2xl border bg-muted">
            {!ready ? <span className="absolute inset-0 animate-pulse bg-muted-foreground/10" aria-hidden /> : null}
            {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image */}
            <img
              key={theme}
              src={src}
              alt={`Cashback card, ${theme} style`}
              onLoad={() => setReady(true)}
              className={cn("size-full object-contain transition-opacity", ready ? "opacity-100" : "opacity-0")}
            />
          </div>
        </div>
      </Modal>
    </>
  )
}
