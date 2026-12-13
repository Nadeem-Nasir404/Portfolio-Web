import { InfoIcon } from "lucide-react"

import { Container } from "@/components/container"
import { DealsExplorer } from "@/components/deals-explorer"
import { PageHeader } from "@/components/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { site } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Prop firm deals",
  description:
    "Public prop-firm perks from NadXBT. All 11 firms, with codes and official sites. Largest published discount first.",
  path: "/deals",
})

export default function DealsPage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Deals" title="All 11 firms, biggest discount first.">
        Public buyer perks only. The list starts with the largest published
        discount. Personal referral links are not in yet, so a visit opens the
        official site.
      </PageHeader>
      <div className="flex flex-col gap-8">
        <Alert>
          <InfoIcon />
          <AlertTitle>Official sites for now</AlertTitle>
          <AlertDescription>
            Copy {site.referralCode} where a card shows it. Buttons open each
            firm&apos;s official website until Nad&apos;s own referral URL is added.
          </AlertDescription>
        </Alert>
        <DealsExplorer />
      </div>
    </Container>
  )
}
