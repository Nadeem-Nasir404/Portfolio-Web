import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CopyCode } from "@/components/copy-code"
import { Container } from "@/components/container"
import { FirmLogo } from "@/components/firm-logo"
import { PairSwap } from "@/components/pair-swap"
import { ArrowUpRightIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { checkedOn } from "@/content/firm-rules"
import { firms, liveOffer } from "@/content/site"
import { formatDay } from "@/lib/dates"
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

function ruleText(firmId: string, key: "target" | "daily" | "drawdown") {
  return rulesFor(firmId)?.cells[key]?.text ?? "Not published"
}

export default async function PairPage({ params }: PageProps<"/compare/[pair]">) {
  const { pair } = await params
  const parsed = pairFromSlug(pair)
  if (!parsed) notFound()
  const left = firms.find((firm) => firm.id === parsed.a)
  const right = firms.find((firm) => firm.id === parsed.b)
  if (!left || !right) notFound()
  const today = await todayUTC()
  const sides = [left, right].map((firm) => {
    const offer = liveOffer(firm, today)
    return { firm, offer, cheap: cheapestAfterCode(firm.id, offer), code: firm.code ?? offer?.code ?? null }
  })
  const ruleRows = [
    { label: "Price after code", values: sides.map(({ cheap }) => (cheap ? `$${cheap.pay.toLocaleString("en-US")} · ${cheap.plan} · ${cheap.size.toUpperCase()}` : "Not published")) },
    { label: "Profit target", values: sides.map(({ firm }) => ruleText(firm.id, "target")) },
    { label: "Daily loss", values: sides.map(({ firm }) => ruleText(firm.id, "daily")) },
    { label: "Max drawdown", values: sides.map(({ firm }) => ruleText(firm.id, "drawdown")) },
    { label: "Profit split", values: sides.map(({ firm }) => splitLabel(firm.id) ?? "Not published") },
    { label: "Payout frequency", values: sides.map(({ firm }) => payoutLabel(firm.id) ?? "Not published") },
    { label: "KYC", values: sides.map(({ firm }) => kycLabel(firm) ?? "Not published") },
  ]

  return (
    <Container className="flex flex-col gap-8 pt-10 pb-20 md:pt-14">
      <header className="flex max-w-3xl flex-col gap-3">
        <p className="text-xs font-medium text-muted-foreground">Compare</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          {left.name} vs {right.name}
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground text-pretty">
          Published prices and rules for both firms. Checked on {checkedOn}.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {sides.map(({ firm, offer, cheap, code }) => (
          <section key={firm.id} className="surface flex h-full flex-col gap-4 rounded-2xl p-4 sm:p-5">
            <PairSwap current={firm.id} other={firm.id === left.id ? right.id : left.id} label="Firm" />
            <div className="flex items-center gap-3">
              <FirmLogo firm={firm} />
              <h2 className="min-w-0 text-xl font-semibold break-words">{firm.name}</h2>
            </div>
            <p className="text-sm tabular-nums text-muted-foreground">
              {cheap ? `From $${cheap.pay.toLocaleString("en-US")} after code` : "No published price"}
            </p>
            {offer ? (
              <p className="text-sm">
                {offer.code}: {offer.percent}% off through {formatDay(offer.until)}.
              </p>
            ) : null}
            <div className="mt-auto flex flex-col gap-2">
              {code ? <CopyCode code={code} className="w-full justify-between" /> : <p className="text-sm text-muted-foreground">No public code</p>}
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <Button asChild size="lg" className="min-h-11 min-w-0">
                  <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
                    Open with my link
                    <ArrowUpRightIcon data-icon="inline-end" />
                  </a>
                </Button>
                <Link href={`/firms/${firm.id}`} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "min-h-11 px-4")}>
                  Details
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>
      <div className="surface overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[28rem] text-sm">
          <caption className="sr-only">Key rules for {left.name} and {right.name}</caption>
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="px-3 py-3 font-medium">Rule</th>
              <th className="px-3 py-3 font-medium">{left.name}</th>
              <th className="px-3 py-3 font-medium">{right.name}</th>
            </tr>
          </thead>
          <tbody>
            {ruleRows.map((row) => (
              <tr key={row.label} className="border-b last:border-0">
                <th scope="row" className="px-3 py-3 text-left font-medium">{row.label}</th>
                {row.values.map((value, index) => (
                  <td key={`${row.label}-${index}`} className="px-3 py-3 align-top tabular-nums">{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/compare" className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline">
        Open the full compare table
      </Link>
    </Container>
  )
}
