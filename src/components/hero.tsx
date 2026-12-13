"use client"

import { BadgeCheckIcon } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useReducedMotion } from "framer-motion"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { buttonVariants } from "@/components/ui/button"
import { firms, links, site } from "@/content/site"

const phrases = [
  "Prop firm deals, listed in the open.",
  "Copy NADXBT where a firm publishes it.",
  "Fifteen firms. One lab.",
]

const floaterSpots = [
  { top: "6%", left: "0px" },
  { top: "0px", right: "0px" },
  { top: "46%", left: "0px" },
  { bottom: "18%", right: "0px" },
  { bottom: "8%", left: "18%" },
]

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="aurora pointer-events-none absolute -inset-24 opacity-80" />
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 opacity-40 mask-[radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <CandleField />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-10 sm:px-8 md:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] md:py-16">
        <div className="flex flex-col gap-6">
          <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
            {site.brand} · {site.location}
          </p>
          <h1 className="font-serif text-[clamp(3.4rem,8vw,6.25rem)] leading-[0.9] tracking-tight">
            <span className="block text-muted-foreground italic">Hey, I&apos;m</span>
            <span className="block">
              <span className="sr-only"> </span>
              {site.shortName}.
            </span>
          </h1>
          <TypedLine />
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty md:text-lg">
            I&apos;m {site.legalName}. I&apos;ve been trading for {site.yearsTradingPhrase}:
            crypto, NQ, and gold. Founder of {site.brand}, {site.communityLabel}{" "}
            traders, and the public perks for {firms.length} prop firms.
          </p>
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
          <Counters />
        </div>
        <Portrait />
      </div>
    </section>
  )
}

function TypedLine() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(0)
  const phrase = phrases[index] ?? phrases[0]

  useEffect(() => {
    if (reduce) return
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

  const shown = reduce ? phrase : phrase.slice(0, count)

  return (
    <p className="max-w-xl min-h-16 font-serif text-2xl text-balance italic md:text-3xl" aria-live="polite">
      {shown}
      <span aria-hidden className="ml-0.5 inline-block w-px animate-pulse bg-primary">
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
      <Counter value={firms.length} label="Partner firms" />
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
  const [current, setCurrent] = useState(reduce ? value : 0)

  useEffect(() => {
    if (reduce) return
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
    <div className="flex flex-col gap-1 rounded-xl border bg-card/70 px-3 py-3 backdrop-blur-sm">
      <dd className="font-mono text-2xl tracking-tight whitespace-nowrap md:text-3xl">
        {current}
        {suffix}
      </dd>
      <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">{label}</dt>
    </div>
  )
}

function Portrait() {
  return (
    <div className="relative mx-auto w-full max-w-[420px] px-12 py-4">
      <RotatingLogos />
      <figure className="relative">
        <div className="relative">
          <div aria-hidden className="absolute -inset-6 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative overflow-hidden rounded-3xl border bg-card shadow-2xl">
            <Image
              src="/avatar.jpg"
              alt="Portrait of Nad from his X profile: illustrated, black hair, blue eyes, light shirt, sword hilt over the shoulder."
              width={400}
              height={400}
              priority
              className="aspect-square w-full object-cover"
              sizes="320px"
            />
          </div>
        </div>
        <figcaption className="mt-4 flex items-center justify-between gap-3 text-sm">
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
    </div>
  )
}

function RotatingLogos() {
  const reduce = useReducedMotion()
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    if (reduce) return
    const timeout = window.setInterval(() => {
      setOffset((value) => (value + 1) % firms.length)
    }, 2800)
    return () => window.clearInterval(timeout)
  }, [reduce])

  if (reduce) return null

  return floaterSpots.map((spot, index) => {
    const firm = firms[(offset + index * 3) % firms.length]
    if (!firm) return null
    return (
      <span
        key={spot.top ?? spot.bottom}
        aria-hidden
        className="float-y absolute z-10"
        style={{ ...spot, animationDelay: `${index * 0.45}s` }}
      >
        <FirmLogo firm={firm} className="size-11 shadow-lg" />
      </span>
    )
  })
}

function CandleField() {
  const heights = [28, 46, 34, 62, 40, 70, 48, 36, 58, 44]
  return (
    <svg
      aria-hidden
      viewBox="0 0 360 120"
      className="pointer-events-none absolute right-0 bottom-0 hidden w-[420px] opacity-40 md:block"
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
