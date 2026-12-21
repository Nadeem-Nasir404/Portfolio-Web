import { FirmLogo } from "@/components/firm-logo"
import { Badge } from "@/components/ui/badge"
import { firms, tiers, tierTone, type Tier } from "@/content/site"
import { cn } from "@/lib/utils"

export function TierBoard() {
  return (
    <div className="flex flex-col gap-4">
      {tiers.map((tier) => (
        <TierRow key={tier.id} tier={tier} />
      ))}
    </div>
  )
}

function TierRow({ tier }: { tier: Tier }) {
  return (
    <section
      aria-labelledby={`tier-${tier.id}`}
      className={cn("surface rounded-2xl border-l-4 p-5 md:p-6", tierTone[tier.id])}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline gap-3">
          <p className="font-mono text-3xl tracking-tight">{tier.id}</p>
          <h2 id={`tier-${tier.id}`} className="font-serif text-2xl text-foreground md:text-3xl">
            {tier.title}
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{tier.summary}</p>
        <ul className="flex flex-col gap-3">
          {tier.firms.map((firm) => (
            <li key={firm.id} className="flex flex-col gap-2 rounded-lg border bg-background p-4 dark:bg-background/60">
              <div className="flex flex-wrap items-center gap-2">
                <FirmLogo firm={{ name: firm.name, logo: firms.find((f) => f.id === firm.id)?.logo ?? null }} className="size-8 rounded-lg text-[10px]" />
                <p className="font-medium text-foreground">{firm.name}</p>
                {firm.partner ? <Badge variant="outline">Partner</Badge> : null}
                {firm.url && firm.handle ? (
                  <a
                    href={firm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-1 text-sm text-muted-foreground underline-offset-4 hover:underline"
                  >
                    @{firm.handle}
                  </a>
                ) : null}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{firm.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
