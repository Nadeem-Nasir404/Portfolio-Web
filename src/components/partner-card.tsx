"use client"

import { ArrowUpRightIcon, BadgeCheckIcon } from "lucide-react"
import { useSyncExternalStore } from "react"

import Link from "next/link"

import { Spotlight } from "@/components/fx/spotlight"
import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { FirmOffer } from "@/components/firm-offer"
import { OfferCountdown } from "@/components/offer-countdown"
import { checkedOn } from "@/content/firm-rules"
import { isLiveUrl, liveOffer, links, type Firm } from "@/content/site"
import { cheapestAfterCode, kycLabel, payoutLabel, splitLabel } from "@/lib/firm-facts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const marketLabel = {
  "crypto-perps": "Crypto perps",
  futures: "Futures",
  cfd: "CFD",
} as const

const noSubscribe = () => () => {}

/** Pulls a leading figure like "30%" out of a perk so it can be the headline. */
function splitPerk(perk: string) {
  const match = perk.match(/^(\d+(?:\.\d+)?%)\s*(.*)$/)
  if (!match) return { figure: null, rest: perk }
  return { figure: match[1], rest: match[2] }
}

/**
 * A deal laid out like a ticket: who, the perk as the headline, the note,
 * then a perforated stub with the code and the action.
 */
export function PartnerCard({
  firm,
  anchor = true,
}: {
  firm: Firm
  anchor?: boolean
}) {
  const live = isLiveUrl(firm.referralUrl)
  // A running offer is decided in the browser, so a built page stops showing it once it ends.
  const offer = useSyncExternalStore(noSubscribe, () => liveOffer(firm), () => null)
  const { figure, rest } = splitPerk(offer ? `${offer.percent}% off` : firm.perk)
  const code = firm.code ?? offer?.code ?? null
  const cheap = cheapestAfterCode(firm.id, offer)
  const facts = [
    cheap ? `From $${cheap.pay.toLocaleString("en-US")} after code` : null,
    splitLabel(firm.id),
    payoutLabel(firm.id),
    kycLabel(firm),
  ].filter(Boolean)

  return (
    <Spotlight className="rounded-2xl">
      <article
        id={anchor ? firm.id : undefined}
        className="group/card surface surface-hover flex h-full scroll-mt-28 flex-col rounded-2xl"
      >
        <header className="flex items-start gap-3 p-4 pb-3 sm:p-5 sm:pb-4">
          <FirmLogo
            firm={firm}
            className="ring-1 ring-foreground/10 transition-transform duration-300 motion-safe:group-hover/card:scale-110 motion-safe:group-hover/card:-rotate-6 shadow-[0_6px_16px_-8px_oklch(0_0_0/45%)]"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 className="truncate font-heading text-base font-semibold">
              {firm.name}
            </h3>
            <p className="truncate text-xs text-muted-foreground">
              {firm.xUrl && firm.xHandle ? (
                <a
                  href={firm.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 hover:text-foreground hover:underline"
                >
                  @{firm.xHandle}
                </a>
              ) : firm.officialUrl ? (
                <span className="inline-flex items-center gap-1">
                  <BadgeCheckIcon aria-hidden className="size-3.5 text-primary" />
                  Official site
                </span>
              ) : (
                "Official site not confirmed"
              )}
            </p>
          </div>
          {firm.featured ? <Badge>Featured</Badge> : null}
        </header>

        <div className="flex flex-1 flex-col gap-3 px-4 pb-4 sm:px-5 sm:pb-5">
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            {figure ? (
              <span className="inline-block origin-left font-heading text-3xl leading-none font-black">
                {figure}
              </span>
            ) : null}
            <span
              className={
                figure
                  ? "text-sm font-medium text-foreground"
                  : "font-heading text-xl leading-tight font-semibold"
              }
            >
              {rest}
            </span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {firm.markets.map((market) => (
              <Badge key={market} variant="secondary">
                {marketLabel[market]}
              </Badge>
            ))}
          </div>
          <FirmOffer firm={firm} />
          {facts.length ? (
            <ul className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
              {facts.map((fact) => (
                <li key={fact} className="rounded-md border px-2 py-1">{fact}</li>
              ))}
            </ul>
          ) : null}
          <p className="text-xs text-muted-foreground">Checked on {checkedOn}</p>
          {offer ? (
            <p className="flex flex-wrap items-center gap-2 text-xs">
              Ends {offer.until}
              <OfferCountdown until={offer.until} />
            </p>
          ) : null}
          <p className="text-sm leading-relaxed text-muted-foreground">{firm.note}</p>
        </div>

        {/* Perforation, like a ticket stub. */}
        <div aria-hidden className="relative h-0">
          <span className="absolute inset-x-4 top-0 border-t border-dashed border-foreground/15" />
        </div>

        <footer className="flex flex-col gap-3 p-4 pt-3 sm:p-5 sm:pt-4">
          {code ? (
            <CopyCode code={code} className="w-full justify-between" />
          ) : (
            <p className="surface-inset rounded-xl px-3 py-2.5 text-xs text-muted-foreground">
              No public code on this firm.
            </p>
          )}
          {firm.refCode ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Ref
              </span>
              <CopyCode code={firm.refCode} />
            </div>
          ) : null}
          <Link href={`/firms/${firm.id}`} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            Details
          </Link>
          {firm.cta === "dm" ? (
            <Button asChild size="lg" variant="outline" className="min-h-10">
              <a href={links.xDm} target="_blank" rel="noopener noreferrer">
                DM me for perks
                <ArrowUpRightIcon data-icon="inline-end" />
              </a>
            </Button>
          ) : live ? (
            <Button asChild size="lg" variant="outline" className="group/cta min-h-10">
              <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
                Open with my link
                <ArrowUpRightIcon
                  data-icon="inline-end"
                  className="transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                />
              </a>
            </Button>
          ) : (
            <Button type="button" size="lg" variant="outline" disabled className="min-h-10">
              Link not confirmed
            </Button>
          )}
        </footer>
      </article>
    </Spotlight>
  )
}
