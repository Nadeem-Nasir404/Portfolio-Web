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
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.2fr)_minmax(220px,0.8fr)] md:py-14 lg:px-8">
        <div className="flex min-w-0 flex-col gap-5">
          <p className="text-sm text-muted-foreground">{site.brand}</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Hey, I&apos;m {site.shortName}.
          </h1>
          <p className="max-w-xl text-lg font-medium text-balance">
            Prop firm discounts with code {site.referralCode}.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <CopyCode />
            <a
              href={links.discord}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "lg" }), "min-h-11 gap-2 px-4", discordButton)}
            >
              <DiscordIcon className="size-4" />
              Join Discord
            </a>
          </div>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty">
            I&apos;m {site.legalName}. I&apos;ve been trading for {site.yearsTradingPhrase}:
            crypto, NQ, and gold. Founder of {site.brand}, {site.communityLabel}{" "}
            traders, and the public prop firm perks I list in the open.
          </p>
          <dl className="flex max-w-xl flex-wrap gap-x-8 gap-y-3 border-t pt-4">
            <Stat value={site.yearsTrading} label="Years trading" />
            <Stat value={site.communityLabel} label="Discord members" />
            <Stat value={String(firms.length)} label="Firms listed" />
          </dl>
        </div>
        <figure className="mx-auto hidden w-full max-w-[320px] flex-col gap-3 md:flex">
          <div className="overflow-hidden rounded-2xl border bg-card">
            <Image
              src="/avatar.jpg"
              alt="Portrait of Nad from his X profile: illustrated, black hair, blue eyes, light shirt, sword hilt over the shoulder."
              width={400}
              height={400}
              priority
              className="aspect-square size-full object-cover"
              sizes="320px"
            />
          </div>
          <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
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
            <span className="text-muted-foreground tabular-nums">{site.followersLabel} on X</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dd className="text-2xl font-bold tracking-tight tabular-nums">{value}</dd>
      <dt className="text-xs text-muted-foreground">{label}</dt>
    </div>
  )
}
