import Link from "next/link"

import { Container } from "@/components/container"
import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"
import { formatRate } from "@/lib/cashback/format"
import type { RateSettings } from "@/lib/cashback/rates"
import { firmKey } from "@/lib/cashback/rates"
import { buttonVariants } from "@/components/ui/button"

const steps = [
  { n: "01", title: "Create an account", text: "Nad approves it by hand before you can add a purchase." },
  { n: "02", title: "Buy with NADXBT", text: "Use the code or Nad's link at the firm." },
  { n: "03", title: "Add the receipt", text: "Upload the screenshot. Cashback shows here once it is approved." },
]

const faq = [
  { q: "Is this public?", a: "Yes. Anyone can create an account. Nad approves each one before receipts can be added." },
  { q: "When do I see cashback?", a: "After Nad approves the receipt. Paid cashback is marked on that purchase." },
  { q: "What do I need?", a: "The firm, the account size, the amount you paid and a screenshot of the receipt. The order ID helps but is optional." },
  { q: "How is it paid?", a: "In USDT to the wallet you add after sign-up, once Nad approves the purchase." },
]

export function CashbackExplainer({ settings }: { settings: RateSettings }) {
  const rows = firms.map((firm) => {
    const rate = settings.firms[firmKey(firm.name)]
    return { name: firm.name, logo: firm.logo ?? null, first: rate?.firstBp ?? 0, repeat: rate?.repeatBp ?? 0 }
  })
  return (
    <Container className="flex flex-col gap-10 pb-24 pt-10 md:pt-16">
      <header className="flex flex-col gap-3">
        <p className="font-mono text-xs font-medium text-primary">Cashback</p>
        <h1 className="max-w-xl font-serif text-5xl tracking-tight md:text-6xl">Get cashback on NADXBT purchases.</h1>
        <p className="max-w-xl text-muted-foreground">
          Create an account, buy with code NADXBT or Nad&apos;s link, then add the receipt. The rate depends on the firm.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/cashback/signup" className={buttonVariants({ size: "lg", className: "min-h-12 px-6" })}>
            Sign up
          </Link>
          <Link href="/cashback/login" className={buttonVariants({ size: "lg", variant: "outline", className: "min-h-12 px-6" })}>
            Log in
          </Link>
        </div>
      </header>
      <ol className="grid gap-2 md:grid-cols-3 md:gap-3">
        {steps.map((step) => (
          <li key={step.n} className="surface flex items-baseline gap-3 rounded-2xl px-4 py-3 md:flex-col md:items-start md:gap-2 md:rounded-3xl md:p-5">
            <span className="font-mono text-xs text-primary">{step.n}</span>
            <span className="flex flex-col gap-1 md:gap-2">
              <h2 className="text-base font-medium md:font-serif md:text-2xl md:font-normal">{step.title}</h2>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </span>
          </li>
        ))}
      </ol>
      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-3xl">Rates</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {rows.map((row) => (
            <li key={row.name} className="surface flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <span className="flex min-w-0 items-center gap-2.5 font-medium">
                <FirmLogo firm={row} className="size-8 shrink-0 rounded-lg text-[10px]" />
                <span className="leading-tight [overflow-wrap:anywhere]">{row.name}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end text-right leading-tight">
                <span className="font-medium">{formatRate(row.first)}</span>
                <span className="text-xs text-muted-foreground">
                  {row.first === row.repeat ? "every buy" : row.repeat ? `first, then ${formatRate(row.repeat)}` : "first buy only"}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-3xl">FAQ</h2>
        {faq.map((item) => (
          <div key={item.q} className="surface rounded-2xl p-4">
            <h3 className="font-medium">{item.q}</h3>
            <p className="text-sm text-muted-foreground">{item.a}</p>
          </div>
        ))}
      </section>
    </Container>
  )
}
