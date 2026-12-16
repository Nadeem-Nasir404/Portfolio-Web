"use client"

import { FlaskConicalIcon, MenuIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { DiscordIcon } from "@/components/discord-icon"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cashbackLink, links, nav, site } from "@/content/site"
import { cn } from "@/lib/utils"

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
}

const itemClass =
  "flex min-h-11 items-center rounded-lg px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {nav.map((item) => {
        const current = isCurrent(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={current ? "page" : undefined}
            className={cn(itemClass, current ? "bg-primary/15 font-medium text-primary" : "text-foreground/80 hover:bg-muted")}
          >
            {item.label}
          </Link>
        )
      })}
      <Link
        href={cashbackLink.href}
        onClick={onNavigate}
        aria-current={isCurrent(pathname, cashbackLink.href) ? "page" : undefined}
        className={cn(itemClass, "mt-2 bg-primary text-primary-foreground hover:bg-primary/90")}
      >
        {cashbackLink.label}
      </Link>
    </>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    document.documentElement.setAttribute("data-menu-open", "")
    return () => document.documentElement.removeAttribute("data-menu-open")
  }, [open])

  return (
    <>
      <aside data-site-chrome className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col gap-4 border-r bg-background p-4 lg:flex">
        <Link href="/" className="flex min-h-11 items-center gap-2 rounded-lg px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <span aria-hidden className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FlaskConicalIcon className="size-4" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{site.name}</span>
            <span className="block text-[11px] text-muted-foreground">{site.brand}</span>
          </span>
        </Link>
        <nav aria-label="Primary" className="flex flex-1 flex-col gap-1">
          <NavLinks pathname={pathname} />
        </nav>
        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          <Button asChild size="sm" className="min-h-11 flex-1">
            <a href={links.discord} target="_blank" rel="noopener noreferrer">
              <DiscordIcon className="size-4" /> Discord
            </a>
          </Button>
        </div>
      </aside>
      <header data-site-chrome className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-background/95 px-3 backdrop-blur lg:hidden">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <FlaskConicalIcon className="size-4 text-primary" />
          {site.name}
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" size="icon" aria-label="Open menu" className="size-11">
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <SheetTitle>{site.name}</SheetTitle>
              <SheetDescription className="sr-only">Site sections</SheetDescription>
              <nav aria-label="Primary" className="mt-6 flex flex-col gap-1">
                <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </>
  )
}

export function HeaderFallback() {
  return <div data-site-chrome className="h-14 lg:hidden" aria-hidden />
}
