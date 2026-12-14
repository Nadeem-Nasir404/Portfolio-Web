import { notFound } from "next/navigation"
import { Suspense } from "react"

import { sha256 } from "@/lib/cashback/auth"
import { resetPasswordAction } from "@/lib/cashback/buyer-actions"
import { TOKEN_PATTERN } from "@/lib/cashback/config"
import { findBuyerByResetToken } from "@/lib/cashback/data"

import { AuthForm } from "../_components/auth-form"
import { AuthShell, AuthSkeleton } from "../_components/auth-shell"

export default function ResetPage({ searchParams }: PageProps<"/cashback/reset">) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <Reset searchParams={searchParams} />
    </Suspense>
  )
}

async function Reset({ searchParams }: { searchParams: PageProps<"/cashback/reset">["searchParams"] }) {
  const { t } = await searchParams
  const token = typeof t === "string" ? t : ""
  if (!TOKEN_PATTERN.test(token)) notFound()
  const buyer = await findBuyerByResetToken(sha256(token))
  if (!buyer) {
    return (
      <AuthShell
        showPerks={false}
        eyebrow="Private"
        title="Link expired"
        intro="This reset link was already used or has expired. Ask Nad for a new one."
      >
        <p className="text-sm text-muted-foreground">Reset links work once and expire after 48 hours.</p>
      </AuthShell>
    )
  }
  return (
    <AuthShell showPerks={false} eyebrow="Private" title="Set a new password" intro={`For ${buyer.email}.`}>
      <AuthForm
        action={resetPasswordAction}
        submitLabel="Save password"
        hidden={{ token }}
        fields={[
          {
            name: "password",
            label: "New password",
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
