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
        1-step plans. Pick the firms, the account size and what to show. Each value links to where it was read.
      </PageHeader>
      <CompareTable />
      <p className="mt-6 max-w-3xl text-sm text-muted-foreground text-pretty">
        Checked on official sites between 8 and {checkedOn}, except where a cell says it is from my own post. Rules
        and prices change, so check the firm&apos;s page before you buy. o2 is not compared yet.
      </p>
    </Container>
  )
}
