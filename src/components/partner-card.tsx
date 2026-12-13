"use client"

import { ArrowUpRightIcon } from "lucide-react"

import { Spotlight } from "@/components/fx/spotlight"
import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { isLiveUrl, links, type Firm } from "@/content/site"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const marketLabel = {
  "crypto-perps": "Crypto perps",
  futures: "Futures",
  cfd: "CFD",
} as const

export function PartnerCard({
  firm,
  anchor = true,
}: {
  firm: Firm
  anchor?: boolean
}) {
  const live = isLiveUrl(firm.referralUrl)
  const order = String(firm.priority).padStart(2, "0")

  return (
    <Spotlight>
    <Card id={anchor ? firm.id : undefined} className="h-full scroll-mt-28">
      <CardHeader>
        <CardAction>
          {firm.featured ? <Badge>Featured</Badge> : null}
        </CardAction>
        <div className="flex items-center gap-3">
          <FirmLogo firm={firm} />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-mono text-xs text-muted-foreground">{order}</p>
            <CardTitle>
              <h3 className="text-inherit">{firm.name}</h3>
            </CardTitle>
          </div>
        </div>
        <CardDescription>
          {firm.xUrl && firm.xHandle ? (
            <a
              href={firm.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:underline"
            >
              @{firm.xHandle}
            </a>
          ) : firm.officialUrl ? (
            "Official site"
          ) : (
            "Official site not confirmed"
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Badge>{firm.perk}</Badge>
          {firm.verify ? <Badge variant="outline">Verify</Badge> : null}
          {firm.markets.map((market) => (
            <Badge key={market} variant="secondary">
              {marketLabel[market]}
            </Badge>
          ))}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{firm.note}</p>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        {firm.code ? <CopyCode code={firm.code} /> : null}
        {firm.refCode ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs tracking-wide text-muted-foreground uppercase">
              Ref
            </span>
            <CopyCode code={firm.refCode} />
          </div>
        ) : null}
        {firm.code ? null : (
          <p className="text-xs text-muted-foreground">No public code on this firm.</p>
        )}
        {firm.cta === "dm" ? (
          <Button asChild>
            <a href={links.x} target="_blank" rel="noopener noreferrer">
              DM me for perks
              <ArrowUpRightIcon data-icon="inline-end" />
            </a>
          </Button>
        ) : live ? (
          <Button asChild variant="outline">
            <a href={firm.referralUrl} target="_blank" rel="noopener noreferrer">
              Visit official site
              <ArrowUpRightIcon data-icon="inline-end" />
            </a>
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled>
            Link not confirmed
          </Button>
        )}
      </CardFooter>
    </Card>
    </Spotlight>
  )
}
