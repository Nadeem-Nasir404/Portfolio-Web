"use client"

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"

/**
 * Decorative price action behind the hero: candles grow in, a VWAP-style line
 * draws across them, and a value-area band fades up. The data is generated
 * from a fixed seed so server and client render the same shapes. It is art,
 * not a real chart.
 */

const COUNT = 42
const WIDTH = 1200
const HEIGHT = 520

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const candles = (() => {
  const rand = seeded(7)
  const out: { o: number; c: number; h: number; l: number }[] = []
  let price = 300
  for (let i = 0; i < COUNT; i += 1) {
    const drift = Math.sin(i / 6) * 6 - 1.6
    const o = price
    const c = Math.max(80, Math.min(440, o + drift + (rand() - 0.5) * 34))
    const h = Math.min(o, c) - rand() * 18
    const l = Math.max(o, c) + rand() * 18
    out.push({ o, c, h, l })
    price = c
  }
  return out
})()

const step = WIDTH / COUNT
const linePath = candles
  .map((candle, i) => {
    const x = i * step + step / 2
    const y = (candle.o + candle.c) / 2
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`
  })
  .join(" ")

export function HeroChart() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, 120])
  const opacity = useTransform(scrollY, [0, 500], [1, 0.2])

  return (
    <motion.div
      aria-hidden
      style={{
        ...(reduce ? {} : { y, opacity }),
        maskImage:
          "linear-gradient(to bottom, transparent, black 25%, black 70%, transparent), linear-gradient(to right, rgb(0 0 0 / 0.25), rgb(0 0 0 / 0.35) 40%, black 70%)",
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }}
      className="pointer-events-none absolute inset-0"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-1/2 h-[80%] w-full -translate-y-1/2 opacity-40 md:opacity-60"
      >
        <defs>
          <linearGradient id="hero-line" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0" />
            <stop offset="30%" stopColor="var(--chart-2)" />
            <stop offset="100%" stopColor="var(--primary)" />
          </linearGradient>
        </defs>

        <motion.rect
          x="0"
          width={WIDTH}
          y="230"
          height="110"
          fill="var(--primary)"
          initial={reduce ? false : { opacity: 0, scaleY: 0 }}
          animate={{ opacity: 0.06, scaleY: 1 }}
          transition={{ duration: 1.4, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "center" }}
        />

        {candles.map((candle, i) => {
          const up = candle.c < candle.o
          const x = i * step + step / 2
          const top = Math.min(candle.o, candle.c)
          const body = Math.max(3, Math.abs(candle.c - candle.o))
          const color = up ? "var(--chart-2)" : "var(--chart-5)"
          return (
            <motion.g
              key={i}
              initial={reduce ? false : { opacity: 0, scaleY: 0 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.025, ease: "easeOut" }}
              style={{ transformOrigin: `${x}px ${top + body / 2}px` }}
            >
              <line
                x1={x}
                x2={x}
                y1={candle.h}
                y2={candle.l}
                stroke={color}
                strokeWidth="1.5"
              />
              <rect
                x={x - step * 0.3}
                y={top}
                width={step * 0.6}
                height={body}
                rx="1.5"
                fill={color}
                fillOpacity={up ? 0.9 : 0.55}
              />
            </motion.g>
          )
        })}

        <motion.path
          d={linePath}
          fill="none"
          stroke="url(#hero-line)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, delay: 0.5, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>
    </motion.div>
  )
}
