"use client"

import { ArrowUpRightIcon } from "lucide-react"

import { CopyCode } from "@/components/copy-code"
import { isLiveUrl, site, type Partner } from "@/content/site"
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

export function PartnerCard({ partner }: { partner: Partner }) {
  const live = isLiveUrl(partner.href)
  const order = String(partner.priority).padStart(2, "0")

  return (
    <Card className="h-full">
      <CardHeader>
        <CardAction>
          {partner.featured ? <Badge>Priority</Badge> : <Badge variant="outline">Partner</Badge>}
        </CardAction>
        <p className="font-mono text-xs text-muted-foreground">{order}</p>
        <CardTitle>
          <h3 className="text-inherit">{partner.name}</h3>
        </CardTitle>
        <CardDescription>
          {partner.xUrl && partner.xHandle ? (
            <a
              href={partner.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:underline"
            >
              @{partner.xHandle}
            </a>
          ) : (
            "X handle not added yet"
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {partner.note}
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">
            {partner.discountKnown
              ? partner.discountLabel
              : `Discount ${partner.discountLabel}`}
          </Badge>
          {live ? null : <Badge variant="outline">Link coming soon</Badge>}
        </div>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <CopyCode code={site.referralCode} />
        {live ? (
          <Button asChild>
            <a href={partner.href} target="_blank" rel="noopener noreferrer">
              Open signup
              <ArrowUpRightIcon data-icon="inline-end" />
            </a>
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled>
            Referral link coming soon
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
