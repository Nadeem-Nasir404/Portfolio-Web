import { ChevronDownIcon, ClockIcon, LogOutIcon, ReceiptTextIcon, ScanTextIcon, WalletIcon } from "lucide-react"
import { Suspense } from "react"

import { Container } from "@/components/container"
import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"
import { buyerLogoutAction } from "@/lib/cashback/buyer-actions"
import { buyerLedger, currentBuyer, getSettings } from "@/lib/cashback/data"
import { formatRate } from "@/lib/cashback/format"
import { firmKey, type RateSettings } from "@/lib/cashback/rates"
import { storageMode } from "@/lib/cashback/storage"
import { cn } from "@/lib/utils"

import { CashbackCelebrate } from "./_components/celebrate"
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
  const inReviewCents = inReview.reduce((sum, e) => sum + e.cashbackCents, 0)
  return (
    <div className="flex flex-col gap-6">
      <FadeIn>
        <header className="flex flex-col gap-3 pt-10 md:pt-14">
          <div className="flex items-center justify-between gap-3">
            <EditProfile name={buyer.name} email={buyer.email} username={buyer.username} xHandle={buyer.xHandle} />
            <SignOut />
          </div>
          <CashbackCelebrate
            events={[
              { id: `account-${buyer.id}` },
              ...entries.filter((e) => e.status === "approved").map((e) => ({ id: `approved-${e.id}` })),
              ...entries.filter((e) => e.paidAt).map((e) => ({ id: `paid-${e.id}` })),
            ]}
          />
          <h1 className="font-serif text-4xl tracking-tight text-balance md:text-5xl">Cashback earned</h1>
          <p className="max-w-xl text-muted-foreground text-pretty">
            Add each purchase made with code NADXBT or through my link. It counts once Nad approves it.
          </p>
        </header>
      </FadeIn>

      <div className="grid gap-6 lg:grid-cols-[23rem_minmax(0,1fr)] lg:items-start">
      <div className="flex flex-col gap-6 lg:sticky lg:top-24">
      <FadeIn delay={0.06}>
        <section
          aria-label="Your totals"
          className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/25 via-primary/10 to-sky-400/10 p-px shadow-[0_30px_80px_-40px] shadow-primary/70 backdrop-blur-xl"
        >
          <div className="relative flex flex-col gap-6 overflow-hidden rounded-[calc(1.5rem-1px)] bg-card/70 p-5 backdrop-blur-xl sm:p-6 dark:bg-card/60">
            <span aria-hidden className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-primary/30 blur-3xl" />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground">Approved so far</p>
                <CountUp
                  cents={summary.cashbackDueCents}
                  className="font-serif text-5xl tracking-tight text-primary md:text-6xl dark:drop-shadow-[0_0_24px_var(--primary)]"
                />
              </div>
            </div>
            <dl className="relative grid grid-cols-3 gap-2 sm:gap-3">
              <MiniStat icon={<ClockIcon />} label="Pending, est." cents={inReviewCents} />
              <MiniStat icon={<ReceiptTextIcon />} label="Still owed" cents={owed} />
              <MiniStat icon={<WalletIcon />} label="Paid" cents={paidCents} />
            </dl>
            {inReview.length > 0 ? (
              <p className="-mt-3 text-xs text-muted-foreground">
                {inReview.length} {inReview.length === 1 ? "purchase" : "purchases"} waiting for Nad. Pending shows what you
                would earn if approved.
              </p>
            ) : null}
            {!buyer.payoutAddress ? (
              <a href="#payout-heading" className="w-fit text-sm font-medium text-primary underline underline-offset-4">
                Add your payout wallet
              </a>
            ) : null}
          </div>
        </section>
      </FadeIn>

      <FadeIn delay={0.1}>
        <FirmRates settings={settings} />
      </FadeIn>
      </div>

      <div className="flex min-w-0 flex-col gap-6">

      <FadeIn delay={0.12}>
        <section aria-labelledby="submit-heading" className="surface flex flex-col gap-4 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="submit-heading" className="font-serif text-xl">
              Add purchases
            </h2>
            <p className="text-sm text-muted-foreground">
              Pick the firm, date and amount, then attach the receipt. One purchase at a time.
            </p>
          </div>
          {entries.length === 0 ? <HowItWorks /> : null}
          <AddPurchase buyerId={buyer.id} mode={storageMode()} favorites={favoritesFrom(entries)} />
        </section>
      </FadeIn>

      <FadeIn delay={0.18}>
        <section aria-labelledby="entries-heading" className="flex flex-col gap-3">
          <h2 id="entries-heading" className="font-serif text-xl">
            Your purchases
          </h2>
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
            }))}
          />
        </section>
      </FadeIn>

      <FadeIn delay={0.2}>
        <section aria-labelledby="payout-heading" className="surface flex flex-col gap-4 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="payout-heading" className="scroll-mt-28 font-serif text-xl">
              Payout wallet
            </h2>
            <p className="text-sm text-muted-foreground">
              {buyer.payoutAddress
                ? "Your cashback is sent here in USDT."
                : "Add where to send your USDT, so approved cashback can be paid."}
            </p>
          </div>
          <PayoutForm network={buyer.payoutNetwork} address={buyer.payoutAddress} />
        </section>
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
    <details className="surface group rounded-3xl px-5 py-1 sm:px-6">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <h2 id="rates-heading" className="font-serif text-lg">
          Rates by firm
        </h2>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          {range}
          <ChevronDownIcon className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </span>
      </summary>
      <ul className="grid gap-1.5 pt-1 pb-4 sm:grid-cols-2">
        {list.map(({ firm, rate }) => (
          <li key={firm.id} className="surface-inset flex items-center gap-2.5 rounded-xl px-2.5 py-2">
            <FirmLogo firm={firm} className="size-7 rounded-md" />
            <span className="min-w-0 flex-1 truncate text-sm">{firm.name}</span>
            <span className="text-xs text-muted-foreground">
              {rate.firstBp === rate.repeatBp ? "every buy" : rate.repeatBp ? `then ${formatRate(rate.repeatBp)}` : "first buy"}
            </span>
            <span className="w-9 text-right font-serif text-lg text-primary">{formatRate(rate.firstBp)}</span>
          </li>
        ))}
      </ul>
    </details>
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
          Nad checks new accounts by hand. Sign in with this email any time to see when it is approved. Nothing is emailed.
          After approval you can add receipts and follow each one here.
        </p>
      </div>
    </FadeIn>
  )
}

function MiniStat({
  icon,
  label,
  cents,
  accent,
}: {
  icon: React.ReactNode
  label: string
  cents: number
  accent?: boolean
}) {
  return (
    <div className="surface-inset flex min-w-0 flex-col gap-1 rounded-2xl p-3">
      <dt className="flex items-center gap-1.5 text-[11px] text-muted-foreground [&_svg]:size-3.5">
        {icon}
        <span className="truncate">{label}</span>
      </dt>
      <dd className={cn("truncate font-serif text-lg tracking-tight sm:text-xl", accent && "text-primary")}>
        <CountUp cents={cents} />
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
