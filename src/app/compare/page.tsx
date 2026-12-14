import { CompareTable } from "@/components/compare-table"
import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { checkedOn } from "@/content/firm-rules"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Compare prop firms",
  description: "Fees, targets, drawdown, profit split and payouts side by side, read from each firm's own site.",
  path: "/compare",
})

export default function ComparePage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Compare" title="Firms side by side.">
        Main 1-step plan on a $10K account. The highlighted value is the easier or better one among the firms you
        pick.
      </PageHeader>
      <CompareTable />
      <p className="mt-6 max-w-3xl text-sm text-muted-foreground text-pretty">
        Read from each firm&apos;s own site on {checkedOn}. Rules and prices change, so check the firm&apos;s page
        before you buy. Breakout and o2 are not compared yet.
      </p>
    </Container>
  )
}
