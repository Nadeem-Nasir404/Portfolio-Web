import { Suspense } from "react"

import { EntriesPanel } from "../entries-panel"
import { loadAdmin } from "../load"

export default function EntriesPage() {
  return (
    <Suspense>
      <Entries />
    </Suspense>
  )
}

async function Entries() {
  const { entries } = await loadAdmin()
  return <EntriesPanel entries={entries} />
}
