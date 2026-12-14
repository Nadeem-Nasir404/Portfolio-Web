import type { ReactNode } from "react"

import { Container } from "@/components/container"
import { Card, CardContent } from "@/components/ui/card"

export function AuthShell({
  eyebrow,
  title,
  intro,
  children,
  footer,
}: {
  eyebrow: string
  title: string
  intro?: ReactNode
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <Container className="max-w-md pb-24">
      <div className="flex flex-col gap-6 pt-10 md:pt-16">
        <header className="flex flex-col gap-3">
          <p className="font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">{eyebrow}</p>
          <h1 className="text-gradient font-serif text-4xl tracking-tight text-balance">{title}</h1>
          {intro ? <p className="text-muted-foreground text-pretty">{intro}</p> : null}
        </header>
        <Card>
          <CardContent>{children}</CardContent>
        </Card>
        {footer ? <div className="text-sm text-muted-foreground">{footer}</div> : null}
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
        <div className="h-72 rounded-2xl bg-muted/60" />
      </div>
    </Container>
  )
}
