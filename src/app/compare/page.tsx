import { CompareTable } from "@/components/compare-table"
import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { checkedOn } from "@/content/firm-rules"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Compare prop firms",
  description: "Price, payouts, rules and limits of 1-step prop firm plans side by side, with sources.",
  path: "/compare",
})

export default function ComparePage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Compare" title="Firms side by side.">
        Every 1-step plan in one place. Pick a size, see who is cheapest, then compare the ones you like.
      </PageHeader>
      <CompareTable />
      <p className="mt-6 max-w-3xl text-sm text-muted-foreground text-pretty">
        Checked on each firm&apos;s own site and docs on {checkedOn}. A few items come from an earlier read this
        month. Rules and prices change, so check the firm&apos;s page before you buy. Links marked &quot;my link&quot; can
        earn me a commission.
      </p>
    </Container>
  )
}
