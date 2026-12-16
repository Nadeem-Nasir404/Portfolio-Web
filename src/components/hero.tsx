"use client"

import { BadgeCheckIcon } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { useReducedMotion } from "@/lib/use-reduced-motion"

import { CopyCode } from "@/components/copy-code"
import { DiscordIcon, discordButton } from "@/components/discord-icon"
import { cn } from "@/lib/utils"
import { ScrambleText } from "@/components/fx/scramble-text"
import { buttonVariants } from "@/components/ui/button"
import { firms, links, site } from "@/content/site"

const phrases = [
  "Prop firm deals, listed in the open.",
  "Copy NADXBT where a firm publishes it.",
  "A free Discord. No paid course.",
]

/** Fixed spots around the portrait, so nothing overlaps or drifts out of line. */
const floaters = [
  { label: "Trading", value: "4+ years", spot: "top-0 left-1/2 -translate-x-1/2" },
  { label: "Discord", value: `${site.communityLabel} members`, spot: "bottom-[6%] left-0" },
  { label: "Firms", value: `${firms.length} compared`, spot: "bottom-[6%] right-0" },
]

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 opacity-30 mask-[radial-gradient(ellipse_at_center,black_25%,transparent_72%)]"
      />
      <div aria-hidden className="zone-dots pointer-events-none absolute inset-0" />
      <CandleField />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-8 sm:px-8 md:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] md:py-10">
        <motion.div
          className="flex flex-col gap-4"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
        >
          <Item>
            <div className="flex items-center gap-3">
              <Image src="/avatar.jpg" alt="" width={56} height={56} className="size-14 rounded-full border md:hidden" />
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-70 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-primary" />
                </span>
                {site.brand}
              </p>
            </div>
          </Item>
          <Item instant>
            <h1
              aria-labelledby="hero-greeting hero-name"
              className="font-serif text-[clamp(4rem,min(13vw,13.5vh),8rem)] leading-[0.98] tracking-tight"
            >
              <span id="hero-greeting" className="block text-muted-foreground">
                Hey, I&apos;m
              </span>
              <span className="block">
                <span id="hero-name" className="sr-only">
                  {site.shortName}.
                </span>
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
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "min-h-12 gap-2 px-6 text-base",
                  discordButton,
                )}
              >
                <DiscordIcon className="size-5" />
                Join Discord
              </a>
            </div>
          </Item>
          <Item>
            <TypedLine />
          </Item>
          <Item>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty">
              I&apos;m {site.legalName}. I&apos;ve been trading for {site.yearsTradingPhrase}:
              crypto, NQ, and gold. Founder of {site.brand}, {site.communityLabel}{" "}
              traders, and the public prop firm perks I list in the open.
            </p>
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

function Item({ children, instant = false }: { children: React.ReactNode; instant?: boolean }) {
  return (
    <motion.div
      variants={{
        hidden: instant
          ? { opacity: 1, y: 0, filter: "blur(0px)" }
          : { opacity: 0, y: 22, filter: "blur(6px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: instant ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] } },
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
    <p className="max-w-xl min-h-14 md:min-h-7 font-mono text-lg text-primary text-balance md:text-xl" aria-live="polite">
      {/* Reduced motion is only known in the browser, so the text can differ from the server. */}
      <span suppressHydrationWarning>{shown}</span>
      <span aria-hidden className="ml-1 inline-block h-5 w-2 translate-y-1 animate-pulse bg-primary">
        {" "}
      </span>
    </p>
  )
}

/** Phones only: wider screens show the same three facts around the portrait. */
function Counters() {
  return (
    <dl className="grid max-w-lg grid-cols-3 gap-3 md:hidden">
      <Counter value={4} suffix="+" label="Years trading" />
      <Counter value={1000} suffix="+" label="Discord members" />
      <Counter value={firms.length} label="Firms compared" />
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

function Portrait() {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 120, damping: 14 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 120, damping: 14 })
  return (
    <figure className="mx-auto flex w-full max-w-[440px] flex-col gap-3 max-md:hidden">
      <motion.div
        className="relative aspect-square w-full"
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          mx.set((e.clientX - r.left) / r.width - 0.5)
          my.set((e.clientY - r.top) / r.height - 0.5)
        }}
        onPointerLeave={() => {
          mx.set(0)
          my.set(0)
        }}
        initial={reduce ? false : { opacity: 0, scale: 0.9, rotate: -3 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      >
        <div aria-hidden className="absolute inset-[8%] rounded-full bg-primary/25 blur-3xl" />
        <div aria-hidden className="absolute inset-[10%] rounded-full border border-primary/20" />
        <div aria-hidden className="absolute inset-[3%] rounded-full border border-dashed border-chart-2/25" />
        {floaters.map((chip) => (
          <span key={chip.label} className={`pointer-events-none absolute z-10 ${chip.spot}`}>
            <span className="float-y flex flex-col items-center rounded-2xl border border-primary/40 bg-background px-3.5 py-2 whitespace-nowrap backdrop-blur-md dark:bg-background/80">
              <span className="font-mono text-[10px] text-muted-foreground">{chip.label}</span>
              <span className="font-mono text-sm font-semibold text-primary">{chip.value}</span>
            </span>
          </span>
        ))}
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
      <figcaption className="relative z-10 mx-auto flex w-fit items-center justify-center gap-6 rounded-full border bg-background px-4 py-1.5 text-sm backdrop-blur-md dark:bg-background/85">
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
  const line =
    "M0 150 L60 138 L120 146 L180 110 L240 122 L300 84 L360 96 L420 58 L480 72 L540 34 L600 48 L660 18 L720 30 L800 8"
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 170"
      preserveAspectRatio="none"
      className="hero-plot pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-60"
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
