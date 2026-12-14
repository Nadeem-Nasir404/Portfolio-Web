"use client"

import { WalletIcon } from "lucide-react"
import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { savePayoutAction, type PayoutState } from "@/lib/cashback/buyer-actions"
import { payoutNetworks } from "@/lib/cashback/config"

const networkLabel = { BEP20: "BEP20 (BNB Chain)", ERC20: "ERC20 (Ethereum)" } as const

/** Where the buyer's USDT cashback is sent. */
export function PayoutForm({ network, address }: { network: string | null; address: string | null }) {
  const [state, action, pending] = useActionState<PayoutState, FormData>(savePayoutAction, { status: "idle" })
  const errors = state.status === "error" ? state.fields : {}
  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-[13rem_1fr]">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Network
          <select
            // Remounts after a save: React resets the form after an action.
            key={network}
            name="network"
            defaultValue={network ?? ""}
            className="h-11 rounded-lg border border-input bg-card px-3 text-base font-normal outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
          >
            <option value="" disabled>
              Pick one
            </option>
            {payoutNetworks.map((n) => (
              <option key={n} value={n}>
                {networkLabel[n]}
              </option>
            ))}
          </select>
          {errors.network ? <span className="text-xs font-normal text-destructive">{errors.network}</span> : null}
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
          USDT wallet address
          <Input
            key={address}
            name="address"
            defaultValue={address ?? ""}
            placeholder="0x…"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={42}
            className="h-11 font-mono"
          />
          {errors.address ? <span className="text-xs font-normal text-destructive">{errors.address}</span> : null}
        </label>
      </div>
      <p className="text-xs text-muted-foreground">
        Check the network and every character. A payment sent to the wrong address can&apos;t be reversed.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="outline" disabled={pending} className="min-h-11">
          <WalletIcon aria-hidden /> {pending ? "Saving…" : "Save wallet"}
        </Button>
        {state.status === "idle" ? null : (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={state.status === "error" ? "text-sm text-destructive" : "text-sm text-primary"}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  )
}
