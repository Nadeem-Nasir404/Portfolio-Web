import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { signupAction } from "@/lib/cashback/buyer-actions"
import { currentBuyer, getSettings } from "@/lib/cashback/data"
import { formatRate, formatUsd } from "@/lib/cashback/format"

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
  const { baseRateBp, upgradedRateBp, thresholdCents } = await getSettings()
  return (
    <AuthShell
      eyebrow="Private"
      title="Create your account"
      intro={`Get ${formatRate(baseRateBp)} cashback on purchases made with code NADXBT, and ${formatRate(upgradedRateBp)} after ${formatUsd(thresholdCents)} in approved purchases. Nad approves each account by hand.`}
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
