import { InfoIcon } from "lucide-react"

import { Container } from "@/components/container"
import { DealsExplorer } from "@/components/deals-explorer"
import { PageHeader } from "@/components/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { site } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Partner deals",
  description:
    "Partner prop firms for NadXBT. Use code NADXBT. GOAT, Vanta, and Hypernova — referral links and discounts are still being confirmed.",
  path: "/deals",
})

export default function DealsPage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Deals" title="Partner firms. One code.">
        Use {site.referralCode} when a signup link is live. GOAT is the priority
        partner and stays first in the default sort.
      </PageHeader>
      <div className="flex flex-col gap-8">
        <Alert>
          <InfoIcon />
          <AlertTitle>Links and discounts are not confirmed yet</AlertTitle>
          <AlertDescription>
            Copy {site.referralCode} now. The signup button stays off until each
            firm&apos;s referral link is ready, and no discount percentage is
            shown until one is confirmed.
          </AlertDescription>
        </Alert>
        <DealsExplorer />
      </div>
    </Container>
  )
}
