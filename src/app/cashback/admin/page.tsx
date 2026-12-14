import { ClockIcon, DownloadIcon, InboxIcon, LogOutIcon, ReceiptTextIcon, UserPlusIcon, WalletIcon } from "lucide-react"
import { Suspense } from "react"

import { Container } from "@/components/container"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { adminLoginAction, adminLogoutAction } from "@/lib/cashback/admin-actions"
import { isAdmin } from "@/lib/cashback/auth"
import { adminLedger } from "@/lib/cashback/data"
import { cn } from "@/lib/utils"

import { AuthForm } from "../_components/auth-form"
import { AuthShell, AuthSkeleton } from "../_components/auth-shell"
import { CountUp, FadeIn } from "../_components/motion"
import { BuyersPanel } from "./buyers-panel"
import { EntriesPanel } from "./entries-panel"
import { SettingsForm } from "./settings-form"

export default function AdminPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <AdminGate />
    </Suspense>
  )
}

async function AdminGate() {
  if (!(await isAdmin())) {
    return (
      <AuthShell
        eyebrow="Private"
        title="Admin"
        intro="Review receipts, approve buyers and track payouts."
        showPerks={false}
      >
        <AuthForm
          action={adminLoginAction}
          submitLabel="Sign in"
          fields={[{ name: "password", label: "Password", type: "password", autoComplete: "current-password" }]}
        />
      </AuthShell>
    )
  }
  return <Dashboard />
}

async function Dashboard() {
  const { entries, buyers, totals, settings } = await adminLedger()

  let approvedCents = 0
  let dueCents = 0
  let paidCents = 0
  for (const t of totals.values()) {
    approvedCents += t.approvedTotalCents
    dueCents += t.cashbackDueCents
    paidCents += t.paidCents
  }
  const pendingEntries = entries.filter((e) => e.status === "pending").length
  const pendingBuyers = buyers.filter((b) => b.status === "pending").length

  return (
    <Container className="pb-24">
      <div className="flex flex-col gap-8 pt-10 md:pt-14">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">Private</p>
            <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Cashback admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <a href="/cashback/admin/export" className={buttonVariants({ variant: "outline", size: "lg" })}>
              <DownloadIcon aria-hidden /> Export CSV
            </a>
            <form action={adminLogoutAction}>
              <button type="submit" className={buttonVariants({ variant: "ghost", size: "lg" })}>
                <LogOutIcon aria-hidden /> Sign out
              </button>
            </form>
          </div>
        </header>

        <FadeIn>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat icon={<InboxIcon />} label="Entries to review" accent={pendingEntries > 0} wide>
              {pendingEntries}
            </Stat>
            <Stat icon={<UserPlusIcon />} label="Accounts to approve" accent={pendingBuyers > 0}>
              {pendingBuyers}
            </Stat>
            <Stat icon={<ReceiptTextIcon />} label="Approved purchases">
              <CountUp cents={approvedCents} />
            </Stat>
            <Stat icon={<ClockIcon />} label="Cashback owed" accent={dueCents - paidCents > 0}>
              <CountUp cents={dueCents - paidCents} />
            </Stat>
            <Stat icon={<WalletIcon />} label="Cashback paid">
              <CountUp cents={paidCents} />
            </Stat>
          </dl>
        </FadeIn>

        <section aria-labelledby="entries-heading" className="flex flex-col gap-4">
          <h2 id="entries-heading" className="font-serif text-2xl">
            Entries
          </h2>
          <EntriesPanel entries={entries} />
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr] [&>*]:min-w-0">
          <section aria-labelledby="buyers-heading" className="flex flex-col gap-4">
            <h2 id="buyers-heading" className="font-serif text-2xl">
              Buyers
            </h2>
            <BuyersPanel
              buyers={buyers.map((b) => {
                const t = totals.get(b.id)
                return {
                  ...b,
                  approvedCents: t?.approvedTotalCents ?? 0,
                  dueCents: t?.cashbackDueCents ?? 0,
                  paidCents: t?.paidCents ?? 0,
                }
              })}
            />
          </section>
          <section aria-labelledby="settings-heading" className="flex flex-col gap-4">
            <h2 id="settings-heading" className="font-serif text-2xl">
              Rates
            </h2>
            <Card>
              <CardHeader>
                <CardTitle>Rates and threshold</CardTitle>
                <CardDescription>
                  Each unpaid entry&apos;s rate is recalculated from these values and the buyer&apos;s approved
                  purchases dated before it. Paid entries don&apos;t change.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SettingsForm
                  baseRate={settings.baseRateBp / 100}
                  upgradedRate={settings.upgradedRateBp / 100}
                  threshold={settings.thresholdCents / 100}
                />
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </Container>
  )
}

function Stat({
  icon,
  label,
  accent,
  wide,
  children,
}: {
  icon: React.ReactNode
  label: string
  accent?: boolean
  wide?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "surface relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-2xl p-4",
        wide && "col-span-2 md:col-span-1",
        accent && "border-primary/40 shadow-[0_0_30px_-12px] shadow-primary/60",
      )}
    >
      <dt className="flex items-center gap-2 text-xs text-muted-foreground">
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-lg bg-muted/60 [&_svg]:size-3.5",
            accent && "bg-primary/15 text-primary",
          )}
        >
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </dt>
      <dd className={cn("truncate font-serif text-2xl tracking-tight", accent && "text-primary")}>{children}</dd>
    </div>
  )
}
