"use client"

import { useSyncExternalStore } from "react"

import { liveOffer, type Firm } from "@/content/site"

const noSubscribe = () => () => {}

/** A firm's time-limited code. Decided in the browser, so a built page stops showing it once it ends. */
export function FirmOffer({ firm }: { firm: Firm }) {
  const live = useSyncExternalStore(noSubscribe, () => liveOffer(firm) !== null, () => false)
  if (!live || !firm.offer) return null
  const { code, percent, until, condition } = firm.offer
  const day = new Date(`${until}T00:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", timeZone: "UTC" })
  return (
    <p className="rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-sm">
      <span className="font-semibold text-primary">{percent}% off</span> with {code} until {day}
      {condition ? <span className="block text-xs text-muted-foreground">{condition}</span> : null}
    </p>
  )
}
