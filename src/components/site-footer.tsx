import { FlaskConicalIcon } from "lucide-react"
import Link from "next/link"

import { Container } from "@/components/container"
import { DiscordIcon } from "@/components/discord-icon"
import { cashbackLink, disclaimer, links, nav, site } from "@/content/site"
import { Separator } from "@/components/ui/separator"

export function SiteFooter() {
  return (
    <footer data-site-chrome className="border-t">
      <Container className="flex flex-col gap-8 py-12">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <p className="flex items-center gap-1.5 font-medium">
              {site.name}
              <FlaskConicalIcon aria-hidden className="size-4 text-primary" />
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {site.legalName} · {site.brand}
            </p>
            <p className="text-sm text-muted-foreground">{site.tagline}</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-6 sm:grid-cols-1">
            <p className="col-span-2 text-xs font-medium text-muted-foreground sm:col-span-1">
              Explore
            </p>
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center text-sm text-foreground underline-offset-4 hover:underline"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={cashbackLink.href}
              className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              {cashbackLink.label}
            </Link>
          </nav>
          <div className="flex flex-col items-start">
            <p className="text-xs font-medium text-muted-foreground">
              Community
            </p>
            <a
              href={links.x}
              rel="me noopener noreferrer"
              target="_blank"
              className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline"
            >
              @{site.handle} on X
            </a>
            <a
              href={links.discord}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
            >
              <DiscordIcon className="size-4 text-discord" />
              Discord
            </a>
            <p className="font-mono text-sm tracking-[0.14em]">
              {site.referralCode}
            </p>
          </div>
        </div>
        <Separator />
        <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
          {disclaimer}
        </p>
        <p className="text-xs text-muted-foreground">
          © {site.year} {site.legalName}
          <Link href="/cashback/admin" className="ml-3 inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            Admin
          </Link>
        </p>
      </Container>
    </footer>
  )
}
