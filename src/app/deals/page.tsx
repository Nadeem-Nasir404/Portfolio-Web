import { Container } from "@/components/container"
import { DealsExplorer } from "@/components/deals-explorer"
import { PageHeader } from "@/components/page-header"
import { firms, site } from "@/content/site"
import { createMetadata } from "@/lib/metadata"
import { todayUTC } from "@/lib/today"

export const metadata = createMetadata({
  title: "Prop firm deals",
  description:
    `Public prop-firm perks from NadXBT. All ${firms.length} firms, with codes and official sites. Largest published discount first.`,
  path: "/deals",
})

export default async function DealsPage() {
  const today = await todayUTC()
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Deals" title={`All ${firms.length} firms, biggest discount first.`}>
        Copy {site.referralCode} where a card shows it and use it at checkout. No
        code on a card? DM me.
      </PageHeader>
      <div className="flex flex-col gap-8">
        <DealsExplorer today={today} />
      </div>
    </Container>
  )
}
