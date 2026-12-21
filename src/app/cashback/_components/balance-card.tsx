import Image from "next/image"

import { site } from "@/content/site"
import { formatUsd } from "@/lib/cashback/format"
import { cn } from "@/lib/utils"

import { CountUp } from "./motion"
import { XAvatar } from "./x-avatar"

/**
 * The buyer's balance, drawn as a card: one rich object on a quiet page.
 * The colors are fixed so it looks the same in light and dark.
 */
export function BalanceCard({
  owedCents,
  pendingCents,
  pendingCount,
  paidCents,
  earnedCents,
  handle,
  name,
  xHandle,
}: {
  /** Approved cashback not paid yet: the one number the card leads with. */
  owedCents: number
  /** Estimated cashback on purchases still in review. */
  pendingCents: number
  pendingCount: number
  paidCents: number
  /** All approved cashback, paid or not. */
  earnedCents: number
  handle: string | null
  name: string
  xHandle: string | null
}) {
  return (
    <div
      className="balance-card relative isolate flex aspect-[1.62/1] min-h-52 lg:aspect-auto flex-col justify-between overflow-hidden rounded-[28px] p-5 text-white shadow-[0_30px_60px_-30px] shadow-black/50 ring-1 ring-white/10 sm:p-6"
    >
      <span aria-hidden className="absolute -top-24 -right-16 -z-10 size-56 rounded-full bg-cyan-300/15 blur-3xl" />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(115deg,transparent_34%,rgba(255,255,255,0.07)_47%,transparent_60%)]"
      />
      <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-px bg-white/20" />

      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2.5">
          <Image src="/avatar.jpg" alt="" width={36} height={36} className="size-9 rounded-xl object-cover ring-1 ring-white/40" />
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{site.name}</span>
            <span className="block text-[11px] text-white/70">Cashback</span>
          </span>
        </span>
        <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-xs tracking-[0.2em] ring-1 ring-white/30">
          {site.referralCode}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-sm text-white/75">Still owed to you</p>
        <CountUp
          cents={owedCents}
          className={cn(
            "block min-w-0 font-semibold leading-none tracking-tight text-white tabular-nums dark:text-cyan-300",
            // Step down for long amounts so $12,345.67 still fits a 360px phone.
            formatUsd(owedCents).length > 9 ? "text-4xl sm:text-5xl" : formatUsd(owedCents).length > 6 ? "text-5xl sm:text-6xl" : "text-6xl sm:text-7xl",
          )}
        />
      </div>

      <dl className="grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-white">
        <Figure label={pendingCount ? `Pending (${pendingCount})` : "Pending"} value={pendingCents} />
        <Figure label="Paid out" value={paidCents} />
        <Figure label="Earned" value={earnedCents} />
      </dl>

      <div className="flex items-center gap-2.5">
        <XAvatar handle={xHandle} name={name} className="size-7 bg-white/20 text-[10px] text-white ring-white/40" />
        <span className="truncate font-mono text-sm text-white/90">{handle ? `@${handle}` : name}</span>
      </div>
    </div>
  )
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="truncate text-[11px] text-white/65">{label}</dt>
      <dd className="truncate text-sm font-semibold tabular-nums sm:text-base">{formatUsd(value)}</dd>
    </div>
  )
}
