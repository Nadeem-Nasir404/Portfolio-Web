import { Suspense } from "react"

import { adminPasswordIsShort, isAdmin } from "@/lib/cashback/auth"
import { adminLedger } from "@/lib/cashback/data"

import { AdminFrame } from "./dashboard"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={children}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  )
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) return children
  const { entries, buyers } = await adminLedger()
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
