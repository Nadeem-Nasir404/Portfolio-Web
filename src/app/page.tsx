import Image from "next/image"
import Link from "next/link"

import { Container } from "@/components/container"
import { Hero } from "@/components/hero"
import { LogoMarquee } from "@/components/logo-marquee"
import { SectionHeading } from "@/components/page-header"
import { PartnerCard } from "@/components/partner-card"
import { Reveal } from "@/components/reveal"
import { buttonVariants } from "@/components/ui/button"
import { approach, firms, links, markets, site, sortByDiscount, tiers } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = {
  ...createMetadata({
    title: "NadXBT — Onchain perps and prop firms",
    description:
      "NadXBT lists public perks for 15 prop firms. Code NADXBT. Founder of The Alpha Lab, 700+ traders.",
    path: "/",
  }),
  title: {
    absolute: "NadXBT — Onchain perps and prop firms",
  },
}

export default function HomePage() {
  const sTier = tiers.find((tier) => tier.id === "S")
  const hypernova = sTier?.firms.find((firm) => !firm.placeholder)

  const ordered = sortByDiscount(firms)

  return (
    <>
      <Hero />
      <LogoMarquee />

      <section className="py-16 md:py-24">
        <Container className="flex flex-col gap-8">
          <SectionHeading eyebrow="Firms" title="Every partner, same card.">
            Public perks only. {site.referralCode} where a firm publishes that
            code. Largest published discount first. Filters live on Deals.
          </SectionHeading>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ordered.map((firm) => (
              <li key={firm.id} className="min-w-0">
                <PartnerCard firm={firm} anchor={false} />
              </li>
            ))}
          </ul>
          <Link
            href="/deals"
            className={buttonVariants({ variant: "outline", className: "w-fit" })}
          >
            View all deals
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
