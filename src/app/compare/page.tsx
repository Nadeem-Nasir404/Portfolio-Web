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
      <PageHeader eyebrow="Compare" title="Prop firm comparison.">
        One-step evaluation plans compared by price, rules and payouts.
      </PageHeader>
      <CompareTable />
      <p className="mt-6 max-w-3xl text-sm text-muted-foreground text-pretty">
        Source: each firm&apos;s official site and documentation, last reviewed {checkedOn}. Terms change, so confirm with
        the firm before you buy. Outbound links are affiliate links.
      </p>
    </Container>
  )
}
