import Image from "next/image"

import { site } from "@/content/site"

import { CountUp } from "./motion"
import { XAvatar } from "./x-avatar"

/**
 * The buyer's balance, drawn as a card: one rich object on a quiet page.
 * The colors are fixed so it looks the same in light and dark.
 */
export function BalanceCard({
  cents,
  handle,
  name,
  xHandle,
}: {
  cents: number
  handle: string | null
  name: string
  xHandle: string | null
}) {
  return (
    <div
      className="relative isolate flex aspect-[1.62/1] min-h-52 flex-col justify-between overflow-hidden rounded-[28px] p-5 text-white shadow-[0_34px_70px_-30px] shadow-sky-900/60 ring-1 ring-white/25 sm:p-6"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.62 0.13 195) 0%, oklch(0.42 0.13 245) 52%, oklch(0.3 0.11 285) 100%)",
      }}
    >
      <span aria-hidden className="absolute -top-20 -right-12 -z-10 size-56 rounded-full bg-emerald-300/40 blur-3xl" />
      <span aria-hidden className="absolute -bottom-24 -left-10 -z-10 size-60 rounded-full bg-sky-300/30 blur-3xl" />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(115deg,transparent_34%,rgba(255,255,255,0.20)_47%,transparent_60%)]"
      />
      <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-px bg-white/50" />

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
        <p className="text-sm text-white/75">Approved so far</p>
        <CountUp cents={cents} className="font-serif text-6xl leading-none tracking-tight sm:text-7xl" />
      </div>

      <div className="flex items-center gap-2.5">
        <XAvatar handle={xHandle} name={name} className="size-7 bg-white/20 text-[10px] text-white ring-white/40" />
        <span className="truncate font-mono text-sm text-white/90">{handle ? `@${handle}` : name}</span>
      </div>
    </div>
  )
}
