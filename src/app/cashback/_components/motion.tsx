"use client"

import { animate, motion, useInView } from "framer-motion"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { formatUsd } from "@/lib/cashback/format"

/** Fades and lifts its children in once, staggered by `delay`. */
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** Counts a dollar amount up from zero the first time it scrolls into view. */
export function CountUp({ cents, className }: { cents: number; className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, cents, {
      duration: reduce ? 0 : Math.min(1.4, 0.5 + cents / 2_000_000),
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(v >= cents ? cents : Math.round(v / 100) * 100),
      // Always land on the exact amount, cents included.
      onComplete: () => setShown(cents),
    })
    return () => controls.stop()
  }, [cents, inView, reduce])

  return (
    <span ref={ref} className={className}>
      <span aria-hidden>{formatUsd(shown)}</span>
      <span className="sr-only">{formatUsd(cents)}</span>
    </span>
  )
}

/** Animated fill for a progress bar. */
export function Fill({ pct, className }: { pct: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { width: 0 }}
      animate={{ width: `${pct}%` }}
      transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
    />
  )
}
