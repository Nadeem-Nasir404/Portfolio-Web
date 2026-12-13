import { InfoIcon } from "lucide-react"

import { Container } from "@/components/container"
import { DealsExplorer } from "@/components/deals-explorer"
import { PageHeader } from "@/components/page-header"
import { PartnerCard } from "@/components/partner-card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { firms, site } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Prop firm deals",
  description:
    "Public prop-firm perks from NadXBT. GOAT Funded Perps and the rest of the 15 firms, with codes and official sites.",
  path: "/deals",
})

export default function DealsPage() {
  const featured = firms.filter((firm) => firm.featured)

  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Deals" title="Prop firms, in priority order.">
        GOAT Funded Perps is first. Public buyer perks only. Personal referral
        links are not in yet, so a visit opens the official site.
      </PageHeader>
      <div className="flex flex-col gap-10">
        <Alert>
          <InfoIcon />
          <AlertTitle>Official sites for now</AlertTitle>
          <AlertDescription>
            Copy {site.referralCode} where a card shows it. Blue Guardian uses
            ALPHALAB. Buttons open each firm&apos;s official website until
            Nad&apos;s own referral URL is added.
          </AlertDescription>
        </Alert>
        <section aria-labelledby="featured-firms" className="flex flex-col gap-4">
          <h2 id="featured-firms" className="font-serif text-3xl tracking-tight">
            Featured
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {featured.map((firm) => (
              <li key={firm.id}>
                <PartnerCard firm={firm} anchor={false} />
              </li>
            ))}
          </ul>
        </section>
        <DealsExplorer />
      </div>
    </Container>
  )
}
