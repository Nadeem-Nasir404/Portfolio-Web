import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { buyerLoginAction } from "@/lib/cashback/buyer-actions"
import { currentBuyer } from "@/lib/cashback/data"
import { resetEmailEnabled } from "@/lib/cashback/email"

import { AuthForm } from "../_components/auth-form"
import { AuthShell, AuthSkeleton } from "../_components/auth-shell"
import { ForgotPassword } from "../_components/forgot-password"

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <Login />
    </Suspense>
  )
}

async function Login() {
  if (await currentBuyer()) redirect("/cashback")
  return (
    <AuthShell
      eyebrow="Private"
      title="Sign in"
      intro="Track the purchases you've sent in and the cashback you're owed."
      footer={
        <>
          New here?{" "}
          <Link href="/cashback/signup" className="text-primary underline underline-offset-4">
            Create an account
          </Link>
          .
        </>
      }
    >
      <AuthForm
        action={buyerLoginAction}
        submitLabel="Sign in"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
      />
      {resetEmailEnabled() ? (
        <ForgotPassword />
      ) : (
        <p className="text-sm text-muted-foreground">Forgot your password? Message Nad for a reset link.</p>
      )}
    </AuthShell>
  )
}
