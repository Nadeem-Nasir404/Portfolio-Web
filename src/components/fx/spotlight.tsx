"use client"

import { useReducedMotion } from "framer-motion"
import { useRef, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/** Wrapper that adds a pointer-tracked glow border and a small 3D tilt on hover. */
export function Spotlight({
  children,
  className,
  tilt = true,
}: {
  children: ReactNode
  className?: string
  tilt?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el || event.pointerType === "touch") return
    const rect = el.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    el.style.setProperty("--mx", `${px * 100}%`)
    el.style.setProperty("--my", `${py * 100}%`)
    if (tilt && !reduce) {
      el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 5}deg) rotateY(${(px - 0.5) * 6}deg) translateZ(0)`
    }
  }

  function onLeave() {
    const el = ref.current
    if (el) el.style.transform = ""
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("spot-card h-full rounded-2xl transition-transform duration-200 ease-out", className)}
    >
      {children}
    </div>
  )
}
