import Link from "next/link"

import { Container } from "@/components/container"
import { DiscordIcon, discordButton } from "@/components/discord-icon"
import { cn } from "@/lib/utils"
import { Ticker } from "@/components/fx/ticker"
import { Hero } from "@/components/hero"
import { SectionHeading } from "@/components/page-header"
import { DealSignup } from "@/components/deal-signup"
import { FirmShuffle } from "@/components/firm-shuffle"
import { SavingsCalculator } from "@/components/savings-calculator"
import { buttonVariants } from "@/components/ui/button"
import { firms, links, site } from "@/content/site"
import { publicFirmRates } from "@/lib/cashback/public-rates"
import { createMetadata } from "@/lib/metadata"

export const metadata = {
  ...createMetadata({
    title: "NadXBT — Onchain perps and prop firms",
    description:
      "NadXBT lists public perks for 12 prop firms. Code NADXBT. Founder of The Alpha Lab, 1000+ traders.",
    path: "/",
  }),
  title: {
    absolute: "NadXBT — Onchain perps and prop firms",
  },
}

export default async function HomePage() {
  const rates = await publicFirmRates()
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
                body: "All 12 firms, in a new order each visit.",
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
              <li key={step.n} className="surface flex h-full flex-col gap-2 rounded-2xl p-5">
                <p className="chip-index w-fit">{step.n}</p>
                <h2 className="text-xl font-semibold">{step.title}</h2>
                <p className="text-sm text-muted-foreground">{step.body}</p>
                {step.external ? (
                  <a
                    href={step.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-11 w-fit items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {step.cta}
                  </a>
                ) : (
                  <Link
                    href={step.href}
                    className="mt-1 inline-flex min-h-11 w-fit items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {step.cta}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section id="featured" className="scroll-mt-24 py-12 md:py-20">
        <Container className="flex flex-col gap-8">
          <SectionHeading eyebrow="Firms" title={`All ${firms.length} firms.`}>
            Public perks only. {site.referralCode} where a firm publishes that
            code. The order changes each visit.
          </SectionHeading>
          <FirmShuffle rates={rates} />
          <DealSignup />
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
          <div className="surface flex flex-col gap-5 rounded-2xl px-5 py-8 md:px-10 md:py-12">
            <p className="text-xs font-medium text-primary">
              Free to join
            </p>
            <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance md:text-4xl">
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
                href="/about"
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                  className: "min-h-11 px-4",
                })}
              >
                About Nad
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
