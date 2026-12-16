"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { DiscordIcon, discordButton } from "@/components/discord-icon"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

import { buttonVariants } from "@/components/ui/button"
import { links, site } from "@/content/site"

/** Sticky bar on phones: copy the code or join Discord from anywhere on the page. */
export function MobileCta() {
  const [visible, setVisible] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timeout)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.referralCode)
      setCopied(true)
      toast.success(`Copied ${site.referralCode}`)
    } catch {
      toast.error("Couldn't copy. Select the code and copy it manually.")
    }
  }

  return (
    <div
      data-mobile-cta
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 md:hidden dark:bg-background/90 ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-md items-center gap-2">
        <button
          type="button"
          onClick={copy}
          tabIndex={visible ? 0 : -1}
          className="flex min-h-11 flex-1 items-center justify-between gap-2 rounded-xl border border-primary/40 bg-primary/10 px-3 text-primary shadow-[0_0_22px_-8px_var(--primary)]"
          aria-label={`Copy code ${site.referralCode}`}
        >
          <span className="font-mono text-sm font-semibold tracking-[0.16em]">
            {site.referralCode}
          </span>
          <span className="flex items-center gap-1 text-xs">
            {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
            {copied ? "Copied" : "Copy"}
          </span>
        </button>
        <a
          href={links.discord}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={visible ? 0 : -1}
          className={cn(
            buttonVariants({ size: "lg" }),
            "min-h-11 gap-2 px-4",
            discordButton,
          )}
        >
          <DiscordIcon className="size-4" />
          Discord
        </a>
      </div>
    </div>
  )
}
