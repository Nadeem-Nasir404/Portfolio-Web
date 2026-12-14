import { CompareTable } from "@/components/compare-table"
import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { plansCheckedOn } from "@/content/firm-plans"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Compare prop firms",
  description: "Filter and compare instant, 1-step and 2-step prop firm plans by price, rules and payouts.",
  path: "/compare",
})

export default function ComparePage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Compare" title="Prop firm comparison.">
        Every plan from 11 firms. Filter it, sort it, put three side by side.
      </PageHeader>
      <CompareTable />
      <p className="mt-6 max-w-3xl text-sm text-muted-foreground text-pretty">
        Source: each firm&apos;s official site and documentation, last reviewed {plansCheckedOn}. Terms change, so confirm with
        the firm before you buy. Outbound links are affiliate links.
      </p>
    </Container>
  )
}
