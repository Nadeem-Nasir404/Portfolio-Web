"use client"

import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion"
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

const ease = [0.22, 1, 0.36, 1] as const

/** Thin bar across the top of the viewport that fills as the page scrolls. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    mass: 0.3,
  })

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-linear-to-r from-chart-2 via-primary to-chart-3"
    />
  )
}

/** Soft light that follows the pointer across the whole page (fine pointers only). */
export function CursorGlow() {
  const reduce = useReducedMotion()
  const x = useMotionValue(-400)
  const y = useMotionValue(-400)
  const sx = useSpring(x, { stiffness: 120, damping: 20, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 120, damping: 20, mass: 0.4 })
  const background = useMotionTemplate`radial-gradient(420px circle at ${sx}px ${sy}px, color-mix(in oklch, var(--primary) 9%, transparent), transparent 70%)`
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (reduce) return
    const fine = window.matchMedia("(pointer: fine)")
    if (!fine.matches) return
    const move = (event: globalThis.PointerEvent) => {
      setEnabled(true)
      x.set(event.clientX)
      y.set(event.clientY)
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => window.removeEventListener("pointermove", move)
  }, [reduce, x, y])

  if (!enabled) return null

  return (
    <motion.div
      aria-hidden
      style={{ background }}
      className="pointer-events-none fixed inset-0 z-30 mix-blend-screen"
    />
  )
}

/**
 * Splits a line into words and lifts each one out of a mask, one after another.
 * Screen readers get the full text once.
 */
export function SplitWords({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
}: {
  text: string
  className?: string
  wordClassName?: string
  delay?: number
  stagger?: number
}) {
  const reduce = useReducedMotion()
  const words = text.split(" ")

  return (
    <span className={cn("block", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden pb-[0.08em] align-bottom"
          >
            <motion.span
              className={cn("inline-block", wordClassName)}
              initial={reduce ? false : { y: "105%", rotate: 4 }}
              animate={{ y: "0%", rotate: 0 }}
              transition={{
                duration: 0.9,
                delay: delay + index * stagger,
                ease,
              }}
            >
              {word}
              {index < words.length - 1 ? " " : null}
            </motion.span>
          </span>
        ))}
      </span>
    </span>
  )
}

/** Fades and lifts content in on first load, with an optional delay. */
export function FadeUp({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Counts up to a figure like "700+", "~1.6K" or "3" when it scrolls into view.
 * The final text is rendered on the server so nothing is lost without JS.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" })
  const reduce = useReducedMotion()
  const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/)

  useEffect(() => {
    const node = ref.current
    if (!node || !match || !inView || reduce) return
    const [, prefix, num, suffix] = match
    const target = Number.parseFloat(num)
    const decimals = num.includes(".") ? num.split(".")[1].length : 0
    const controls = animate(0, target, {
      duration: 1.6,
      ease,
      onUpdate(latest) {
        node.textContent = `${prefix}${latest.toFixed(decimals)}${suffix}`
      },
    })
    return () => controls.stop()
    // match is derived from value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value])

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {value}
    </span>
  )
}

/** Pulls its child gently toward the pointer. */
export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 15, mass: 0.3 })
  const sy = useSpring(y, { stiffness: 220, damping: 15, mass: 0.3 })

  function move(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left - rect.width / 2) * strength)
    y.set((event.clientY - rect.top - rect.height / 2) * strength)
  }

  function leave() {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ x: sx, y: sy }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  )
}

/** 3D tilt that follows the pointer, with a moving glare. */
export function Tilt({
  children,
  className,
  max = 10,
}: {
  children: ReactNode
  className?: string
  max?: number
}) {
  const reduce = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spx = useSpring(px, { stiffness: 150, damping: 18 })
  const spy = useSpring(py, { stiffness: 150, damping: 18 })
  const rotateX = useTransform(spy, [0, 1], [max, -max])
  const rotateY = useTransform(spx, [0, 1], [-max, max])
  const glareX = useTransform(spx, [0, 1], ["0%", "100%"])
  const glareY = useTransform(spy, [0, 1], ["0%", "100%"])
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgb(255 255 255 / 0.22), transparent 55%)`

  function move(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return
    const rect = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - rect.left) / rect.width)
    py.set((event.clientY - rect.top) / rect.height)
  }

  function leave() {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div className={cn("perspective-[1000px]", className)}>
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group/tilt relative"
      >
        {children}
        {reduce ? null : (
          <motion.div
            aria-hidden
            style={{ background: glare }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
          />
        )}
      </motion.div>
    </div>
  )
}

/**
 * Card wrapper that lights its border and surface where the pointer is.
 * Styling lives in the `spotlight` utility in globals.css.
 */
export function Spotlight({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  function move(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`)
  }

  return (
    <motion.div
      onPointerMove={move}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={cn("spotlight h-full rounded-xl", className)}
    >
      {children}
    </motion.div>
  )
}

/** Moves its child on the y axis at a different speed than the page. */
export function Parallax({
  children,
  className,
  offset = 60,
}: {
  children: ReactNode
  className?: string
  offset?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset])

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduce ? undefined : { y }}>{children}</motion.div>
    </div>
  )
}

/** Image frame that starts slightly zoomed and clipped, then opens as it scrolls in. */
export function ScrollZoom({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  })
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1])
  const radius = useTransform(scrollYProgress, [0, 1], [48, 16])
  const innerScale = useTransform(scrollYProgress, [0, 1], [1.15, 1])

  return (
    <motion.div
      ref={ref}
      style={reduce ? undefined : { scale, borderRadius: radius }}
      className={cn("overflow-hidden", className)}
    >
      <motion.div style={reduce ? undefined : { scale: innerScale }}>
        {children}
      </motion.div>
    </motion.div>
  )
}

/** A vertical line that draws itself as the section scrolls past. */
export function ScrollLine({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 50%"],
  })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })

  return (
    <div ref={ref} aria-hidden className={cn("absolute w-px bg-border", className)}>
      <motion.div
        style={{ scaleY }}
        className="absolute inset-0 origin-top bg-linear-to-b from-primary via-chart-2 to-transparent"
      />
    </div>
  )
}
