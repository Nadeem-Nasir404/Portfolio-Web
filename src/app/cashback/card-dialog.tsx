"use client"

import { DownloadIcon, Share2Icon } from "lucide-react"
import { useEffect, useState } from "react"

import { Modal } from "@/components/modal"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"

const themes = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "glass", label: "Glass" },
] as const
type Theme = (typeof themes)[number]["id"]

const formats = [
  { id: "wide", label: "Post", hint: "1200×630", ratio: "1200 / 630" },
  { id: "story", label: "Story", hint: "1080×1920", ratio: "1080 / 1920" },
] as const
type Format = (typeof formats)[number]["id"]

/** One Download button. The popup previews the card and lets the buyer pick a style, size and what to show before saving or sharing. */
export function CardDownload({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>("glass")
  const [format, setFormat] = useState<Format>("wide")
  const [handle, setHandle] = useState(true)
  const [size, setSize] = useState(true)
  const [round, setRound] = useState(false)
  const [ready, setReady] = useState(false)
  const [note, setNote] = useState("")

  const urlFor = (t: Theme, extra = "") => {
    const p = new URLSearchParams({ theme: t, format })
    if (!handle) p.set("handle", "0")
    if (!size) p.set("size", "0")
    if (round) p.set("round", "1")
    return `/cashback/card/${id}?${p.toString()}${extra}`
  }
  const src = urlFor(theme)

  // Warm the browser cache so switching styles is instant.
  useEffect(() => {
    if (!open) return
    for (const t of themes) new Image().src = urlFor(t.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- urlFor reads the options below
  }, [open, id, format, handle, size, round])

  const change = <T,>(set: (v: T) => void, v: T) => {
    setReady(false)
    set(v)
  }

  async function share() {
    const text = `Cashback on my prop firm purchase, through @${site.handle}. Code ${site.referralCode}`
    try {
      const blob = await (await fetch(src)).blob()
      const file = new File([blob], "nadxbt-cashback.png", { type: "image/png" })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text })
        return
      }
    } catch {
      // fall through to the X post box
    }
    window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
    setNote("Post box opened. Download the card and attach it.")
  }

  const toggle = (label: string, on: boolean, set: (v: boolean) => void) => (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => change(set, !on)}
      className={cn(
        "flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3 text-sm transition-colors",
        on ? "border-primary/50 bg-primary/10" : "text-muted-foreground hover:border-primary/30",
      )}
    >
      {label}
      <span aria-hidden className={cn("flex h-5 w-9 items-center rounded-full p-0.5 transition-colors", on ? "bg-primary" : "bg-muted-foreground/30")}>
        <span className={cn("size-4 rounded-full bg-background transition-transform", on && "translate-x-4")} />
      </span>
    </button>
  )

  const ratio = formats.find((x) => x.id === format)!.ratio

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={() => {
          new Image().src = urlFor("glass")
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
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
            <a
              href={urlFor(theme, "&download=1")}
              download
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:w-fit"
            >
              <DownloadIcon className="size-4" aria-hidden /> Download PNG
            </a>
            <button
              type="button"
              onClick={share}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 font-medium transition-colors hover:bg-muted sm:w-fit"
            >
              <Share2Icon className="size-4" aria-hidden /> Share on X
            </button>
            {note ? <p className="text-xs text-muted-foreground" role="status">{note}</p> : null}
          </div>
        }
      >
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
            <div className={cn("relative mx-auto w-full overflow-hidden rounded-2xl border bg-muted", format === "story" && "max-h-[60dvh] max-w-72")} style={{ aspectRatio: ratio }}>
              {!ready ? <span className="absolute inset-0 animate-pulse bg-muted-foreground/10" aria-hidden /> : null}
              {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image */}
              <img
                key={src}
                src={src}
                alt={`Cashback card, ${theme} style`}
                onLoad={() => setReady(true)}
                className={cn("size-full object-contain transition-opacity", ready ? "opacity-100" : "opacity-0")}
              />
            </div>
            <div className="flex flex-col gap-4">
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-xs text-muted-foreground">Style</legend>
                <div role="radiogroup" aria-label="Card style" className="flex gap-2">
                  {themes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={theme === t.id}
                      onClick={() => theme !== t.id && change(setTheme, t.id)}
                      className={cn(
                        "min-h-11 flex-1 rounded-xl border text-sm font-medium transition-colors",
                        theme === t.id ? "border-primary/60 bg-primary/15 text-primary" : "text-muted-foreground hover:border-primary/30",
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-xs text-muted-foreground">Size</legend>
                <div role="radiogroup" aria-label="Card size" className="flex gap-2">
                  {formats.map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      role="radio"
                      aria-checked={format === x.id}
                      onClick={() => format !== x.id && change(setFormat, x.id)}
                      className={cn(
                        "flex min-h-11 flex-1 flex-col items-center justify-center rounded-xl border text-sm font-medium transition-colors",
                        format === x.id ? "border-primary/60 bg-primary/15 text-primary" : "text-muted-foreground hover:border-primary/30",
                      )}
                    >
                      {x.label}
                      <span className="font-mono text-[10px] font-normal opacity-70">{x.hint}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-xs text-muted-foreground">Show on the card</legend>
                {toggle("My X handle", handle, setHandle)}
                {toggle("Account size", size, setSize)}
                {toggle("Round amounts", round, setRound)}
              </fieldset>
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}
