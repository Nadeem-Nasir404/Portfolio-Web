"use client"

import { useEffect } from "react"

import { firms } from "@/content/site"

/** Strips a trailing slash so "https://x.com/r/a/" and "https://x.com/r/a" match. */
const clean = (url: string) => url.replace(/\/+$/, "")
const byUrl = new Map(firms.map((firm) => [clean(firm.referralUrl), firm.id]))

/**
 * Counts clicks on any link to a firm's referral URL, wherever it is on the site, so no link
 * has to change. sendBeacon goes out even as the page navigates away, and never delays it.
 */
export function ClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.type === "auxclick" && event.button !== 1) return
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!link) return
      const firm = byUrl.get(clean(link.href))
      if (!firm || !navigator.sendBeacon) return
      navigator.sendBeacon("/api/click", JSON.stringify({ firm, path: location.pathname }))
    }
    document.addEventListener("click", onClick, true)
    document.addEventListener("auxclick", onClick, true)
    return () => {
      document.removeEventListener("click", onClick, true)
      document.removeEventListener("auxclick", onClick, true)
    }
  }, [])
  return null
}
