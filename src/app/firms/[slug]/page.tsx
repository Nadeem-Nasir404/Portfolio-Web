import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CopyCode } from "@/components/copy-code"
import { Container } from "@/components/container"
import { DiscordIcon } from "@/components/discord-icon"
import { FirmLogo } from "@/components/firm-logo"
import { TrueCost } from "@/components/true-cost"
import { buttonVariants } from "@/components/ui/button"
import { plans, planPrice, planStyles } from "@/content/firm-plans"
import { approvedNote } from "@/content/firm-notes"
import { checkedOn, rows, sizes } from "@/content/firm-rules"
import { firms, links, liveOffer, site } from "@/content/site"
import { publicFirmRates } from "@/lib/cashback/public-rates"
import { cashbackLine, firmPairs, payoutLabel, rulesFor, splitLabel } from "@/lib/firm-facts"
import { createMetadata } from "@/lib/metadata"
import { todayUTC } from "@/lib/today"
import { cn } from "@/lib/utils"

const usd = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0 })}`

export function generateStaticParams() {
  return firms.map((firm) => ({ slug: firm.id }))
}

export async function generateMetadata({ params }: PageProps<"/firms/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const firm = firms.find((item) => item.id === slug)
  if (!firm) return {}
  return createMetadata({
    title: `${firm.name} plans and code`,
    description: `Published plans, rules, and the public perk for ${firm.name}. Code ${firm.code ?? "listed when the firm publishes one"}.`,
    path: `/firms/${firm.id}`,
  })
}

export default async function FirmPage({ params }: PageProps<"/firms/[slug]">) {
  const { slug } = await params
  const firm = firms.find((item) => item.id === slug)
  if (!firm) notFound()
  const today = await todayUTC()
  const offer = liveOffer(firm, today)
  const rules = rulesFor(firm.id)
  const own = plans.filter((plan) => plan.firm === firm.id)
  const rates = await publicFirmRates()
  const rateLine = cashbackLine(rates[firm.id])
  const note = approvedNote(firm.id)
  const others = firmPairs().filter((pair) => pair.a === firm.id || pair.b === firm.id)
  const code = firm.code ?? offer?.code ?? null

  return (
    <Container className="flex flex-col gap-6 pt-12 pb-20 md:pt-16">
      <Link href="/deals" className="inline-flex min-h-11 items-center self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        All firms
      </Link>
      <header className="surface flex flex-col gap-4 rounded-2xl p-4 sm:p-6">
        <div className="flex items-center gap-4">
          <FirmLogo firm={firm} className="size-14 rounded-2xl ring-1 ring-foreground/10" />
          <div className="min-w-0">
            <h1 className="font-serif text-4xl tracking-tight text-balance md:text-5xl">{firm.name}</h1>
            <p className="text-xs text-muted-foreground">Checked on {checkedOn}</p>
          </div>
        </div>
        <p className="max-w-2xl text-base text-muted-foreground">{firm.note}</p>
        {offer ? (
          <p className="text-sm">
            {offer.code}: {offer.percent}% off{offer.condition ? ` (${offer.condition})` : ""} through {offer.until}.
          </p>
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {code ? <CopyCode code={code} className="justify-between sm:justify-start" /> : <p className="surface-inset flex min-h-12 items-center rounded-xl px-3 text-sm text-muted-foreground">No public code</p>}
          <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer" className={buttonVariants({ size: "lg", className: "min-h-12 px-5" })}>
            Visit {firm.name}
          </a>
          <a href={links.discord} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "lg", className: "min-h-12 gap-2 px-5" })}>
            <DiscordIcon className="size-4" /> Discord
          </a>
        </div>
      </header>

      <section className="surface flex flex-col gap-4 rounded-2xl p-4 sm:p-6">
        <h2 className="font-serif text-2xl">Plans</h2>
        {own.length ? (
          <>
        <ul className="flex flex-col gap-3 md:hidden">
          {own.map((plan) => (
            <li key={plan.id} className="surface-inset rounded-xl p-3">
              <p className="font-medium">
                {plan.name}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  {planStyles.find((style) => style.id === plan.style)?.label}
                </span>
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {sizes.map((size) => {
                  const price = planPrice(plan, size.id, true, offer)
                  if (!price) return null
                  return (
                    <div key={size.id} className="flex items-baseline justify-between gap-2">
                      <dt className="text-muted-foreground">{size.label}</dt>
                      <dd className="tabular-nums font-medium">{usd(price.pay)}</dd>
                    </div>
                  )
                })}
              </dl>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-xl border md:block">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="px-3 py-2 font-medium">Plan</th>
                {sizes.map((size) => (
                  <th key={size.id} className="px-3 py-2 text-right font-medium">{size.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {own.map((plan) => (
                <tr key={plan.id} className="border-b last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-medium">
                    {plan.name}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {planStyles.find((style) => style.id === plan.style)?.label}
                    </span>
                  </th>
                  {sizes.map((size) => {
                    const price = planPrice(plan, size.id, true, offer)
                    return (
                      <td key={size.id} className="px-3 py-2 text-right tabular-nums">
                        {price ? (
                          <>
                            <span className="block">{usd(price.pay)}</span>
                            {price.off ? <span className="block text-xs text-muted-foreground"><s>{usd(price.list)}</s> {price.off}%</span> : null}
                          </>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">Prices use the discount already stored for this firm. A dash means that size is not published.</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No plans are stored for this firm yet. Visit {firm.name} for its current plans.</p>
        )}
      </section>

      {rules ? (
        <section className="surface flex flex-col gap-4 rounded-2xl p-4 sm:p-6">
          <h2 className="font-serif text-2xl">Rules</h2>
          <p className="text-sm text-muted-foreground">From the rules sheet for {rules.plan}. Checked on {checkedOn}.</p>
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {Object.entries(rules.cells).map(([key, cell]) => (
              <div key={key} className="flex flex-col gap-0.5 border-t py-3">
                <dt className="text-xs text-muted-foreground">{rows.find((row) => row.id === key)?.label ?? key}</dt>
                <dd className="text-sm">{cell?.text ?? "Not published"}</dd>
              </div>
            ))}
          </dl>
          {rules.warn.length ? (
            <div>
              <h3 className="mb-1 text-sm font-medium">Warnings in the data</h3>
              <ul className="list-disc pl-5 text-sm text-muted-foreground">
                {rules.warn.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="surface flex flex-col gap-3 rounded-2xl p-4 sm:p-6">
        <h2 className="font-serif text-2xl">Cashback</h2>
        {rateLine ? (
          <p className="text-sm">{rateLine}</p>
        ) : (
          <p className="text-sm text-muted-foreground">No cashback rate is stored for this firm. The price below is code-only.</p>
        )}
        <p className="text-sm text-muted-foreground">
          Split: {splitLabel(firm.id) ?? "Not published"}. Payout frequency: {payoutLabel(firm.id) ?? "Not published"}.
        </p>
      </section>

      <section className="surface flex flex-col gap-4 rounded-2xl p-4 sm:p-6">
        <h2 className="font-serif text-2xl">True cost</h2>
        <TrueCost firmId={firm.id} rates={rates} />
      </section>

      {note ? (
        <section className="surface flex flex-col gap-3 rounded-2xl p-4 sm:p-6">
          <p className="font-mono text-xs font-medium text-primary">From Nad</p>
          <h2 className="font-serif text-2xl">Nad&apos;s Notes</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">{note}</p>
          <a
            href={links.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 max-w-full items-start gap-1.5 text-sm text-primary underline-offset-4 hover:underline"
          >
            <DiscordIcon className="mt-0.5 size-4 shrink-0" />
            <span className="text-pretty">Questions about this firm? Ask in The Alpha Lab →</span>
          </a>
        </section>
      ) : null}

      <section className="surface flex flex-col gap-4 rounded-2xl p-4 sm:p-6">
        <h2 className="font-serif text-2xl">Compare with another firm</h2>
        <ul className="flex flex-wrap gap-2">
          {others.map((pair) => {
            const otherId = pair.a === firm.id ? pair.b : pair.a
            const other = firms.find((item) => item.id === otherId)
            if (!other) return null
            return (
              <li key={pair.slug}>
                <Link href={`/compare/${pair.slug}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "min-h-11 gap-2 rounded-full px-4")}>
                  <FirmLogo firm={other} className="size-5 rounded-md" />
                  <span><span className="text-muted-foreground">vs</span> {other.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <Link href="/compare" className="inline-flex min-h-11 items-center text-sm text-primary underline-offset-4 hover:underline">
          Open the full compare table
        </Link>
      </section>
      <p className="text-xs text-muted-foreground">Code {site.referralCode} applies only where this firm publishes it.</p>
    </Container>
  )
}
