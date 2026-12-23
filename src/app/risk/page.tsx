import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { RiskCalculator } from "@/components/risk-calculator"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Prop risk and position size calculator",
  description:
    "Free calculator for dollar risk, position size, daily-loss room, and R-multiple targets. Bookmark a setup from the URL.",
  path: "/risk",
})

export default function RiskPage() {
  return (
    <Container className="flex flex-col gap-6 pb-20">
      <PageHeader eyebrow="Calculator" title="Risk and position size.">
        Set the account, the risk, and a stop. The cards update as you type. Nothing here is a trade signal.
      </PageHeader>
      <RiskCalculator />
    </Container>
  )
}
