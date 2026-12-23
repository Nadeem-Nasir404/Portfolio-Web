import { CompareTable } from "@/components/compare-table"
import { Container } from "@/components/container"
import { DiscordIcon, discordButton } from "@/components/discord-icon"
import { buttonVariants } from "@/components/ui/button"
import { plansCheckedOn } from "@/content/firm-plans"
import { links, site } from "@/content/site"
import { publicFirmRates } from "@/lib/cashback/public-rates"
import { createMetadata } from "@/lib/metadata"
import { cn } from "@/lib/utils"

export const metadata = createMetadata({
  title: "Compare prop firms",
  description: "Filter and compare instant, 1-step and 2-step prop firm plans by price, rules and payouts.",
  path: "/compare",
})

export default async function ComparePage() {
  const rates = await publicFirmRates()
  return (
    <Container className="flex flex-col gap-5 pb-20 pt-6 md:gap-6 md:pt-10">
      <header className="flex flex-col gap-1">
        <p className="text-xs font-medium text-primary">Compare</p>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Compare plans.</h1>
      </header>
      <CompareTable rates={rates} />
      <p className="max-w-3xl text-sm text-muted-foreground text-pretty">
        Source: each firm&apos;s official site and documentation, last reviewed {plansCheckedOn}. Terms change, so confirm with
        the firm before you buy. Outbound links are affiliate links.
      </p>
      <aside className="surface flex flex-col gap-3 rounded-2xl px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <p className="text-sm font-medium">{site.brand} on Discord</p>
          <p className="text-sm text-muted-foreground">Free. Ask about a plan before you buy.</p>
        </div>
        <a
          href={links.discord}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ size: "lg" }), "min-h-11 gap-2 px-4", discordButton)}
        >
          <DiscordIcon className="size-4" />
          Join Discord
        </a>
      </aside>
    </Container>
  )
}
