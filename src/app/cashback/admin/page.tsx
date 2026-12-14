import { Suspense } from "react"

import { adminLoginAction } from "@/lib/cashback/admin-actions"
import { firms } from "@/content/site"
import { isAdmin } from "@/lib/cashback/auth"
import { firmKey } from "@/lib/cashback/rates"
import { adminLedger } from "@/lib/cashback/data"

import { AuthForm } from "../_components/auth-form"
import { AuthShell, AuthSkeleton } from "../_components/auth-shell"
import { AdminDashboard } from "./dashboard"

export default function AdminPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <AdminGate />
    </Suspense>
  )
}

async function AdminGate() {
  if (!(await isAdmin())) {
    return (
      <AuthShell
        eyebrow="Private"
        title="Admin"
        intro="Review receipts, approve buyers and track payouts."
        showPerks={false}
      >
        <AuthForm
          action={adminLoginAction}
          submitLabel="Sign in"
          fields={[{ name: "password", label: "Password", type: "password", autoComplete: "current-password" }]}
        />
      </AuthShell>
    )
  }
  return <Dashboard />
}

async function Dashboard() {
  const { entries, buyers, totals, settings } = await adminLedger()
  return (
    <AdminDashboard
      entries={entries}
      buyers={buyers.map((b) => {
        const t = totals.get(b.id)
        return {
          ...b,
          approvedCents: t?.approvedTotalCents ?? 0,
          dueCents: t?.cashbackDueCents ?? 0,
          paidCents: t?.paidCents ?? 0,
        }
      })}
      rates={[...firms]
        .sort((a, b) => a.priority - b.priority)
        .map((f) => {
          const rate = settings.firms[firmKey(f.name)]
          return { id: f.id, name: f.name, logo: f.logo, first: (rate?.firstBp ?? 0) / 100, repeat: (rate?.repeatBp ?? 0) / 100 }
        })}
    />
  )
}
