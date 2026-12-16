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
  const { buyers } = await loadAdmin()
  return <BuyersPanel buyers={buyers} />
}
