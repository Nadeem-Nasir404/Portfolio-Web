"use client"

import { CheckIcon, CopyIcon, DownloadIcon, Loader2Icon, RefreshCwIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Modal } from "@/components/modal"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"

const themes = [
  { id: "dark", label: "Dark", swatch: "bg-[#0a0c0f] ring-white/25" },
  { id: "light", label: "Light", swatch: "bg-[#eef5f7] ring-black/15" },
  { id: "glass", label: "Glass", swatch: "bg-[linear-gradient(140deg,#0c4a5e,#3b2f7a)] ring-white/25" },
] as const
type Theme = (typeof themes)[number]["id"]

const formats = [
  { id: "post", label: "Post", hint: "1200×630", ratio: "1200 / 630" },
  { id: "story", label: "Story", hint: "1080×1920", ratio: "1080 / 1920" },
] as const
type Format = (typeof formats)[number]["id"]

type Load = "loading" | "ready" | "error"

/** X logo, since lucide has none. */
function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

/** The popup previews the exact PNG the buttons save, so what you see is what you post. */
export function CardDownload({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>("glass")
  const [format, setFormat] = useState<Format>("post")
  const [handle, setHandle] = useState(true)
  const [size, setSize] = useState(true)
  const [load, setLoad] = useState<Load>("loading")
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState<"copy" | "share" | null>(null)
  const [note, setNote] = useState("")
  const [copied, setCopied] = useState(false)

  const urlFor = (t: Theme, f: Format = format) => {
    const p = new URLSearchParams({ theme: t, format: f })
    if (!handle) p.set("handle", "0")
    if (!size) p.set("size", "0")
    return `/cashback/card/${id}?${p.toString()}`
  }
  const src = urlFor(theme)
  const ratio = formats.find((x) => x.id === format)!.ratio

  // Warm the browser cache so the next style or size click is instant. This waits until the card on screen
  // has loaded and then asks for one image at a time: asking for all five at once made each of them render
  // on its own cold server, so the one the buyer is looking at came last.
  useEffect(() => {
    if (!open || load !== "ready") return
    let stopped = false
    const queue = [...themes.filter((t) => t.id !== theme).map((t) => urlFor(t.id)), urlFor(theme, format === "post" ? "story" : "post")]
    const next = () => {
      const url = queue.shift()
      if (stopped || !url) return
      const img = new Image()
      img.onload = img.onerror = next
      img.src = url
    }
    next()
    return () => {
      stopped = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- urlFor reads the options below
  }, [open, load, id, theme, format, handle, size])

  const reset = () => {
    setLoad("loading")
    setNote("")
    setCopied(false)
  }
  const change = <T,>(set: (v: T) => void, v: T) => {
    reset()
    set(v)
  }

  async function pngBlob() {
    const res = await fetch(src)
    if (!res.ok) throw new Error("card")
    return res.blob()
  }

  /** Puts the PNG on the clipboard so it pastes straight into the X post box. */
  async function copyImage(blob?: Blob) {
    if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) return false
    try {
      // Safari only allows the write inside the click, so hand it a promise when there is no blob yet.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob ?? pngBlob() })])
      return true
    } catch {
      return false
    }
  }

  async function onCopy() {
    setBusy("copy")
    const ok = await copyImage()
    setBusy(null)
    setCopied(ok)
    setNote(ok ? "Image copied. Paste it into your post." : "This browser can't copy images. Use Download PNG instead.")
  }

  async function onShare() {
    const text = `Got cashback on my prop firm purchase through @${site.handle}. Use code ${site.referralCode}`
    const link = `${window.location.origin}/cashback`
    setBusy("share")
    setNote("")
    try {
      const blob = await pngBlob()
      const file = new File([blob], "nadxbt-cashback.png", { type: "image/png" })
      // Phones: the share sheet hands the image straight to the X app.
      if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${text}\n${link}` })
      } else {
        // Computers: copy the image, then open the post box, so it only needs a paste.
        const ok = await copyImage(blob)
        window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`, "_blank", "noopener,noreferrer")
        setCopied(ok)
        setNote(ok ? "Image copied. Paste it into your post with Ctrl+V or Cmd+V." : "Post box opened. Download the card and attach it.")
      }
    } catch (err) {
      // Closing the share sheet isn't an error.
      if (!(err instanceof DOMException && err.name === "AbortError")) setNote("Couldn't get the card. Try again.")
    }
    setBusy(null)
  }

  const segment = (selected: boolean) =>
    cn(
      "flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/60",
      selected ? "bg-background text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground",
    )

  const toggle = (label: string, on: boolean, set: (v: boolean) => void) => (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => change(set, !on)}
      className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 text-sm outline-none transition-colors hover:bg-background/60 focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <span className={on ? "text-foreground" : "text-muted-foreground"}>{label}</span>
      <span aria-hidden className={cn("flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors", on ? "bg-primary" : "bg-muted-foreground/30")}>
        <span className={cn("size-4 rounded-full bg-background shadow-sm transition-transform", on && "translate-x-4")} />
      </span>
    </button>
  )

  const heading = (text: string) => <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{text}</span>
  const notReady = load !== "ready"

  return (
    <>
      <button
        type="button"
        onClick={() => {
          reset()
          setOpen(true)
        }}
        // Start making the card as soon as a finger or mouse goes down, before the click lands.
        onPointerEnter={() => {
          new Image().src = urlFor(theme)
        }}
        onPointerDown={() => {
          new Image().src = urlFor(theme)
        }}
        className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 font-medium whitespace-nowrap text-primary transition-colors hover:bg-primary/20"
      >
        <DownloadIcon className="size-3.5 shrink-0" aria-hidden /> Download card
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Your cashback card"
        variant="sheet"
        wide
        footer={
          <div className="flex w-full flex-col gap-2">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <a
                href={`${src}&download=1`}
                download
                aria-disabled={notReady}
                tabIndex={notReady ? -1 : undefined}
                className={cn(
                  "col-span-2 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-medium text-primary-foreground transition-opacity hover:opacity-90",
                  notReady && "pointer-events-none opacity-60",
                )}
              >
                <DownloadIcon className="size-4" aria-hidden /> Download PNG
              </a>
              <button
                type="button"
                onClick={onShare}
                disabled={notReady || busy !== null}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 font-medium transition-colors hover:bg-muted disabled:opacity-60"
              >
                {busy === "share" ? <Loader2Icon className="size-4 animate-spin" aria-hidden /> : <XLogo className="size-3.5" />}
                Share on X
              </button>
              <button
                type="button"
                onClick={onCopy}
                disabled={notReady || busy !== null}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 font-medium transition-colors hover:bg-muted disabled:opacity-60"
              >
                {busy === "copy" ? (
                  <Loader2Icon className="size-4 animate-spin" aria-hidden />
                ) : copied ? (
                  <CheckIcon className="size-4 text-primary" aria-hidden />
                ) : (
                  <CopyIcon className="size-4" aria-hidden />
                )}
                {copied ? "Copied" : "Copy image"}
              </button>
            </div>
            {note ? (
              <p className="text-xs text-muted-foreground" role="status">
                {note}
              </p>
            ) : null}
          </div>
        }
      >
        <div className="grid gap-5 p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_17rem] md:gap-6">
          {/* The stage keeps one height for both sizes on a computer, so the popup doesn't jump when you switch. */}
          <div className="flex items-center justify-center rounded-2xl border bg-muted/50 p-3 sm:p-5 md:h-[27rem]">
            <div
              className={cn(
                "relative overflow-hidden rounded-xl shadow-lg ring-1 ring-black/5",
                format === "story" ? "h-[52dvh] max-w-full md:h-full" : "w-full",
              )}
              style={{ aspectRatio: ratio }}
            >
              {load === "loading" ? (
                <span className="absolute inset-0 flex flex-col justify-between bg-muted-foreground/10 p-[6%]" role="status">
                  <span className="flex items-center gap-3">
                    <span className="size-10 animate-pulse rounded-xl bg-muted-foreground/15" />
                    <span className="h-3 w-1/3 animate-pulse rounded-full bg-muted-foreground/15" />
                  </span>
                  <span className="flex flex-col gap-2">
                    <span className="h-8 w-1/2 animate-pulse rounded-lg bg-muted-foreground/15" />
                    <span className="h-3 w-2/5 animate-pulse rounded-full bg-muted-foreground/15" />
                  </span>
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2Icon className="size-3.5 animate-spin" aria-hidden /> Making your card…
                  </span>
                </span>
              ) : null}
              {load === "error" ? (
                <div className="absolute inset-0 grid place-items-center bg-muted p-4 text-center text-sm text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    Couldn&apos;t load the card.
                    <button
                      type="button"
                      onClick={() => {
                        setLoad("loading")
                        setAttempt((n) => n + 1)
                      }}
                      className="flex min-h-9 items-center gap-1.5 rounded-full border px-3 font-medium text-foreground hover:bg-background"
                    >
                      <RefreshCwIcon className="size-3.5" aria-hidden /> Try again
                    </button>
                  </div>
                </div>
              ) : null}
              {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image */}
              <img
                key={`${src}#${attempt}`}
                src={attempt ? `${src}&r=${attempt}` : src}
                alt={`Cashback card, ${theme} style, ${format} size`}
                onLoad={() => setLoad("ready")}
                onError={() => setLoad("error")}
                className={cn("size-full object-contain transition-opacity duration-200", load === "ready" ? "opacity-100" : "opacity-0")}
              />
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              {heading("Style")}
              <div role="radiogroup" aria-label="Card style" className="flex gap-1 rounded-xl bg-muted p-1">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={theme === t.id}
                    onClick={() => theme !== t.id && change(setTheme, t.id)}
                    className={segment(theme === t.id)}
                  >
                    <span aria-hidden className={cn("size-3.5 shrink-0 rounded-full ring-1", t.swatch)} />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {heading("Size")}
              <div role="radiogroup" aria-label="Card size" className="flex gap-1 rounded-xl bg-muted p-1">
                {formats.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    role="radio"
                    aria-checked={format === x.id}
                    onClick={() => format !== x.id && change(setFormat, x.id)}
                    className={cn(segment(format === x.id), "min-h-12 flex-col gap-0")}
                  >
                    {x.label}
                    <span className="font-mono text-[10px] font-normal opacity-70">{x.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {heading("Show on the card")}
              <div className="flex flex-col rounded-xl bg-muted p-1">
                {toggle("My X handle", handle, setHandle)}
                {toggle("Account size", size, setSize)}
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}
