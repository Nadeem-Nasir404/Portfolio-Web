import { BadgeCheckIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { Container } from "@/components/container"
import { CopyCode } from "@/components/copy-code"
import { PartnerCard } from "@/components/partner-card"
import { SectionHeading } from "@/components/page-header"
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

export default function HomePage() {
  const sTier = tiers.find((tier) => tier.id === "S")
  const hypernova = sTier?.firms.find((firm) => !firm.placeholder)

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="lab-grid pointer-events-none absolute inset-0 opacity-50 mask-[radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
        />
        <Container className="relative grid items-center gap-12 py-14 md:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] md:py-20">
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
            <p className="max-w-xl font-serif text-2xl text-balance italic md:text-3xl">
              {site.tagline}
            </p>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty md:text-lg">
              I&apos;m {site.legalName}. I&apos;ve been trading for{" "}
              {site.yearsTradingPhrase}, using order flow, auction market theory,
              and VWAP / value area. The markets are crypto, NQ, and gold. I
              founded {site.brand}, a free community of {site.communityLabel}{" "}
              traders.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/deals"
                className={buttonVariants({
                  size: "lg",
                  className: "min-h-11 px-4",
                })}
              >
                See partner deals
              </Link>
              <Link
                href="/lab"
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                  className: "min-h-11 px-4",
                })}
              >
                Join the Lab
              </Link>
            </div>
            <CopyCode />
          </div>

          <FloatIn>
            <figure className="mx-auto w-full max-w-[320px]">
              <div className="relative">
                <div
                  aria-hidden
                  className="absolute -inset-6 rounded-full bg-primary/20 blur-3xl"
                />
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

      <section aria-label="Snapshot" className="border-y">
        <Container>
          <dl className="grid grid-cols-2 gap-px bg-border md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.id} className="flex flex-col gap-1 bg-background px-4 py-6">
                <dd className="font-mono text-3xl tracking-tight whitespace-nowrap">{stat.value}</dd>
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
            {partners.map((partner) => (
              <li key={partner.id} className="min-w-0">
                <PartnerCard partner={partner} />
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
            <div className="flex flex-col gap-6 rounded-3xl border bg-card px-6 py-10 md:px-12 md:py-14">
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
          </Reveal>
        </Container>
      </section>

      <section className="border-t py-16 md:py-24">
        <Container className="flex flex-col gap-8">
          <SectionHeading eyebrow="Process" title="How the trading is read.">
            Order flow, auction market theory, and VWAP / value area. The same
            three references for {site.yearsTradingPhrase}.
          </SectionHeading>
          <ul className="grid gap-4 md:grid-cols-3">
            {approach.map((item, index) => (
              <li key={item.id}>
                <Reveal delay={index * 0.05} className="h-full">
                  <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5">
                    <p className="font-mono text-xs text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="font-serif text-2xl">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
          <ul className="grid gap-4 md:grid-cols-3">
            {markets.map((market) => (
              <li
                key={market.id}
                className="flex flex-col gap-2 rounded-xl border px-5 py-4"
              >
                <p className="font-serif text-3xl">{market.name}</p>
                <p className="text-sm text-muted-foreground">{market.detail}</p>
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
              className="flex flex-col gap-3 rounded-xl border border-l-4 border-l-chart-1 bg-card p-5 transition-colors hover:bg-muted/40 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex flex-col gap-1">
                <p className="font-mono text-sm text-chart-1">S · {sTier.title}</p>
                <p className="font-serif text-2xl">{hypernova.name}</p>
                <p className="max-w-xl text-sm text-muted-foreground">
                  {hypernova.note}
                </p>
              </div>
              <span className="text-sm text-primary">Open the full list</span>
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
            <Image
              src="/banner.jpg"
              alt="NadXBT X header. Large type reads Trade, Web3, Props, with the code NADXBT, The Alpha Lab, and an onchain focus."
              width={1500}
              height={500}
              className="h-auto w-full"
              sizes="(min-width: 1152px) 1152px, 100vw"
            />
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
