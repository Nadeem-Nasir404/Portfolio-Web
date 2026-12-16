import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CopyCode } from "@/components/copy-code"
import { Container } from "@/components/container"
import { FirmLogo } from "@/components/firm-logo"
import { buttonVariants } from "@/components/ui/button"
import { checkedOn } from "@/content/firm-rules"
import { firms, liveOffer } from "@/content/site"
import { cheapestAfterCode, firmPairs, kycLabel, pairFromSlug, payoutLabel, splitLabel } from "@/lib/firm-facts"
import { createMetadata } from "@/lib/metadata"
import { todayUTC } from "@/lib/today"
import { cn } from "@/lib/utils"

export function generateStaticParams() {
  return firmPairs().map((pair) => ({ pair: pair.slug }))
}

export async function generateMetadata({ params }: PageProps<"/compare/[pair]">): Promise<Metadata> {
  const { pair } = await params
  const parsed = pairFromSlug(pair)
  if (!parsed) return {}
  const a = firms.find((firm) => firm.id === parsed.a)
  const b = firms.find((firm) => firm.id === parsed.b)
  if (!a || !b) return {}
  return createMetadata({
    title: `${a.name} vs ${b.name}`,
    description: `Published rules and prices for ${a.name} and ${b.name}, side by side. Codes only where each firm publishes one.`,
    path: `/compare/${pair}`,
  })
}

export default async function PairPage({ params }: PageProps<"/compare/[pair]">) {
  const { pair } = await params
  const parsed = pairFromSlug(pair)
  if (!parsed) notFound()
  const left = firms.find((firm) => firm.id === parsed.a)
  const right = firms.find((firm) => firm.id === parsed.b)
  if (!left || !right) notFound()
  const today = await todayUTC()
  const rows = [left, right].map((firm) => {
    const offer = liveOffer(firm, today)
    return { firm, offer, cheap: cheapestAfterCode(firm.id, offer), code: firm.code ?? offer?.code ?? null }
  })

  return (
    <Container className="flex flex-col gap-8 pb-20">
      <header className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">Checked on {checkedOn}</p>
        <h1 className="font-serif text-4xl tracking-tight md:text-5xl">
          {left.name} vs {right.name}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Figures come from the same plan and rules files as the rest of the site. Neither firm is ranked above the other.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map(({ firm, offer, cheap, code }) => (
          <section key={firm.id} className="flex flex-col gap-3 rounded-2xl border p-4">
            <div className="flex items-center gap-3">
              <FirmLogo firm={firm} />
              <h2 className="font-serif text-2xl">{firm.name}</h2>
            </div>
            <dl className="grid gap-2 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Cheapest published price after code</dt>
                <dd>{cheap ? `$${cheap.pay.toLocaleString("en-US")} · ${cheap.plan} · ${cheap.size.toUpperCase()}` : "Not published"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Profit split</dt>
                <dd>{splitLabel(firm.id) ?? "Not published"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Payout frequency</dt>
                <dd>{payoutLabel(firm.id) ?? "Not published"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">KYC</dt>
                <dd>{kycLabel(firm) ?? "Not published"}</dd>
              </div>
              {offer ? (
                <div>
                  <dt className="text-xs text-muted-foreground">Offer end</dt>
                  <dd>{offer.code} through {offer.until}</dd>
                </div>
              ) : null}
            </dl>
            {code ? <CopyCode code={code} /> : <p className="text-sm text-muted-foreground">No public code.</p>}
            <div className="mt-auto flex flex-wrap gap-2">
              <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer" className={buttonVariants({ className: "min-h-11" })}>
                Visit
              </a>
              <Link href={`/firms/${firm.id}`} className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}>
                Details
              </Link>
            </div>
          </section>
        ))}
      </div>
      <Link href="/compare" className="text-sm text-primary underline-offset-4 hover:underline">
        Open the full compare table
      </Link>
    </Container>
  )
}
