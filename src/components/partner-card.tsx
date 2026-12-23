"use client"

import { ArrowUpRightIcon } from "lucide-react"
import Link from "next/link"
import { useSyncExternalStore } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { FirmOffer } from "@/components/firm-offer"
import { isLiveUrl, liveOffer, links, type Firm } from "@/content/site"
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
 * The one firm card used everywhere: who, the discount, the code, and two actions.
 * Rules, payouts and notes live on the firm's own page behind "Details".
 */
export function PartnerCard({
  firm,
  anchor = true,
  cashback,
}: {
  firm: Firm
  anchor?: boolean
  cashback?: string | null
}) {
  const live = isLiveUrl(firm.referralUrl)
  // A running offer is decided in the browser, so a built page stops showing it once it ends.
  const offer = useSyncExternalStore(noSubscribe, () => liveOffer(firm), () => null)
  const { figure, rest } = splitPerk(offer ? `${offer.percent}% off` : firm.perk)
  const code = firm.code ?? offer?.code ?? null
  const markets =
    firm.markets.map((market) => marketLabel[market]).join(" · ") ||
    (firm.xHandle ? `@${firm.xHandle}` : "Prop firm")

  return (
    <article
      id={anchor ? firm.id : undefined}
      className="surface surface-hover flex h-full min-w-0 scroll-mt-24 flex-col gap-4 rounded-2xl p-4 transition-[border-color,box-shadow] duration-200 sm:p-5"
    >
      <header className="flex items-start gap-3">
        <FirmLogo firm={firm} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <h3 className="truncate text-base font-semibold">{firm.name}</h3>
            {cashback ? (
              <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary tabular-nums">
                {cashback} cashback
              </span>
            ) : null}
          </div>
          <p className="truncate text-xs text-muted-foreground">{markets}</p>
        </div>
      </header>

      <p className="flex min-h-10 flex-wrap items-baseline gap-x-2 gap-y-1">
        {figure ? (
          <span className="text-3xl leading-none font-bold tabular-nums">{figure}</span>
        ) : null}
        <span
          className={
            figure
              ? "text-sm font-medium text-muted-foreground"
              : "text-xl leading-tight font-semibold"
          }
        >
          {rest}
        </span>
      </p>

      <FirmOffer firm={firm} />

      <div className="mt-auto flex flex-col gap-2">
        {code ? (
          <CopyCode code={code} className="w-full justify-between" />
        ) : (
          <p className="text-sm text-muted-foreground">No public code</p>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          {firm.cta === "dm" ? (
            <Button asChild size="lg" className="min-h-11 min-w-0">
              <a href={links.xDm} target="_blank" rel="noopener noreferrer">
                <span className="truncate">DM me for perks</span>
                <ArrowUpRightIcon data-icon="inline-end" />
              </a>
            </Button>
          ) : live ? (
            <Button asChild size="lg" className="min-h-11 min-w-0">
              <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
                <span className="truncate">Open with my link</span>
                <ArrowUpRightIcon data-icon="inline-end" />
              </a>
            </Button>
          ) : (
            <Button type="button" size="lg" variant="outline" disabled className="min-h-11">
              Link not confirmed
            </Button>
          )}
          <Button asChild size="lg" variant="ghost" className="min-h-11 px-3 sm:px-4">
            <Link href={`/firms/${firm.id}`} aria-label={`${firm.name} details`}>
              Details
            </Link>
          </Button>
        </div>
      </div>
    </article>
  )
}
