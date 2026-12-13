import type { ReactNode } from "react"

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children?: ReactNode
}) {
  return (
    <header className="flex max-w-3xl flex-col gap-4 pb-10 pt-12 md:pt-16">
      <p className="font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">
        {eyebrow}
      </p>
      <h1 className="text-gradient font-serif text-4xl tracking-tight text-balance md:text-6xl">
        {title}
      </h1>
      {children ? (
        <div className="max-w-2xl text-base text-muted-foreground text-pretty md:text-lg">
          {children}
        </div>
      ) : null}
    </header>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  as = "h2",
}: {
  eyebrow: string
  title: string
  children?: ReactNode
  as?: "h2" | "h3"
}) {
  const Title = as

  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <p className="font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">
        {eyebrow}
      </p>
      <Title className="font-serif text-3xl tracking-tight text-balance md:text-5xl">
        {title}
      </Title>
      {children ? (
        <p className="text-base text-muted-foreground text-pretty md:text-lg">
          {children}
        </p>
      ) : null}
    </div>
  )
}
