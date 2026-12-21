import { Suspense } from "react"

import { adminPasswordIsShort, isAdmin } from "@/lib/cashback/auth"

import { AdminFrame } from "./dashboard"
import { pageLedger } from "./load"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={children}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  )
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) return children
  const { entries, buyers } = await pageLedger()
  return (
    <AdminFrame
      pendingEntries={entries.filter((e) => e.status === "pending").length}
      pendingBuyers={buyers.filter((b) => b.status === "pending").length}
      warnShortPassword={adminPasswordIsShort()}
    >
      {children}
    </AdminFrame>
  )
}
