import Image from "next/image"
import Link from "next/link"

import { Container } from "@/components/container"
import { Spotlight } from "@/components/fx/spotlight"
import { Ticker } from "@/components/fx/ticker"
import { Hero } from "@/components/hero"
import { SectionHeading } from "@/components/page-header"
import { PartnerCard } from "@/components/partner-card"
import { Reveal } from "@/components/reveal"
import { buttonVariants } from "@/components/ui/button"
import { approach, firms, links, markets, site, tiers } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = {
  ...createMetadata({
    title: "NadXBT — Onchain perps and prop firms",
    description:
      "NadXBT lists public perks for 11 prop firms. Code NADXBT. Founder of The Alpha Lab, 700+ traders.",
    path: "/",
  }),
  title: {
    absolute: "NadXBT — Onchain perps and prop firms",
  },
}

export default function HomePage() {
  const sTier = tiers.find((tier) => tier.id === "S")
  const hypernova = sTier?.firms.find((firm) => !firm.placeholder)

  const featured = firms.filter((firm) => firm.featured)

  return (
    <>
      <Hero />
      <Ticker />
      <section>
        <Container className="py-8 md:py-10">
          <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
            {[
              {
                n: "01",
                title: "Join the Discord",
                body: "Free. Onchain perps, NQ, and gold, no paid course.",
                href: links.discord,
                cta: "Join the Discord",
                external: true,
              },
              {
                n: "02",
                title: "Start with the top picks",
                body: "Two featured firms, with the perk and the code up front.",
                href: "#featured",
                cta: "See the picks",
                external: false,
              },
              {
                n: "03",
                title: `Use code ${site.referralCode}`,
                body: "Where a firm publishes a code. The rest is on Deals.",
                href: "/deals",
                cta: "Open Deals",
                external: false,
              },
            ].map((step) => (
              <li key={step.n}>
                <Spotlight>
                  <div className="flex h-full flex-col gap-2 rounded-xl border bg-card p-5 backdrop-blur-md">
                <p className="font-mono text-xs text-primary">{step.n}</p>
                <h2 className="font-serif text-2xl">{step.title}</h2>
                <p className="text-sm text-muted-foreground">{step.body}</p>
                {step.external ? (
                  <a
                    href={step.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {step.cta} →
                  </a>
                ) : (
                  <Link
                    href={step.href}
                    className="mt-1 w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {step.cta} →
                  </Link>
                )}
                  </div>
                </Spotlight>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section id="featured" className="scroll-mt-24 py-16 md:py-24">
        <Container className="flex flex-col gap-8">
          <SectionHeading eyebrow="Featured" title="GOAT first. Vanta beside it.">
            Public perks only. {site.referralCode} where a firm publishes that
            code. The full list of {firms.length} is on Deals.
          </SectionHeading>
          <ul className="grid gap-4 md:grid-cols-2">
            {featured.map((firm) => (
              <li key={firm.id} className="min-w-0">
                <PartnerCard firm={firm} anchor={false} />
              </li>
            ))}
          </ul>
          <Link
            href="/deals"
            className={buttonVariants({ variant: "outline", className: "w-fit" })}
          >
            All {firms.length} firms
          </Link>
        </Container>
      </section>

      <section className="pb-16 md:pb-24">
        <Container>
          <Reveal>
            <div className="relative flex flex-col gap-6 overflow-hidden rounded-3xl border border-primary/25 bg-card px-6 py-10 backdrop-blur-md md:px-12 md:py-14">
              <div aria-hidden className="aurora pointer-events-none absolute -top-24 -right-24 size-80 opacity-40" />
              <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
                Free to join
              </p>
              <h2 className="text-gradient relative max-w-xl font-serif text-4xl tracking-tight text-balance md:text-5xl">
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
                <Reveal delay={index * 0.08} className="h-full">
                  <Spotlight>
                  <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5 backdrop-blur-md">
                    <p className="font-mono text-xs text-primary">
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
          <ul className="grid gap-4 md:grid-cols-3">
            {markets.map((market) => (
              <li key={market.id}>
                <Spotlight>
                  <div className="flex h-full flex-col gap-2 rounded-xl border bg-card px-5 py-4 backdrop-blur-md">
                    <p className="font-serif text-3xl">{market.name}</p>
                    <p className="text-sm text-muted-foreground">{market.detail}</p>
                  </div>
                </Spotlight>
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
              className="flex flex-col gap-3 rounded-xl border border-l-4 border-l-chart-1 bg-card p-5 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_0_32px_-10px_var(--primary)] md:flex-row md:items-center md:justify-between"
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
