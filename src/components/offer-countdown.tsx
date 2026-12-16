"use client"

import { useEffect, useState } from "react"

/** Counts down to the end of an offer date that is already in the data (that UTC day included). */
export function OfferCountdown({ until }: { until: string }) {
  const [label, setLabel] = useState<string | null>(null)
  useEffect(() => {
    const end = new Date(`${until}T23:59:59Z`).getTime()
    const tick = () => {
      const left = end - Date.now()
      if (left <= 0) {
        setLabel("Ended")
        return
      }
      const days = Math.floor(left / 86_400_000)
      const hours = Math.floor((left % 86_400_000) / 3_600_000)
      setLabel(days > 0 ? `${days}d ${hours}h left` : `${hours}h left`)
    }
    tick()
    const timer = window.setInterval(tick, 60_000)
    return () => window.clearInterval(timer)
  }, [until])
  if (!label) return null
  return <span className="font-mono text-xs text-primary">{label}</span>
}
