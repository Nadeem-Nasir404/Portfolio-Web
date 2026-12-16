import { Suspense } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

import { loadAdmin } from "../load"
import { SettingsForm } from "../settings-form"

export default function RatesPage() {
  return (
    <Suspense>
      <Rates />
    </Suspense>
  )
}

async function Rates() {
  const { rates } = await loadAdmin()
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Cashback per firm</CardTitle>
        <CardDescription>Set 0 to pay nothing. Unpaid entries are recalculated when you save. Paid entries don&apos;t change.</CardDescription>
      </CardHeader>
      <CardContent>
        <SettingsForm rates={rates} />
      </CardContent>
    </Card>
  )
}
