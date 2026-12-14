import { FirmMark } from "./_components/firm-mark"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { Container } from "@/components/container"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { buyerLogoutAction } from "@/lib/cashback/buyer-actions"
import { buyerLedger, currentBuyer } from "@/lib/cashback/data"
import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
import { storageMode } from "@/lib/cashback/storage"

import { ProgressMeter } from "./_components/progress-meter"
import { StatusBadge } from "./_components/status-badge"
import { SubmitForm } from "./submit-form"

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
  const pending = entries.filter((e) => e.status === "pending").length

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 pt-10 md:pt-14">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">
            Private · {buyer.name}
          </p>
          <SignOut />
        </div>
        <h1 className="text-gradient font-serif text-4xl tracking-tight text-balance md:text-5xl">Your cashback</h1>
        <p className="max-w-xl text-muted-foreground text-pretty">
          Upload each purchase made with code NADXBT. It counts toward your cashback once it&apos;s approved.
        </p>
      </header>

      <Card>
        <CardContent className="flex flex-col gap-5">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Approved purchases" value={formatUsd(summary.approvedTotalCents)} />
            <Stat label="Cashback earned" value={formatUsd(summary.cashbackDueCents)} accent />
            <Stat label="Paid out" value={formatUsd(paidCents)} />
            <Stat label="Still owed" value={formatUsd(owed)} />
          </dl>
          <ProgressMeter summary={summary} settings={settings} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="font-serif text-xl">Submit a purchase</h2>
          </CardTitle>
          <CardDescription>One receipt per purchase. Drop it in and we fill in the details for you.</CardDescription>
        </CardHeader>
        <CardContent>
          <SubmitForm buyerId={buyer.id} mode={storageMode()} />
        </CardContent>
      </Card>

      <section aria-labelledby="entries-heading" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="entries-heading" className="font-serif text-xl">
            Your purchases
          </h2>
          <p className="text-xs text-muted-foreground">
            {entries.length} total{pending ? ` · ${pending} pending` : ""}
          </p>
        </div>
        {entries.length === 0 ? (
          <Card>
            <CardContent className="text-sm text-muted-foreground">
              Nothing yet. Your first receipt will show up here as pending.
            </CardContent>
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {entries.map((e) => (
              <li key={e.id}>
                <Card size="sm">
                  <CardContent className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
                    <div className="flex min-w-0 items-start gap-3">
                      {e.firm ? <FirmMark name={e.firm} /> : null}
                      <div className="min-w-0">
                        <p className="truncate font-medium">{e.firm || "Firm being checked"}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(e.purchaseDate)}
                          {e.accountSizeCents > 0 ? ` · ${formatUsd(e.accountSizeCents)} account` : ""}
                          {e.orderId ? (
                            <>
                              {" · "}
                              <span className="font-mono">#{e.orderId}</span>
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={e.status} className="self-start" />
                    <p className="text-sm">
                      {e.amountPaidCents > 0 ? (
                        <>
                          Paid <span className="font-medium">{formatUsd(e.amountPaidCents)}</span>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">Amount being checked</span>
                      )}
                    </p>
                    <p className="text-right text-sm">
                      {e.status === "approved" ? (
                        <>
                          <span className="font-medium text-primary">{formatUsd(e.cashbackCents)}</span>{" "}
                          <span className="text-xs text-muted-foreground">at {formatRate(e.rateBp)}</span>
                        </>
                      ) : e.status === "pending" ? (
                        <span className="text-xs text-muted-foreground">Waiting for review</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not eligible</span>
                      )}
                    </p>
                    <div className="col-span-2 flex items-center justify-between gap-3 pt-1 text-xs">
                      <a
                        href={`/cashback/receipt/${e.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline-offset-4 hover:underline"
                      >
                        View receipt
                      </a>
                      {e.paidAt ? <span className="text-primary">Cashback paid</span> : null}
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-xs text-muted-foreground text-pretty">
        Cashback is paid on approved purchases only. A purchase that is refunded, charged back or can&apos;t be matched
        to code NADXBT is rejected. Rates can change; the rate shown for each purchase is based on your approved
        purchases dated before it.
      </p>
    </div>
  )
}

function SignOut() {
  return (
    <form action={buyerLogoutAction}>
      <button
        type="submit"
        className="min-h-9 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Sign out
      </button>
    </form>
  )
}

function AwaitingApproval({ name }: { name: string }) {
  return (
    <div className="flex flex-col gap-6 pt-10 md:pt-14">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">
          Private · {name}
        </p>
        <SignOut />
      </div>
      <h1 className="text-gradient font-serif text-4xl tracking-tight text-balance md:text-5xl">Account created</h1>
      <Card>
        <CardContent className="flex flex-col gap-2 text-pretty">
          <p className="font-medium">Waiting for approval</p>
          <p className="text-sm text-muted-foreground">
            Nad checks new accounts by hand. Once yours is approved, this page lets you upload receipts and track your
            cashback. Come back and sign in with the same email.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`font-serif text-xl tracking-tight md:text-2xl ${accent ? "text-primary" : ""}`}>{value}</dd>
    </div>
  )
}

function BuyerSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-6 pt-10 md:pt-14" aria-busy="true">
      <div className="h-4 w-40 rounded bg-muted" />
      <div className="h-10 w-64 rounded bg-muted" />
      <div className="h-40 rounded-2xl bg-muted/60" />
      <div className="h-96 rounded-2xl bg-muted/60" />
    </div>
  )
}
