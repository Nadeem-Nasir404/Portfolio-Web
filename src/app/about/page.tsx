import type { Metadata } from "next"

import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { approach, firms, markets, site, timeline } from "@/content/site"
import { createMetadata } from "@/lib/metadata"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const metadata: Metadata = createMetadata({
  title: "About",
  description:
    "Nadeem Nasir, known as NadXBT, trades from Multan with order flow, auction market theory, and VWAP. Founder of The Alpha Lab.",
  path: "/about",
})

const facts = [
  { label: "Name", value: site.legalName },
  { label: "Also", value: `${site.shortName} · ${site.name}${site.emoji}` },
  { label: "Based in", value: site.location },
  { label: "X", value: `@${site.handle}` },
  { label: "Trading", value: site.yearsTradingPhrase },
  { label: "Community", value: `${site.communityLabel} in ${site.brand}` },
]

export default function AboutPage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="About" title="The person behind the code.">
        {site.legalName}, from {site.location}. Trader, founder of {site.brand},
        and a prop firm affiliate since late September 2026.
      </PageHeader>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(240px,0.7fr)]">
        <div className="flex max-w-2xl flex-col gap-5 text-base leading-relaxed text-pretty md:text-lg">
          <p>
            I&apos;m {site.legalName}. Online I&apos;m {site.shortName}, or{" "}
            {site.name}
            {site.emoji}. I live in {site.location}.
          </p>
          <p>
            On X I&apos;m @{site.handle}, blue verified, with {site.followersLabel}{" "}
            followers. The bio is short on purpose: {site.bio}
          </p>
          <p>
            I&apos;ve been trading for {site.yearsTradingPhrase}, since around
            2023. The work is order flow, auction market theory, and VWAP /
            value area. The markets are crypto, NQ, and gold.
          </p>
          <p>
            I founded {site.brand}, a community of {site.communityLabel} traders.
            Joining is free on Discord. There isn&apos;t a paid course.
          </p>
          <p>
            Since late September 2026 I&apos;ve been a prop firm affiliate. The
            usual code is {site.referralCode}. In December 2026 that included
            partnerships with Vanta and GOAT, listed with the other firms on
            Deals. Hypernova sits in S tier on my public tier list, which is an
            opinion, not an ad. Public perks for all {firms.length} firms are on
            Deals.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>At a glance</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col gap-4">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col gap-0.5">
                  <dt className="text-xs tracking-wide text-muted-foreground uppercase">
                    {fact.label}
                  </dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>

      <section className="mt-20 flex flex-col gap-8">
        <h2 className="font-serif text-3xl tracking-tight md:text-5xl">
          The approach
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {approach.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border bg-card p-5"
            >
              <h3 className="font-serif text-2xl">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-3 md:flex-row">
          {markets.map((market) => (
            <li
              key={market.id}
              className="flex flex-1 flex-col gap-1 rounded-xl border px-4 py-3"
            >
              <p className="font-medium">{market.name}</p>
              <p className="text-sm text-muted-foreground">{market.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 flex flex-col gap-8">
        <h2 className="font-serif text-3xl tracking-tight md:text-5xl">
          Experience
        </h2>
        <ol className="flex max-w-2xl flex-col">
          {timeline.map((item, index) => (
            <li key={item.id} className="grid grid-cols-[1.25rem_1fr] gap-4">
              <div className="flex flex-col items-center" aria-hidden>
                <span className="mt-1.5 size-2.5 rounded-full bg-primary" />
                {index < timeline.length - 1 ? (
                  <span className="w-px flex-1 bg-border" />
                ) : null}
              </div>
              <div className="flex flex-col gap-1 pb-8">
                <p className="text-xs font-medium tracking-[0.16em] text-primary uppercase">
                  {item.when}
                </p>
                <h3 className="font-serif text-2xl">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </Container>
  )
}
