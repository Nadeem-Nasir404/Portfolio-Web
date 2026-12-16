import { CheckIcon, ClockIcon, LogOutIcon, ReceiptTextIcon, ScanTextIcon, WalletIcon } from "lucide-react"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { Container } from "@/components/container"
import { FirmLogo } from "@/components/firm-logo"
import { firms, liveOffer } from "@/content/site"
import { buyerLogoutAction } from "@/lib/cashback/buyer-actions"
import { buyerLedger, currentBuyer } from "@/lib/cashback/data"
import { formatDate, formatRate } from "@/lib/cashback/format"
import { firmKey, type RateSettings } from "@/lib/cashback/rates"
import { storageMode } from "@/lib/cashback/storage"
import { cn } from "@/lib/utils"

import { CountUp, FadeIn } from "./_components/motion"
import { PurchasesList } from "./purchases-list"
import { AddPurchase } from "./add-purchase"
import { PayoutForm } from "./payout-form"
import { EditProfile } from "./edit-profile"
import type { Favorite } from "./manual-form"

export default function BuyerPage() {
  return (
    <Container className="max-w-3xl pb-24">
      <Suspense fallback={<BuyerSkeleton />}>
        <BuyerView />
      </Suspense>
    </Container>
  )
}

async function BuyerView() {
  const buyer = await currentBuyer()
  if (!buyer) redirect("/cashback/login")
  if (buyer.status !== "active") return <AwaitingApproval name={buyer.name} />

  const { entries, summary, paidCents, settings } = await buyerLedger(buyer.id)
  const owed = summary.cashbackDueCents - paidCents
  const inReview = entries.filter((e) => e.status === "pending")
  const inReviewCents = inReview.reduce((sum, e) => sum + e.amountPaidCents, 0)
  const firstName = buyer.username ?? buyer.name.split(/\s+/)[0]

  return (
    <div className="flex flex-col gap-6">
      <FadeIn>
        <header className="flex flex-col gap-3 pt-10 md:pt-14">
          <div className="flex items-center justify-between gap-3">
            <EditProfile name={buyer.name} email={buyer.email} username={buyer.username} xHandle={buyer.xHandle} />
            <SignOut />
          </div>
          <h1 className="font-serif text-4xl tracking-tight text-balance md:text-5xl">Hey {firstName}</h1>
          <p className="max-w-xl text-muted-foreground text-pretty">
            Add each purchase made with code NADXBT or through my link. It counts once Nad approves it.
          </p>
        </header>
      </FadeIn>

      <FadeIn delay={0.06}>
        <section
          aria-label="Your totals"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/35 via-primary/10 to-transparent p-px shadow-[0_30px_80px_-45px] shadow-primary/60"
        >
          <div className="relative flex flex-col gap-6 rounded-[calc(1.5rem-1px)] bg-card p-5 backdrop-blur-xl sm:p-6 dark:bg-card/95">
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground">Owed to you</p>
                <CountUp
                  cents={owed}
                  className="font-serif text-5xl tracking-tight text-primary md:text-6xl dark:drop-shadow-[0_0_24px_var(--primary)]"
                />
              </div>
            </div>
            <dl className="relative grid grid-cols-3 gap-2 sm:gap-3">
              <MiniStat icon={<ClockIcon />} label="Pending" cents={inReviewCents} />
              <MiniStat icon={<ReceiptTextIcon />} label="Earned" cents={summary.cashbackDueCents} />
              <MiniStat icon={<WalletIcon />} label="Paid out" cents={paidCents} />
            </dl>
            {inReview.length > 0 ? (
              <p className="-mt-3 text-xs text-muted-foreground">
                {inReview.length} {inReview.length === 1 ? "purchase" : "purchases"} waiting for Nad. Pending shows what you
                paid, not the cashback.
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
      return rate && (rate.firstBp || rate.repeatBp) ? [{ firm, rate, offer: liveOffer(firm) }] : []
    })
  return (
    <section aria-labelledby="rates-heading" className="surface flex flex-col gap-4 rounded-3xl p-5 sm:p-6">
      <h2 id="rates-heading" className="font-serif text-xl">
        Your cashback by firm
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {list.map(({ firm, rate, offer }) => (
          <li key={firm.id} className="surface-inset flex items-center gap-3 rounded-2xl p-3">
            <FirmLogo firm={firm} className="size-10 rounded-lg" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-tight font-medium">{firm.name}</span>
              <span className="block text-xs text-muted-foreground">
                {rate.firstBp === rate.repeatBp
                  ? "Every purchase"
                  : rate.repeatBp
                    ? `First buy, then ${formatRate(rate.repeatBp)}`
                    : "First purchase only"}
              </span>
              {offer ? (
                <span className="mt-0.5 block text-xs text-primary">
                  Buy through my link with {offer.code}: {offer.percent}% off until {formatDate(offer.until)}
                  {offer.condition ? `, ${offer.condition}` : ""}
                </span>
              ) : null}
            </span>
            <span className="font-serif text-2xl text-primary">{formatRate(rate.firstBp)}</span>
          </li>
        ))}
      </ul>
    </section>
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
        className="flex min-h-9 items-center gap-1.5 rounded-full px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <LogOutIcon className="size-3.5" aria-hidden /> Sign out
      </button>
    </form>
  )
}

function AwaitingApproval({ name }: { name: string }) {
  const steps = [
    { label: "Account created", done: true },
    { label: "Nad approves it", done: false, active: true },
    { label: "Start adding receipts", done: false },
  ]
  return (
    <FadeIn className="flex flex-col gap-6 pt-10 md:pt-14">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate font-mono text-xs font-medium text-primary">
          Private · {name}
        </p>
        <SignOut />
      </div>
      <h1 className="font-serif text-4xl tracking-tight text-balance md:text-5xl">
        You&apos;re almost in
      </h1>
      <div className="surface flex flex-col gap-5 rounded-3xl p-5 sm:p-6">
        <ol className="flex flex-col gap-4">
          {steps.map((s) => (
            <li key={s.label} className="flex items-center gap-3">
              <span
                className={cn(
                  "relative flex size-8 shrink-0 items-center justify-center rounded-full border",
                  s.done && "border-primary bg-primary text-primary-foreground",
                  s.active && "border-primary text-primary",
                  !s.done && !s.active && "text-muted-foreground",
                )}
              >
                {s.done ? <CheckIcon className="size-4" /> : null}
                {s.active ? (
                  <>
                    <span className="absolute inset-0 animate-ping rounded-full border border-primary/60 motion-reduce:hidden" />
                    <ClockIcon className="size-4" />
                  </>
                ) : null}
              </span>
              <span className={cn("font-medium", !s.done && !s.active && "text-muted-foreground")}>{s.label}</span>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground text-pretty">
          Nad checks new accounts by hand. Once yours is approved, come back and sign in with the same email to add
          receipts and track your cashback.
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
