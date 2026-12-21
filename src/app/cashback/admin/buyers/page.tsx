import { Suspense } from "react"

import { BuyersPanel } from "../buyers-panel"
import { loadAdmin } from "../load"

export default function BuyersPage() {
  return (
    <Suspense>
      <Buyers />
    </Suspense>
  )
}

async function Buyers() {
  const { buyers, rates } = await loadAdmin()
  return <BuyersPanel buyers={buyers} firms={rates.map((r) => ({ id: r.id, name: r.name, first: r.first, repeat: r.repeat }))} />
}
