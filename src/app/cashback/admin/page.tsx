import { Suspense } from "react"

import { adminLoginAction } from "@/lib/cashback/admin-actions"
import { isAdmin } from "@/lib/cashback/auth"
import { clickStats } from "@/lib/cashback/clicks"

import { AuthForm } from "../_components/auth-form"
import { AuthShell, AuthSkeleton } from "../_components/auth-shell"
import { Overview } from "./dashboard"
import { loadAdmin } from "./load"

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
      <AuthShell eyebrow="Private" title="Admin" intro="Review receipts, approve buyers and track payouts." showPerks={false}>
        <AuthForm
          action={adminLoginAction}
          submitLabel="Sign in"
          fields={[{ name: "password", label: "Password", type: "password", autoComplete: "current-password" }]}
        />
      </AuthShell>
    )
  }
  const [data, clicks] = await Promise.all([loadAdmin(), clickStats().catch(() => null)])
  return <Overview entries={data.entries} buyers={data.buyers} clicks={clicks} />
}
