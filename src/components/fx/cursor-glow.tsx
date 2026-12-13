"use client"

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion"
import { useEffect } from "react"

/** Soft light that trails the pointer. Desktop with a real pointer only. */
export function CursorGlow() {
  const reduce = useReducedMotion()
  const opacity = useMotionValue(0)
  const x = useMotionValue(-400)
  const y = useMotionValue(-400)
  const sx = useSpring(x, { stiffness: 120, damping: 20, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 120, damping: 20, mass: 0.6 })

  useEffect(() => {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const move = (event: PointerEvent) => {
      opacity.set(0.6)
      x.set(event.clientX - 250)
      y.set(event.clientY - 250)
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => window.removeEventListener("pointermove", move)
  }, [reduce, x, y, opacity])

  if (reduce) return null

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-0 size-[500px] rounded-full mix-blend-screen"
      style={{
        x: sx,
        y: sy,
        opacity,
        background:
          "radial-gradient(circle, color-mix(in oklch, var(--primary) 22%, transparent), transparent 65%)",
      }}
    />
  )
}
