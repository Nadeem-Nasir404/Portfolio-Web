import { BadgePercentIcon, ScanTextIcon, ShieldCheckIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Container } from "@/components/container"

import { FadeIn } from "./motion"

const perks = [
  {
    icon: BadgePercentIcon,
    title: "Cashback on NADXBT purchases",
    text: "Buy a challenge with code NADXBT and get part of it back. Some firms pay on the first buy only.",
  },
  {
    icon: ScanTextIcon,
    title: "Add your receipt",
    text: "Upload a screenshot. Nad checks every purchase before it counts.",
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
            ? "grid items-center gap-10 pt-10 md:pt-16 lg:min-h-[calc(100dvh-15rem)] lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-20 lg:pt-8"
            : "flex flex-col gap-6 pt-10 md:pt-16"
        }
      >
        <FadeIn className="flex flex-col gap-8">
          <header className="flex flex-col gap-4">
            <p className="w-fit rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">{eyebrow}</p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">{title}</h1>
            {intro ? <p className="max-w-md text-muted-foreground text-pretty">{intro}</p> : null}
          </header>
          {showPerks ? (
            <ul className="hidden flex-col gap-5 lg:flex">
              {perks.map(({ icon: Icon, title: t, text }, i) => (
                <li key={t}>
                  <FadeIn delay={0.1 + i * 0.08} className="flex items-start gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-foreground">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="font-medium">{t}</span>
                      <span className="text-sm text-muted-foreground">{text}</span>
                    </span>
                  </FadeIn>
                </li>
              ))}
            </ul>
          ) : null}
        </FadeIn>

        <FadeIn delay={0.08} className="flex flex-col gap-4">
          <div className="surface rounded-2xl p-6 shadow-[0_30px_70px_-40px] shadow-black/40 sm:p-8">
            {children}
            {footer ? <div className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">{footer}</div> : null}
          </div>
          {showPerks ? (
            <ul className="mt-2 flex flex-col gap-2 lg:hidden">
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
