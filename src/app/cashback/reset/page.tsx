import { connection } from "next/server"
import { notFound } from "next/navigation"

/** The token check has to run in the page itself so a bad link is a real 404. */
export const instant = false

import { sha256 } from "@/lib/cashback/auth"
import { resetPasswordAction } from "@/lib/cashback/buyer-actions"
import { TOKEN_PATTERN } from "@/lib/cashback/config"
import { findBuyerByResetToken } from "@/lib/cashback/data"

import { AuthForm } from "../_components/auth-form"
import { AuthShell } from "../_components/auth-shell"

export default async function ResetPage({ searchParams }: PageProps<"/cashback/reset">) {
  await connection()
  const { t } = await searchParams
  const token = typeof t === "string" ? t : ""
  if (!TOKEN_PATTERN.test(token)) notFound()
  const buyer = await findBuyerByResetToken(sha256(token))
  if (!buyer) notFound()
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
