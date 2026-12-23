import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CopyCode } from "@/components/copy-code"
import { Container } from "@/components/container"
import { FirmLogo } from "@/components/firm-logo"
import { ArrowUpRightIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { checkedOn, rows as ruleRows } from "@/content/firm-rules"
import { PairSwitcher } from "./pair-switcher"
import { firms, liveOffer } from "@/content/site"
import { cheapestAfterCode, firmPairs, kycLabel, pairFromSlug, payoutLabel, rulesFor, splitLabel } from "@/lib/firm-facts"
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
    <Container className="flex flex-col gap-8 pt-12 pb-20 md:pt-16">
      <header className="flex max-w-3xl flex-col gap-3">
        <p className="font-mono text-xs font-medium text-primary">Compare</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-5xl">
          {left.name} vs {right.name}
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground text-pretty md:text-lg">
          Same plan and rules data as the rest of the site. Neither firm is ranked above the other. Checked on {checkedOn}.
        </p>
      </header>
      <PairSwitcher leftId={left.id} rightId={right.id} />
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map(({ firm, offer, cheap, code }) => (
          <section key={firm.id} className="surface flex flex-col gap-4 rounded-2xl p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <FirmLogo firm={firm} className="ring-1 ring-foreground/10" />
              <h2 className="min-w-0 text-xl font-semibold break-words">{firm.name}</h2>
            </div>
            <dl className="grid text-sm [&>div]:flex [&>div]:flex-col [&>div]:gap-0.5 [&>div]:border-t [&>div]:py-3">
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
            <div className="mt-auto flex flex-col gap-2">
            {code ? <CopyCode code={code} className="w-full justify-between" /> : <p className="surface-inset flex min-h-12 items-center rounded-xl px-3 text-sm text-muted-foreground">No public code</p>}
            <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-[minmax(0,1fr)_auto]">
              <Button asChild size="lg" className="min-h-11 min-w-0">
                <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
                  Open with my link
                  <ArrowUpRightIcon data-icon="inline-end" />
                </a>
              </Button>
              <Link href={`/firms/${firm.id}`} className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "min-h-11 px-4")}>
                Details
              </Link>
            </div>
            </div>
          </section>
        ))}
      </div>
      <section className="surface flex flex-col gap-3 rounded-2xl p-4 sm:p-6">
        <h2 className="text-xl font-semibold">Key rules</h2>
        <p className="text-sm text-muted-foreground">From each firm&apos;s rules sheet. Checked on {checkedOn}.</p>
        <ul className="flex flex-col gap-3 md:hidden">
          {ruleRows.filter((row) => row.id !== "price").map((row) => {
            const leftRules = rulesFor(left.id)
            const rightRules = rulesFor(right.id)
            return (
              <li key={row.id} className="surface-inset rounded-xl p-3">
                <p className="text-xs text-muted-foreground">{row.label}</p>
                <dl className="mt-2 grid gap-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">{left.name}</dt>
                    <dd className="text-sm break-words">{leftRules?.cells[row.id]?.text ?? "Not published"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">{right.name}</dt>
                    <dd className="text-sm break-words">{rightRules?.cells[row.id]?.text ?? "Not published"}</dd>
                  </div>
                </dl>
              </li>
            )
          })}
        </ul>
        <div className="hidden overflow-x-auto rounded-xl border md:block">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="px-3 py-2 font-medium">Rule</th>
                <th className="px-3 py-2 font-medium">{left.name}</th>
                <th className="px-3 py-2 font-medium">{right.name}</th>
              </tr>
            </thead>
            <tbody>
              {ruleRows.filter((row) => row.id !== "price").map((row) => (
                <tr key={row.id} className="border-b last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-medium">{row.label}</th>
                  <td className="px-3 py-2 break-words">{rulesFor(left.id)?.cells[row.id]?.text ?? "Not published"}</td>
                  <td className="px-3 py-2 break-words">{rulesFor(right.id)?.cells[row.id]?.text ?? "Not published"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Link href="/compare" className="inline-flex min-h-11 items-center text-sm text-primary underline-offset-4 hover:underline">
        Open the full compare table
      </Link>
    </Container>
  )
}
