"use client"

import { useReducedMotion } from "framer-motion"
import { useEffect } from "react"

export function CashbackCelebrate({ events }: { events: { id: string }[] }) {
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce || events.length === 0) return
    const unseen = events.filter((event) => !localStorage.getItem(`cb-seen-${event.id}`))
    if (!unseen.length) return
    for (const event of unseen) localStorage.setItem(`cb-seen-${event.id}`, "1")
    void import("canvas-confetti").then(({ default: confetti }) => {
      void confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 }, disableForReducedMotion: true })
    })
  }, [events, reduce])
  return null
}
