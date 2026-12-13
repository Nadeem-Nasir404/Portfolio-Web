import { BadgeCheckIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { Container } from "@/components/container"
import { CopyCode } from "@/components/copy-code"
import { PartnerCard } from "@/components/partner-card"
import { SectionHeading } from "@/components/page-header"
import { HeroChart } from "@/components/hero-chart"
import { Marquee } from "@/components/marquee"
import {
  CountUp,
  FadeUp,
  Magnetic,
  ScrollLine,
  ScrollZoom,
  SplitWords,
  Spotlight,
  Tilt,
} from "@/components/motion"
import { FloatIn, Reveal } from "@/components/reveal"
import { buttonVariants } from "@/components/ui/button"
import {
  approach,
  links,
  markets,
  partners,
  site,
  stats,
  tiers,
} from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = {
  ...createMetadata({
    title: "NadXBT — Onchain perps and prop firms",
    description:
      "Nad (Nadeem Nasir) trades onchain perps, NQ, and gold. Founder of The Alpha Lab, a free community of 700+ traders. Prop firm code NADXBT.",
    path: "/",
  }),
  title: {
    absolute: "NadXBT — Onchain perps and prop firms",
  },
}

const ticker = [
  ...markets.map((market) => market.name),
  ...approach.map((item) => item.title),
  `Code ${site.referralCode}`,
  ...partners.map((partner) => partner.name),
  site.brand,
] as const

export default function HomePage() {
  const sTier = tiers.find((tier) => tier.id === "S")
  const hypernova = sTier?.firms.find((firm) => !firm.placeholder)

  return (
    <>
      <section className="relative -mt-16 overflow-hidden pt-16">
        <div
          aria-hidden
          className="aurora pointer-events-none absolute -inset-[10%] opacity-70"
        />
        <div
          aria-hidden
          className="lab-grid pointer-events-none absolute inset-0 opacity-50 mask-[radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
        />
        <HeroChart />
        <Container className="relative grid items-center gap-12 py-14 md:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] md:py-20">
          <div className="flex flex-col gap-6">
            <FadeUp>
              <p className="inline-flex w-fit items-center gap-2.5 rounded-full border bg-card/60 px-3 py-1 text-xs font-medium tracking-[0.22em] text-primary uppercase backdrop-blur">
                <span aria-hidden className="pulse-dot size-1.5 rounded-full bg-chart-2" />
                {site.brand} · {site.location}
              </p>
            </FadeUp>
            <h1 className="font-serif text-[clamp(3.4rem,8vw,6.25rem)] leading-[0.9] tracking-tight">
              <SplitWords
                text="Hey, I'm"
                className="text-muted-foreground italic"
                delay={0.1}
              />
              <span className="sr-only"> </span>
              <SplitWords
                text={`${site.shortName}.`}
                wordClassName="text-shimmer"
                delay={0.3}
              />
            </h1>
            <FadeUp delay={0.55}>
              <p className="max-w-xl font-serif text-2xl text-balance italic md:text-3xl">
                {site.tagline}
              </p>
            </FadeUp>
            <FadeUp delay={0.7}>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty md:text-lg">
              I&apos;m {site.legalName}. I&apos;ve been trading for{" "}
              {site.yearsTradingPhrase}, using order flow, auction market theory,
              and VWAP / value area. The markets are crypto, NQ, and gold. I
              founded {site.brand}, a free community of {site.communityLabel}{" "}
              traders.
            </p>
            </FadeUp>
            <FadeUp delay={0.85} className="flex flex-wrap gap-3">
              <Magnetic>
                <Link
                  href="/deals"
                  className={buttonVariants({
                    size: "lg",
                    className:
                      "group min-h-11 px-4 shadow-[0_0_40px_-8px_var(--primary)] transition-shadow hover:shadow-[0_0_60px_-6px_var(--primary)]",
                  })}
                >
                  See partner deals
                  <span
                    aria-hidden
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </Magnetic>
              <Magnetic>
                <Link
                  href="/lab"
                  className={buttonVariants({
                    size: "lg",
                    variant: "outline",
                    className: "min-h-11 bg-background/40 px-4 backdrop-blur",
                  })}
                >
                  Join the Lab
                </Link>
              </Magnetic>
            </FadeUp>
            <FadeUp delay={1}>
              <CopyCode />
            </FadeUp>
          </div>

          <FloatIn>
            <figure className="mx-auto w-full max-w-[320px]">
              <Tilt className="relative" max={12}>
                <div
                  aria-hidden
                  className="absolute -inset-6 rounded-full bg-primary/25 blur-3xl"
                />
                <div className="glow-border relative rounded-3xl p-px shadow-2xl">
                <div className="relative overflow-hidden rounded-3xl bg-card">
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
              </Tilt>
              <figcaption className="mt-4 flex items-center justify-between gap-3 text-sm">
                <a
                  href={links.x}
                  rel="me noopener noreferrer"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
                >
                  <BadgeCheckIcon
                    aria-hidden
                    className="size-4 text-primary"
                  />
                  <span>@{site.handle}</span>
                  <span className="sr-only">, blue verified on X</span>
                </a>
                <span className="text-muted-foreground">
                  {site.followersLabel} on X
                </span>
              </figcaption>
            </figure>
          </FloatIn>
        </Container>
      </section>

      <div className="border-t bg-background/40 py-4 backdrop-blur">
        <Marquee items={ticker} />
      </div>

      <section aria-label="Snapshot" className="border-y">
        <Container>
          <dl className="grid grid-cols-2 gap-px bg-border md:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.id}
                className="group relative flex flex-col gap-1 overflow-hidden bg-background px-4 py-6 transition-colors hover:bg-card"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100"
                />
                <dd className="font-mono text-3xl tracking-tight whitespace-nowrap">
                  <CountUp value={stat.value} />
                </dd>
                <dt className="text-xs tracking-wide text-muted-foreground uppercase">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container className="flex flex-col gap-8">
          <SectionHeading eyebrow="Partners" title="Deals, with the code ready.">
            GOAT is first. The code is {site.referralCode}. Discount percentages
            and referral links are not confirmed yet, so each card says so.
          </SectionHeading>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {partners.map((partner, index) => (
              <li key={partner.id} className="min-w-0">
                <Reveal delay={index * 0.1} className="h-full">
                  <Spotlight>
                    <PartnerCard partner={partner} />
                  </Spotlight>
                </Reveal>
              </li>
            ))}
          </ul>
          <Link
            href="/deals"
            className={buttonVariants({ variant: "outline", className: "w-fit" })}
          >
            Filter the firms
          </Link>
        </Container>
      </section>

      <section className="pb-16 md:pb-24">
        <Container>
          <Reveal>
            <div className="glow-border rounded-3xl p-px">
            <div className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-card px-6 py-10 md:px-12 md:py-14">
              <div
                aria-hidden
                className="aurora pointer-events-none absolute -top-1/2 -right-1/4 size-[120%] opacity-40"
              />
              <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
                Free to join
              </p>
              <h2 className="max-w-xl font-serif text-4xl tracking-tight text-balance md:text-5xl">
                {site.brand} is {site.communityLabel} traders on Discord.
              </h2>
              <p className="max-w-2xl text-muted-foreground text-pretty">
                No paid course. The invite is open, and the conversation sits
                around onchain perps, NQ, and gold.
              </p>
              <div className="flex flex-wrap gap-3">
                <Magnetic>
                  <a
                    href={links.discord}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      size: "lg",
                      className: "min-h-11 px-4",
                    })}
                  >
                    Join the Discord
                  </a>
                </Magnetic>
                <Link
                  href="/lab"
                  className={buttonVariants({
                    size: "lg",
                    variant: "outline",
                    className: "min-h-11 px-4",
                  })}
                >
                  What members get
                </Link>
              </div>
            </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="border-t py-16 md:py-24">
        <Container className="flex flex-col gap-8">
          <SectionHeading eyebrow="Process" title="How the trading is read.">
            Order flow, auction market theory, and VWAP / value area. The same
            three references for {site.yearsTradingPhrase}.
          </SectionHeading>
          <div className="relative">
          <ScrollLine className="top-0 bottom-0 left-4 md:hidden" />
          <ul className="grid gap-4 pl-10 md:grid-cols-3 md:pl-0">
            {approach.map((item, index) => (
              <li key={item.id}>
                <Reveal delay={index * 0.12} className="h-full">
                  <Spotlight>
                  <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5">
                    <p className="font-mono text-5xl leading-none text-transparent [-webkit-text-stroke:1px_var(--primary)]">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="font-serif text-2xl">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </article>
                  </Spotlight>
                </Reveal>
              </li>
            ))}
          </ul>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {markets.map((market, index) => (
              <li key={market.id}>
                <Reveal delay={index * 0.1} className="h-full">
                  <div className="group flex h-full flex-col gap-2 rounded-xl border px-5 py-4 transition-colors duration-300 hover:border-primary/50 hover:bg-card/60">
                    <p className="font-serif text-3xl transition-transform duration-500 group-hover:translate-x-1.5">
                      {market.name}
                    </p>
                    <p className="text-sm text-muted-foreground">{market.detail}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {sTier && hypernova ? (
        <section className="pb-16 md:pb-24">
          <Container className="flex flex-col gap-8">
            <SectionHeading eyebrow="Tier list" title="S tier, on the record.">
              {site.tierCriteriaLine} {site.tierDisclaimer}
            </SectionHeading>
            <Link
              href="/tier-list"
              className="group flex flex-col gap-3 rounded-xl border border-l-4 border-l-chart-1 bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-muted/40 hover:shadow-[0_20px_60px_-25px_var(--chart-1)] md:flex-row md:items-center md:justify-between"
            >
              <div className="flex flex-col gap-1">
                <p className="font-mono text-sm text-chart-1">S · {sTier.title}</p>
                <p className="font-serif text-2xl">{hypernova.name}</p>
                <p className="max-w-xl text-sm text-muted-foreground">
                  {hypernova.note}
                </p>
              </div>
              <span className="text-sm text-primary">
                Open the full list{" "}
                <span
                  aria-hidden
                  className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </Link>
          </Container>
        </section>
      ) : null}

      <section className="border-t py-16 md:py-24">
        <Container className="flex flex-col gap-8">
          <SectionHeading eyebrow="On X" title="The header, and the follow.">
            @{site.handle} is blue verified. The bio is one line: {site.bio}
          </SectionHeading>
          <figure className="overflow-hidden rounded-2xl border bg-card">
            <ScrollZoom>
            <Image
              src="/banner.jpg"
              alt="NadXBT X header. Large type reads Trade, Web3, Props, with the code NADXBT, The Alpha Lab, and an onchain focus."
              width={1500}
              height={500}
              className="h-auto w-full"
              sizes="(min-width: 1152px) 1152px, 100vw"
            />
            </ScrollZoom>
            <figcaption className="px-4 py-3 text-sm text-muted-foreground">
              Header from @{site.handle} on X.
            </figcaption>
          </figure>
          <a
            href={links.x}
            target="_blank"
            rel="me noopener noreferrer"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "min-h-11 w-fit px-4",
            })}
          >
            Follow @{site.handle}
          </a>
        </Container>
      </section>
    </>
  )
}
