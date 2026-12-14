import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { buyerLoginAction } from "@/lib/cashback/buyer-actions"
import { currentBuyer } from "@/lib/cashback/data"

import { AuthForm } from "../_components/auth-form"
import { AuthShell, AuthSkeleton } from "../_components/auth-shell"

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
          <Link href="/cashback/signup" className="text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
          . Forgot your password? Message Nad for a reset link.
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
    </AuthShell>
  )
}
