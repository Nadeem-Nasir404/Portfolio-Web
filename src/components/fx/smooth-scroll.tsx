"use client"

import { useReducedMotion } from "framer-motion"
import Lenis from "lenis"
import { useEffect } from "react"

/** Inertia scrolling via Lenis. Skipped for reduced motion. */
export function SmoothScroll() {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return
    const lenis = new Lenis({ duration: 1.1, anchors: true })
    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)
    const sync = () => {
      if (document.documentElement.hasAttribute("data-menu-open")) lenis.stop()
      else lenis.start()
    }
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-menu-open"] })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [reduce])

  return null
}
