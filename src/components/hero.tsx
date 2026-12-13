"use client"

import { BadgeCheckIcon } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { ScrambleText } from "@/components/fx/scramble-text"
import { buttonVariants } from "@/components/ui/button"
import { firms, links, site } from "@/content/site"

const phrases = [
  "Prop firm deals, listed in the open.",
  "Copy NADXBT where a firm publishes it.",
  "A free Discord. No paid course.",
]

const floaters = [firms[0], firms[1], firms[2]].filter(Boolean)

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 opacity-30 mask-[radial-gradient(ellipse_at_center,black_25%,transparent_72%)]"
      />
      <div
        aria-hidden
        className="aurora pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 opacity-40"
      />
      <CandleField />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 md:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] md:py-20">
        <motion.div
          className="flex flex-col gap-6"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
        >
          <Item>
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[11px] tracking-[0.25em] text-primary uppercase">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              {site.brand} · {site.location}
            </p>
          </Item>
          <Item>
            <h1 className="font-serif text-[clamp(3.6rem,9vw,7rem)] leading-[0.92] tracking-tight">
              <span className="block text-muted-foreground">Hey, I&apos;m</span>
              <span className="text-gradient glow-text block">
                <span className="sr-only"> </span>
                <ScrambleText text={`${site.shortName}.`} />
              </span>
            </h1>
          </Item>
          <Item>
            <TypedLine />
          </Item>
          <Item>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty md:text-lg">
              I&apos;m {site.legalName}. I&apos;ve been trading for {site.yearsTradingPhrase}:
              crypto, NQ, and gold. Founder of {site.brand}, {site.communityLabel}{" "}
              traders, and the public prop firm perks I list in the open.
            </p>
          </Item>
          <Item>
            <div className="flex flex-wrap items-center gap-3">
              <CopyCode />
              <a
                href={links.discord}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                  className: "min-h-11 px-4",
                })}
              >
                Join Discord
              </a>
            </div>
          </Item>
          <Item>
            <Counters />
          </Item>
        </motion.div>
        <Portrait />
      </div>
    </section>
  )
}

function Item({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22, filter: "blur(6px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
      }}
    >
      {children}
    </motion.div>
  )
}

function TypedLine() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(0)
  const phrase = phrases[index] ?? phrases[0]

  useEffect(() => {
    if (reduce) {
      // Show the full line at once. Set from a frame callback, after hydration.
      const frame = requestAnimationFrame(() => setCount(phrase.length))
      return () => cancelAnimationFrame(frame)
    }
    if (count < phrase.length) {
      const timeout = window.setTimeout(() => setCount((value) => value + 1), 42)
      return () => window.clearTimeout(timeout)
    }
    const timeout = window.setTimeout(() => {
      setIndex((value) => (value + 1) % phrases.length)
      setCount(0)
    }, 1600)
    return () => window.clearTimeout(timeout)
  }, [count, phrase, reduce])

  const shown = phrase.slice(0, count)

  return (
    <p className="max-w-xl min-h-16 font-mono text-lg text-primary text-balance md:text-xl" aria-live="polite">
      {/* Reduced motion is only known in the browser, so the text can differ from the server. */}
      <span suppressHydrationWarning>{shown}</span>
      <span aria-hidden className="ml-1 inline-block h-5 w-2 translate-y-1 animate-pulse bg-primary">
        {" "}
      </span>
    </p>
  )
}

function Counters() {
  return (
    <dl className="grid max-w-lg grid-cols-3 gap-3">
      <Counter value={3} label="Years trading" />
      <Counter value={700} suffix="+" label="Alpha Lab traders" />
      <Counter value={0} label="Paid courses" />
    </dl>
  )
}

function Counter({
  value,
  suffix = "",
  label,
}: {
  value: number
  suffix?: string
  label: string
}) {
  const reduce = useReducedMotion()
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (reduce) {
      const frame = requestAnimationFrame(() => setCurrent(value))
      return () => cancelAnimationFrame(frame)
    }
    const start = performance.now()
    const duration = 900
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - t) ** 3
      setCurrent(Math.round(value * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduce, value])

  return (
    <div className="flex flex-col gap-1 surface rounded-2xl px-3.5 py-3">
      <dd suppressHydrationWarning className="font-mono text-2xl tracking-tight whitespace-nowrap md:text-3xl">
        {current}
        {suffix}
      </dd>
      <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">{label}</dt>
    </div>
  )
}

function Portrait() {
  const reduce = useReducedMotion()
  const radius = "clamp(150px, 21vw, 205px)"
  return (
    <figure className="mx-auto flex w-full max-w-[440px] flex-col gap-3">
      <motion.div
        className="relative aspect-square w-full"
        initial={reduce ? false : { opacity: 0, scale: 0.9, rotate: -3 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      >
        <div aria-hidden className="absolute inset-[8%] rounded-full bg-primary/25 blur-3xl" />
        <div aria-hidden className="absolute inset-[10%] rounded-full border border-primary/20" />
        <div aria-hidden className="absolute inset-[3%] rounded-full border border-dashed border-chart-2/25" />
        <div aria-hidden className="orbit absolute inset-0">
          {floaters.map((firm, index) => {
            const angle = (360 / floaters.length) * index - 60
            return (
              <span
                key={firm.id}
                className="absolute top-1/2 left-1/2 -mt-6 -ml-6"
                style={{ transform: `rotate(${angle}deg) translateX(${radius}) rotate(${-angle}deg)` }}
              >
                <span className="orbit-counter block">
                  <FirmLogo firm={firm} className="size-12 shadow-[0_0_24px_-4px_var(--primary)] ring-1 ring-primary/40" />
                </span>
              </span>
            )
          })}
        </div>
        <div className="absolute inset-[17%]">
          <div className="relative h-full overflow-hidden rounded-[2rem] p-[3px]">
            <div aria-hidden className="ring-conic absolute -inset-1/2" />
            <div className="relative h-full overflow-hidden rounded-[calc(2rem-3px)] bg-card">
              <Image
                src="/avatar.jpg"
                alt="Portrait of Nad from his X profile: illustrated, black hair, blue eyes, light shirt, sword hilt over the shoulder."
                width={400}
                height={400}
                priority
                className="size-full object-cover"
                sizes="320px"
              />
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/50 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </motion.div>
      <figcaption className="flex items-center justify-between gap-3 px-2 text-sm">
        <a
          href={links.x}
          rel="me noopener noreferrer"
          target="_blank"
          className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
        >
          <BadgeCheckIcon aria-hidden className="size-4 text-primary" />
          <span>@{site.handle}</span>
          <span className="sr-only">, blue verified on X</span>
        </a>
        <span className="text-muted-foreground">{site.followersLabel} on X</span>
      </figcaption>
    </figure>
  )
}

function CandleField() {
  const heights = [28, 46, 34, 62, 40, 70, 48, 36, 58, 44]
  return (
    <svg
      aria-hidden
      viewBox="0 0 360 120"
      className="pointer-events-none absolute right-0 bottom-0 hidden w-[420px] opacity-25 md:block"
    >
      {heights.map((height, index) => (
        <rect
          key={height + index}
          className="candle fill-primary"
          x={16 + index * 34}
          y={100 - height}
          width="10"
          height={height}
          rx="2"
          style={{ animationDelay: `${index * 0.15}s` }}
        />
      ))}
    </svg>
  )
}
