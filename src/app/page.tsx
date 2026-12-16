import Link from "next/link"

import { Container } from "@/components/container"
import { DiscordIcon, discordButton } from "@/components/discord-icon"
import { cn } from "@/lib/utils"
import { Spotlight } from "@/components/fx/spotlight"
import { Ticker } from "@/components/fx/ticker"
import { Hero } from "@/components/hero"
import { SectionHeading } from "@/components/page-header"
import { PartnerCard } from "@/components/partner-card"
import { SavingsCalculator } from "@/components/savings-calculator"
import { Reveal } from "@/components/reveal"
import { buttonVariants } from "@/components/ui/button"
import { firms, links, site, sortByDiscount, tiers } from "@/content/site"
import { createMetadata } from "@/lib/metadata"
import { todayUTC } from "@/lib/today"

export const metadata = {
  ...createMetadata({
    title: "NadXBT — Onchain perps and prop firms",
    description:
      "NadXBT lists public perks for 11 prop firms. Code NADXBT. Founder of The Alpha Lab, 1000+ traders.",
    path: "/",
  }),
  title: {
    absolute: "NadXBT — Onchain perps and prop firms",
  },
}

export default async function HomePage() {
  const sTier = tiers.find((tier) => tier.id === "S")
  const hypernova = sTier?.firms[0]

  const ordered = sortByDiscount(firms, await todayUTC()).slice(0, 6)

  return (
    <>
      <Hero />
      <Ticker />
      <section className="pt-10 md:pt-16">
        <Container className="flex flex-col gap-8">
          <SectionHeading eyebrow="Calculator" title="See what the code saves.">
            Pick a firm and an account size. Prices are each firm&apos;s published ones.
          </SectionHeading>
          <SavingsCalculator />
        </Container>
      </section>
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
                title: "Pick a firm",
                body: "Start with the biggest public discounts.",
                href: "#featured",
                cta: "See the firms",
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
                  <div className="surface surface-hover flex h-full flex-col gap-2 rounded-2xl p-6">
                <p className="chip-index w-fit">{step.n}</p>
                <h2 className="font-serif text-2xl">{step.title}</h2>
                <p className="text-sm text-muted-foreground">{step.body}</p>
                {step.external ? (
                  <a
                    href={step.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-8 w-fit items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {step.cta} →
                  </a>
                ) : (
                  <Link
                    href={step.href}
                    className="mt-1 inline-flex min-h-8 w-fit items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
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
          <SectionHeading eyebrow="Firms" title="Six firms to start with.">
            Public perks only. {site.referralCode} where a firm publishes that
            code. Largest published discount first.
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
            className={buttonVariants({ variant: "outline", size: "lg", className: "min-h-11 self-center px-6" })}
          >
            See all {firms.length} firms
          </Link>
        </Container>
      </section>

      <section className="pb-16 md:pb-24">
        <Container>
          <Reveal>
            <div className="relative flex flex-col gap-6 overflow-hidden surface rounded-3xl px-6 py-10 md:px-12 md:py-14">
              <div aria-hidden className="zone-glow pointer-events-none absolute inset-0" />
              <p className="text-xs font-medium text-primary">
                Free to join
              </p>
              <h2 className="relative max-w-xl font-serif text-4xl tracking-tight text-balance md:text-5xl">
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
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "min-h-12 gap-2 px-6 text-base",
                    discordButton,
                  )}
                >
                  <DiscordIcon className="size-5" />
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

      {sTier && hypernova ? (
        <section className="pb-16 md:pb-24">
          <Container className="flex flex-col gap-8">
            <SectionHeading eyebrow="Tier list" title="S tier, on the record.">
              {site.tierCriteriaLine}
            </SectionHeading>
            <Link
              href="/tier-list"
              className="flex flex-col gap-3 surface surface-hover rounded-2xl p-6 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex flex-col gap-1">
                <p className="font-mono text-sm text-chart-1">S · {sTier.title}</p>
                <p className="font-serif text-2xl">
                  {hypernova.name}
                  {hypernova.partner ? <span className="ml-2 text-sm text-muted-foreground">Partner</span> : null}
                </p>
                <p className="max-w-xl text-sm text-muted-foreground">
                  {hypernova.note}
                </p>
              </div>
              <span className="text-sm text-primary">Open the full list</span>
            </Link>
          </Container>
        </section>
      ) : null}

    </>
  )
}
