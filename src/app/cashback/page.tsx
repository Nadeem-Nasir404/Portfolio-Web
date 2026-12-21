import { ClockIcon, ListIcon, LogOutIcon, PercentIcon, PlusIcon, ReceiptTextIcon, ScanTextIcon, WalletIcon } from "lucide-react"
import { Suspense } from "react"

import { Container } from "@/components/container"
import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"
import { buyerLogoutAction } from "@/lib/cashback/buyer-actions"
import { buyerLedger, currentBuyer, getSettings } from "@/lib/cashback/data"
import { formatRate, formatUsd } from "@/lib/cashback/format"
import { firmKey, nextRateBp, pendingCashbackCents, pendingEstimates, type RateSettings } from "@/lib/cashback/rates"
import { storageMode } from "@/lib/cashback/storage"
import { emailEnabled } from "@/lib/cashback/email"
import { payoutTxUrl } from "@/lib/cashback/payout"

import { BalanceCard } from "./_components/balance-card"
import { cn } from "@/lib/utils"
import { CashbackCelebrate } from "./_components/celebrate"
import { Panel, Pill } from "./_components/panel"
import { StatusTracker } from "./_components/tracker"
import { accountTimeline } from "@/lib/cashback/timeline"
import { CashbackExplainer } from "./explainer"
import { CountUp, FadeIn } from "./_components/motion"
import { PurchasesList } from "./purchases-list"
import { AddPurchase } from "./add-purchase"
import { PayoutForm } from "./payout-form"
import { EditProfile } from "./edit-profile"
import type { Favorite } from "./manual-form"

export default function BuyerPage() {
  return (
    <Container className="max-w-6xl pb-24">
      <Suspense fallback={<BuyerSkeleton />}>
        <BuyerView />
      </Suspense>
    </Container>
  )
}

async function BuyerView() {
  const buyer = await currentBuyer()
  if (!buyer)
    return (
      <div className="mx-auto w-full max-w-3xl">
        <CashbackExplainer settings={await getSettings()} />
      </div>
    )
  if (buyer.status !== "active")
    return (
      <div className="mx-auto w-full max-w-3xl">
        <AwaitingApproval buyer={buyer} />
      </div>
    )

  const { entries, summary, paidCents, settings } = await buyerLedger(buyer.id)
  const owed = summary.cashbackDueCents - paidCents
  const inReview = entries.filter((e) => e.status === "pending")
  const inReviewCents = pendingCashbackCents(entries, settings)
  const estimates = pendingEstimates(entries, settings)
  // The rate a new purchase at each firm would earn, so the form can show the cashback before it is sent.
  const nextRates = Object.fromEntries(firms.map((f) => [firmKey(f.name), nextRateBp(entries, settings, f.name)]))
  const rated = entries.length
  const approvedCount = entries.filter((e) => e.status === "approved").length
  return (
    <div className="flex flex-col gap-6">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <span className="absolute -top-48 left-[10%] hidden size-[34rem] rounded-full bg-primary/10 blur-3xl dark:block" />
      </div>
      <FadeIn>
        <header className="flex flex-col gap-4 pt-8 md:pt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <EditProfile name={buyer.name} email={buyer.email} username={buyer.username} xHandle={buyer.xHandle} />
            <SectionNav />
            <SignOut />
          </div>
          <CashbackCelebrate
            events={[
              { id: `account-${buyer.id}` },
              ...entries.filter((e) => e.status === "approved").map((e) => ({ id: `approved-${e.id}` })),
              ...entries.filter((e) => e.paidAt).map((e) => ({ id: `paid-${e.id}` })),
            ]}
          />
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl tracking-tight text-balance md:text-4xl">Cashback</h1>
            <p className="max-w-xl text-sm text-muted-foreground text-pretty">
              Add each purchase made with code NADXBT or through my link. It counts once Nad approves it.
            </p>
          </div>
        </header>
      </FadeIn>

      <FadeIn delay={0.05}>
        <section id="totals" aria-label="Your totals" className="scroll-mt-28 grid gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <BalanceCard cents={summary.cashbackDueCents} handle={buyer.username} name={buyer.name} xHandle={buyer.xHandle} />
          <div className="flex min-w-0 flex-col gap-5">
          <dl className="grid grid-cols-3 gap-2.5 sm:gap-5">
            <StatCard
              icon={<ClockIcon />}
              label="Pending"
              cents={inReviewCents}
              pill={<Pill tone={inReview.length ? "warn" : "neutral"}>{inReview.length} in review</Pill>}
            />
            <StatCard
              icon={<ReceiptTextIcon />}
              label="Still owed"
              cents={owed}
              pill={<Pill tone={owed > 0 ? "accent" : "neutral"}>{approvedCount} approved</Pill>}
            />
            <StatCard
              icon={<WalletIcon />}
              label="Paid out"
              cents={paidCents}
              pill={<Pill tone={paidCents > 0 ? "good" : "neutral"}>{paidCents > 0 ? "Sent" : "Nothing yet"}</Pill>}
            />
          </dl>
          <StatusBreakdown
            className="hidden sm:flex"
            pending={inReview.length}
            approved={approvedCount}
            rejected={entries.filter((e) => e.status === "rejected").length}
          />
          </div>
        </section>
      </FadeIn>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-5">
          <FadeIn delay={0.1}>
            <Panel id="add" icon={<PlusIcon />} title="Add a purchase" hint="Firm, size, amount, then the receipt">
              {rated === 0 ? <HowItWorks /> : null}
              <AddPurchase buyerId={buyer.id} mode={storageMode()} favorites={favoritesFrom(entries)} nextRates={nextRates} />
            </Panel>
          </FadeIn>

          <FadeIn delay={0.14}>
            <Panel
              id="purchases"
              icon={<ListIcon />}
              title="Your purchases"
              hint={rated ? `${rated} total` : "Nothing yet"}
            >
              <PurchasesList
                entries={entries.map((e) => ({
                  id: e.id,
                  firm: e.firm,
                  purchaseDate: e.purchaseDate,
                  accountSizeCents: e.accountSizeCents,
                  amountPaidCents: e.amountPaidCents,
                  orderId: e.orderId,
                  status: e.status,
                  rateBp: e.rateBp,
                  cashbackCents: e.cashbackCents,
                  paidAt: e.paidAt,
                  createdAt: e.createdAt,
                  reviewedAt: e.reviewedAt,
                  rejectReason: e.rejectReason,
                  payoutTxUrl: payoutTxUrl(e.payoutTx),
                  estimateCents: estimates.get(e.id)?.cashbackCents ?? null,
                  estimateRateBp: estimates.get(e.id)?.rateBp ?? null,
                }))}
              />
            </Panel>
          </FadeIn>
        </div>

        <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-24">
          <FadeIn delay={0.12}>
            <Panel
              id="payout"
              icon={<WalletIcon />}
              title="Payout wallet"
              hint={buyer.payoutAddress ? "USDT, sent here" : "Where to send your USDT"}
              action={buyer.payoutAddress ? <Pill tone="good">Set</Pill> : <Pill tone="warn">Needed</Pill>}
            >
              <PayoutForm network={buyer.payoutNetwork} address={buyer.payoutAddress} />
            </Panel>
          </FadeIn>
          <FadeIn delay={0.16}>
            <FirmRates settings={settings} />
          </FadeIn>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-pretty">
        Cashback is paid on approved purchases only. A purchase that is refunded, charged back or can&apos;t be matched
        to code NADXBT or my link is rejected. Rates can change until a purchase is paid.
      </p>
    </div>
  )
}

function StatusBreakdown({
  pending,
  approved,
  rejected,
  className,
}: {
  pending: number
  approved: number
  rejected: number
  className?: string
}) {
  const total = pending + approved + rejected
  const rows = [
    { label: "In review", n: pending, bar: "bg-warning" },
    { label: "Approved", n: approved, bar: "bg-success" },
    { label: "Rejected", n: rejected, bar: "bg-destructive" },
  ]
  return (
    <Panel icon={<ListIcon />} title="Purchases by status" hint={total ? `${total} sent in` : "None yet"} className={cn("flex-1 justify-between", className)}>
      <div className="flex h-2.5 w-full gap-1 overflow-hidden rounded-full bg-muted" role="img" aria-label="Purchases by status">
        {total
          ? rows.filter((r) => r.n).map((r) => <span key={r.label} className={cn("h-full rounded-full", r.bar)} style={{ flexGrow: r.n }} />)
          : null}
      </div>
      <ul className="grid grid-cols-3 gap-3">
        {rows.map((r) => (
          <li key={r.label} className="flex flex-col gap-0.5">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={cn("size-2 rounded-full", r.bar)} aria-hidden />
              {r.label}
            </span>
            <span className="text-xl font-semibold tracking-tight">{r.n}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function SectionNav() {
  const links = [
    { href: "#add", label: "Add" },
    { href: "#purchases", label: "Purchases" },
    { href: "#payout", label: "Wallet" },
    { href: "#rates", label: "Rates" },
  ]
  return (
    <nav aria-label="Sections" className="order-last flex w-full gap-1 overflow-x-auto rounded-full bg-muted p-1 sm:order-none sm:w-auto">
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          className="rounded-full px-3.5 py-1.5 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          {l.label}
        </a>
      ))}
    </nav>
  )
}

function FirmRates({ settings }: { settings: RateSettings }) {
  const list = [...firms]
    .sort((a, b) => a.priority - b.priority)
    .flatMap((firm) => {
      const rate = settings.firms[firmKey(firm.name)]
      return rate && (rate.firstBp || rate.repeatBp) ? [{ firm, rate }] : []
    })
  const rates = list.map((l) => l.rate.firstBp)
  const range = rates.length ? `${formatRate(Math.min(...rates))} to ${formatRate(Math.max(...rates))}` : ""
  return (
    <Panel id="rates" icon={<PercentIcon />} title="Rates by firm" action={range ? <Pill>{range}</Pill> : undefined}>
      <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto">
        {list.map(({ firm, rate }) => (
          <li key={firm.id} className="flex items-center gap-2.5 rounded-xl px-1.5 py-1.5">
            <FirmLogo firm={firm} className="size-7 rounded-md" />
            <span className="min-w-0 flex-1 truncate text-sm">{firm.name}</span>
            <span className="text-xs text-muted-foreground">
              {rate.firstBp === rate.repeatBp ? "every buy" : rate.repeatBp ? `then ${formatRate(rate.repeatBp)}` : "first buy"}
            </span>
            <Pill tone="accent">{formatRate(rate.firstBp)}</Pill>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

/** The buyer's most-bought firm + size combos, most used first, then most recent. */
function favoritesFrom(
  entries: { firm: string; accountSizeCents: number; purchaseDate: string; status: string }[],
): Favorite[] {
  const map = new Map<string, Favorite & { last: string }>()
  for (const e of entries) {
    if (!e.firm || e.status === "rejected") continue
    const key = `${e.firm.toLowerCase()}|${e.accountSizeCents}`
    const hit = map.get(key)
    if (hit) {
      hit.count += 1
      if (e.purchaseDate > hit.last) hit.last = e.purchaseDate
    } else map.set(key, { firm: e.firm, accountSizeCents: e.accountSizeCents, count: 1, last: e.purchaseDate })
  }
  return [...map.values()]
    .sort((a, b) => b.count - a.count || (a.last < b.last ? 1 : -1))
    .slice(0, 4)
    .map(({ firm, accountSizeCents, count }) => ({ firm, accountSizeCents, count }))
}

function HowItWorks() {
  const steps = [
    { icon: <ReceiptTextIcon />, title: "Buy with NADXBT", text: "Or through my link." },
    { icon: <ScanTextIcon />, title: "Add it here", text: "Firm, amount and the receipt." },
    { icon: <WalletIcon />, title: "Get cashback", text: "Once Nad approves it." },
  ]
  return (
    <ol className="grid gap-2 sm:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} className="surface-inset flex flex-col gap-1.5 rounded-2xl p-3">
          <span className="flex items-center gap-2 text-primary [&_svg]:size-4">
            {s.icon}
            <span className="font-mono text-[10px] text-muted-foreground">0{i + 1}</span>
          </span>
          <span className="text-sm leading-tight font-medium">{s.title}</span>
          <span className="text-xs text-muted-foreground">{s.text}</span>
        </li>
      ))}
    </ol>
  )
}

function SignOut() {
  return (
    <form action={buyerLogoutAction}>
      <button
        type="submit"
        className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <LogOutIcon className="size-3.5" aria-hidden /> Sign out
      </button>
    </form>
  )
}

function AwaitingApproval({ buyer }: { buyer: { name: string; status: "pending" | "active" | "disabled"; createdAt: string; approvedAt: string | null } }) {
  return (
    <FadeIn className="flex flex-col gap-6 pt-10 md:pt-14">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate font-mono text-xs font-medium text-primary">
          Private · {buyer.name}
        </p>
        <SignOut />
      </div>
      <h1 className="font-serif text-4xl tracking-tight text-balance md:text-5xl">
        You&apos;re almost in
      </h1>
      <div className="surface flex flex-col gap-5 rounded-3xl p-5 sm:p-6">
        <StatusTracker steps={accountTimeline(buyer)} />
        <p className="text-sm text-muted-foreground text-pretty">
          Nad checks new accounts by hand.{" "}
          {emailEnabled()
            ? "You'll get an email once it is approved. You can also sign in any time to check."
            : "Sign in with this email any time to see when it is approved."}{" "}
          After approval you can add receipts and follow each one here.
        </p>
      </div>
    </FadeIn>
  )
}

function StatCard({
  icon,
  label,
  cents,
  pill,
}: {
  icon: React.ReactNode
  label: string
  cents: number
  pill: React.ReactNode
}) {
  return (
    <div className="surface flex min-w-0 flex-col justify-between gap-3 rounded-2xl p-3 sm:gap-5 sm:p-5">
      <dt className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm [&_svg]:size-4">
        <span className="hidden size-8 place-items-center rounded-lg bg-muted sm:grid">{icon}</span>
        {label}
      </dt>
      <dd className="flex flex-col items-start gap-2">
        <CountUp
          cents={cents}
          className={cn(
            "font-semibold tracking-tight tabular-nums sm:text-3xl",
            // Three cards share a phone's width, so long amounts like $1,234.56 step down a size to fit.
            formatUsd(cents).length > 7 ? "text-base" : "text-xl",
          )}
        />
        {pill}
      </dd>
    </div>
  )
}

function BuyerSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-6 pt-10 md:pt-14" aria-busy="true">
      <div className="h-4 w-40 rounded bg-muted" />
      <div className="h-10 w-64 rounded bg-muted" />
      <div className="h-56 rounded-3xl bg-muted/60" />
      <div className="h-72 rounded-3xl bg-muted/60" />
    </div>
  )
}
