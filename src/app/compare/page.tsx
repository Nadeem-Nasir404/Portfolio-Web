import { CompareTable } from "@/components/compare-table"
import { Container } from "@/components/container"
import { plansCheckedOn } from "@/content/firm-plans"
import { firms } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Compare prop firms",
  description: "Filter and compare instant, 1-step and 2-step prop firm plans by price, rules and payouts.",
  path: "/compare",
})

export default function ComparePage() {
  return (
    <Container className="pb-20">
      <header className="flex max-w-3xl flex-col gap-2 pb-4 pt-6 md:pb-6 md:pt-10">
        <p className="text-xs font-medium text-primary">Compare</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">Prop firm comparison.</h1>
        <p className="max-w-2xl text-sm text-muted-foreground text-pretty md:text-base">
          Every plan from {firms.length} firms. Filter it, sort it, put three side by side.
        </p>
      </header>
      <CompareTable />
      <p className="mt-6 max-w-3xl text-sm text-muted-foreground text-pretty">
        Source: each firm&apos;s official site and documentation, last reviewed {plansCheckedOn}. Terms change, so confirm with
        the firm before you buy. Outbound links are affiliate links.
      </p>
    </Container>
  )
}
