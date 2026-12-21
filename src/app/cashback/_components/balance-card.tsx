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
      className="relative isolate flex aspect-[1.62/1] min-h-52 lg:aspect-auto flex-col justify-between overflow-hidden rounded-[28px] p-5 text-white shadow-[0_30px_60px_-30px] shadow-black/50 ring-1 ring-white/10 sm:p-6"
      style={{
        background:
          "linear-gradient(145deg, oklch(0.3 0.012 260) 0%, oklch(0.2 0.01 260) 55%, oklch(0.15 0.008 260) 100%)",
      }}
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
        <p className="text-sm text-white/75">Approved so far</p>
        <CountUp cents={cents} className="text-6xl font-semibold leading-none tracking-tight text-cyan-300 sm:text-7xl" />
      </div>

      <div className="flex items-center gap-2.5">
        <XAvatar handle={xHandle} name={name} className="size-7 bg-white/20 text-[10px] text-white ring-white/40" />
        <span className="truncate font-mono text-sm text-white/90">{handle ? `@${handle}` : name}</span>
      </div>
    </div>
  )
}
