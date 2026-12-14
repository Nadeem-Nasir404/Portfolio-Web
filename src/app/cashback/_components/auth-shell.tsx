import { BadgePercentIcon, ScanTextIcon, ShieldCheckIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Container } from "@/components/container"

import { FadeIn } from "./motion"

const perks = [
  {
    icon: BadgePercentIcon,
    title: "Cashback on every purchase",
    text: "Buy a challenge with code NADXBT and get part of it back.",
  },
  {
    icon: ScanTextIcon,
    title: "Drop a receipt, that's it",
    text: "We read the firm, size and price from your screenshot.",
  },
  { icon: ShieldCheckIcon, title: "Private by design", text: "Your receipts are only visible to you and Nad." },
]

export function AuthShell({
  eyebrow,
  title,
  intro,
  children,
  footer,
  showPerks = true,
}: {
  eyebrow: string
  title: string
  intro?: ReactNode
  children: ReactNode
  footer?: ReactNode
  showPerks?: boolean
}) {
  return (
    <Container className={showPerks ? "max-w-5xl pb-24" : "max-w-md pb-24"}>
      <div
        className={
          showPerks
            ? "grid items-start gap-8 pt-10 md:pt-16 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-14"
            : "flex flex-col gap-6 pt-10 md:pt-16"
        }
      >
        <FadeIn className="flex flex-col gap-6">
          <header className="flex flex-col gap-3">
            <p className="font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">{eyebrow}</p>
            <h1 className="text-gradient font-serif text-4xl tracking-tight text-balance md:text-5xl">{title}</h1>
            {intro ? <p className="max-w-md text-muted-foreground text-pretty">{intro}</p> : null}
          </header>
          {showPerks ? (
            <ul className="hidden flex-col gap-3 lg:flex">
              {perks.map(({ icon: Icon, title: t, text }, i) => (
                <FadeIn key={t} delay={0.1 + i * 0.08}>
                  <li className="surface flex items-start gap-3 rounded-2xl p-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/25">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="font-medium">{t}</span>
                      <span className="text-sm text-muted-foreground">{text}</span>
                    </span>
                  </li>
                </FadeIn>
              ))}
            </ul>
          ) : null}
        </FadeIn>

        <FadeIn delay={0.08} className="flex flex-col gap-4">
          <div className="relative rounded-3xl bg-gradient-to-b from-primary/40 via-primary/10 to-transparent p-px shadow-[0_30px_80px_-40px] shadow-primary/50">
            <div className="rounded-[calc(1.5rem-1px)] bg-card/95 p-5 backdrop-blur-xl sm:p-6">{children}</div>
          </div>
          {footer ? <div className="text-center text-sm text-muted-foreground">{footer}</div> : null}
          {showPerks ? (
            <ul className="flex flex-wrap justify-center gap-2 lg:hidden">
              {perks.map(({ icon: Icon, title: t }) => (
                <li
                  key={t}
                  className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground"
                >
                  <Icon className="size-3.5 text-primary" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          ) : null}
        </FadeIn>
      </div>
    </Container>
  )
}

export function AuthSkeleton() {
  return (
    <Container className="max-w-md pb-24">
      <div className="flex animate-pulse flex-col gap-6 pt-10 md:pt-16" aria-busy="true">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-10 w-48 rounded bg-muted" />
        <div className="h-72 rounded-3xl bg-muted/60" />
      </div>
    </Container>
  )
}
