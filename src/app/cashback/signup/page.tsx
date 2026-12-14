import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { signupAction } from "@/lib/cashback/buyer-actions"
import { currentBuyer, getSettings } from "@/lib/cashback/data"
import { formatRate } from "@/lib/cashback/format"

import { AuthForm } from "../_components/auth-form"
import { AuthShell, AuthSkeleton } from "../_components/auth-shell"

export default function SignupPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <Signup />
    </Suspense>
  )
}

async function Signup() {
  if (await currentBuyer()) redirect("/cashback")
  const rates = Object.values((await getSettings()).firms).map((r) => r.firstBp).filter(Boolean)
  return (
    <AuthShell
      eyebrow="Private"
      title="Create your account"
      intro={`Get up to ${formatRate(Math.max(0, ...rates))} cashback on purchases made with code NADXBT or through my link. The rate depends on the firm. Nad approves each account by hand.`}
      footer={
        <>
          Already have an account?{" "}
          <Link href="/cashback/login" className="text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <AuthForm
        action={signupAction}
        submitLabel="Create account"
        fields={[
          { name: "name", label: "Name", autoComplete: "name", hint: "Use the name Nad knows you by." },
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          {
            name: "password",
            label: "Password",
            type: "password",
            autoComplete: "new-password",
            hint: "At least 6 characters.",
          },
          { name: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" },
        ]}
      />
    </AuthShell>
  )
}
