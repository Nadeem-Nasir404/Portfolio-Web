import { BadgeCheckIcon } from "lucide-react"
import Image from "next/image"

import { CopyCode } from "@/components/copy-code"
import { DiscordIcon, discordButton } from "@/components/discord-icon"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { firms, links, site } from "@/content/site"

export function Hero() {
  return (
    <section className="border-b">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.15fr)_minmax(240px,0.85fr)] md:py-16 lg:px-8">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex items-center gap-3">
            <Image src="/avatar.jpg" alt="" width={48} height={48} className="size-12 rounded-full border md:hidden" />
            <p className="text-sm text-muted-foreground">{site.brand}</p>
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl">
            Hey, I&apos;m {site.shortName}.
          </h1>
          <p className="max-w-xl text-lg font-medium text-balance md:text-xl">
            Prop firm discounts with code {site.referralCode}.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <CopyCode />
            <a
              href={links.discord}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-12 gap-2 px-5 text-base",
                discordButton,
              )}
            >
              <DiscordIcon className="size-5" />
              Join Discord
            </a>
          </div>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty">
            I&apos;m {site.legalName}. I&apos;ve been trading for {site.yearsTradingPhrase}:
            crypto, NQ, and gold. Founder of {site.brand}, {site.communityLabel}{" "}
            traders, and the public prop firm perks I list in the open.
          </p>
          <dl className="grid max-w-lg grid-cols-3 gap-2 sm:gap-3">
            <Counter value={`${site.yearsTrading}`} label="Years trading" />
            <Counter value={site.communityLabel} label="Discord members" />
            <Counter value={String(firms.length)} label="Firms listed" />
          </dl>
        </div>
        <figure className="mx-auto hidden w-full max-w-[360px] flex-col gap-3 md:flex">
          <div className="overflow-hidden rounded-2xl border bg-card">
            <Image
              src="/avatar.jpg"
              alt="Portrait of Nad from his X profile: illustrated, black hair, blue eyes, light shirt, sword hilt over the shoulder."
              width={400}
              height={400}
              priority
              className="aspect-square size-full object-cover"
              sizes="360px"
            />
          </div>
          <figcaption className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
            <a
              href={links.x}
              rel="me noopener noreferrer"
              target="_blank"
              className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline"
            >
              <BadgeCheckIcon aria-hidden className="size-4 text-primary" />
              <span>@{site.handle}</span>
              <span className="sr-only">, blue verified on X</span>
            </a>
            <span className="text-muted-foreground">{site.followersLabel} on X</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function Counter({ value, label }: { value: string; label: string }) {
  return (
    <div className="surface flex min-w-0 flex-col gap-1 rounded-xl px-3 py-3">
      <dd className="font-mono text-xl tracking-tight sm:text-2xl">{value}</dd>
      <dt className="text-[11px] leading-tight text-muted-foreground sm:text-xs">{label}</dt>
    </div>
  )
}
