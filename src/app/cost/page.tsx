import Link from "next/link"

import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { TrueCost } from "@/components/true-cost"
import { publicFirmRates } from "@/lib/cashback/public-rates"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "True cost",
  description: "Price after the published code, then the cashback rate stored for that firm.",
  path: "/cost",
})

export default async function CostPage() {
  const rates = await publicFirmRates()
  return (
    <Container className="flex flex-col gap-6 pb-20">
      <PageHeader eyebrow="Calculator" title="Price after code and cashback.">
        Uses each firm&apos;s published price and the cashback rate already in the table. If a rate is missing, the result is the code price only.
      </PageHeader>
      <TrueCost rates={rates} />
      <p className="text-sm text-muted-foreground">
        Sizing a trade instead?{" "}
        <Link href="/risk" className="text-primary underline-offset-4 hover:underline">
          Open the risk calculator
        </Link>
        .
      </p>
    </Container>
  )
}
