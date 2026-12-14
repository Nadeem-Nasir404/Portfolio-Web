"use client"

import { ArrowUpRightIcon, BadgeCheckIcon } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { ScrambleText } from "@/components/fx/scramble-text"
import { buttonVariants } from "@/components/ui/button"
import { firms, links, maxPublicDiscount, site, sortByDiscount } from "@/content/site"

const phrases = [
  "Prop firm deals, listed in the open.",
  "Copy NADXBT where a firm publishes it.",
  "A free Discord. No paid course.",
]

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 opacity-30 mask-[radial-gradient(ellipse_at_center,black_25%,transparent_72%)]"
      />
      <CandleField />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-x-12 gap-y-6 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:py-20">
        <motion.div
          className="flex min-w-0 flex-col gap-6 lg:self-end"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
        >
          <Item>
            <div className="flex flex-wrap items-center gap-3">
              <Image src="/avatar.jpg" alt="" width={56} height={56} className="size-14 rounded-full border" />
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-70 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-primary" />
                </span>
                {site.brand} · {site.location}
              </p>
              <a
                href={links.x}
                rel="me noopener noreferrer"
                target="_blank"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm underline-offset-4 hover:underline"
              >
                <BadgeCheckIcon aria-hidden className="size-4 text-primary" />@{site.handle}
                <span className="sr-only">, blue verified on X</span>
              </a>
            </div>
          </Item>
          <Item>
            <h1 className="font-serif text-[clamp(4.5rem,11vw,8rem)] leading-[0.98] tracking-tight">
              <span className="block text-muted-foreground">Hey, I&apos;m</span>
              <span className="block">
                <span className="sr-only"> </span>
                <ScrambleText text={`${site.shortName}.`} />
              </span>
            </h1>
          </Item>
          <Item>
            <p className="max-w-xl text-lg font-medium text-balance md:text-2xl">
              Prop firm discounts with code {site.referralCode}.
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
        </motion.div>
        {/* Phone order: intro, discounts, then the longer about text. */}
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Discounts />
        </div>
        <motion.div
          className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:self-start"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.4 } } }}
        >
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
            <Counters />
          </Item>
        </motion.div>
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
    <p className="max-w-xl min-h-14 font-mono text-lg text-primary text-balance md:text-xl" aria-live="polite">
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
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
    </div>
  )
}

function Discounts() {
  const listed = sortByDiscount(firms).filter((firm) => maxPublicDiscount(firm) !== null)
  const without = firms.filter((firm) => maxPublicDiscount(firm) === null).map((firm) => firm.name)

  return (
    <div className="surface min-w-0 overflow-hidden rounded-3xl">
      <div className="flex items-baseline justify-between gap-3 px-5 py-4">
        <h2 className="font-serif text-2xl">Discounts, biggest first</h2>
        <span className="text-sm text-muted-foreground">{listed.length} firms</span>
      </div>
      <ul>
        {listed.map((firm) => (
          <li key={firm.id} className="border-t">
            <a
              href={firm.referralUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="group flex min-h-14 items-center gap-3 px-5 py-2 outline-none transition-colors hover:bg-primary/10 focus-visible:bg-primary/10"
            >
              <FirmLogo firm={firm} className="size-8 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{firm.name}</span>
                <span className="block text-xs text-muted-foreground">
                  {firm.code ? `Code ${firm.code}` : "Through my link"}
                </span>
              </span>
              <span className="text-right">
                <span className="block font-mono text-xl text-primary">{maxPublicDiscount(firm)}%</span>
                <span className="block max-w-28 text-xs text-muted-foreground sm:max-w-40">
                  {firm.perk.replace(/^\d+%\s*/, "")}
                </span>
              </span>
              <ArrowUpRightIcon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
              />
            </a>
          </li>
        ))}
      </ul>
      <p className="border-t px-5 py-4 text-sm text-muted-foreground">
        No public discount: {without.join(", ")}.
      </p>
    </div>
  )
}

function CandleField() {
  const line =
    "M0 150 L60 138 L120 146 L180 110 L240 122 L300 84 L360 96 L420 58 L480 72 L540 34 L600 48 L660 18 L720 30 L800 8"
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 170"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full opacity-60"
    >
      <defs>
        <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hero-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--chart-2)" />
          <stop offset="100%" stopColor="var(--primary)" />
        </linearGradient>
      </defs>
      <path d={`${line} L800 170 L0 170 Z`} fill="url(#hero-area)" />
      <motion.path
        d={line}
        fill="none"
        stroke="url(#hero-line)"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.4, ease: "easeOut", delay: 0.5 }}
      />
    </svg>
  )
}
