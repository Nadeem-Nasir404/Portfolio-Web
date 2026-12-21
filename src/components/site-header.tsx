"use client"

import { FlaskConicalIcon, MenuIcon, XIcon } from "lucide-react"
import { motion } from "framer-motion"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { ThemeToggle } from "@/components/theme-toggle"
import { DiscordIcon } from "@/components/discord-icon"
import { cashbackLink, links, nav, site } from "@/content/site"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

function isCurrent(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
}

export function SiteHeader() {
  const pathname = usePathname()
  const [openPath, setOpenPath] = useState<string | null>(null)
  const open = openPath === pathname
  const [scrolled, setScrolled] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    document.documentElement.setAttribute("data-menu-open", "")
    return () => document.documentElement.removeAttribute("data-menu-open")
  }, [open])

  return (
    <>
      <div data-site-chrome className="h-[4.75rem]" aria-hidden />
      <header data-site-chrome className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-5">
        <div
          className={cn(
            "mx-auto flex max-w-6xl items-center gap-1.5 rounded-2xl border px-2 backdrop-blur-xl transition-[height,background-color,box-shadow] duration-300 sm:gap-2 sm:px-3",
            scrolled
              ? "h-14 bg-elevated shadow-md"
              : "h-14 bg-background/80 dark:bg-elevated",
          )}
        >
          <Link
            href="/"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-full py-1 pr-2 pl-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span
              aria-hidden
              className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              <FlaskConicalIcon className="size-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-medium tracking-tight">{site.name}</span>
              <span className="hidden text-[10px] text-muted-foreground xl:block">
                {site.brand}
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="mx-auto hidden items-center gap-0.5 rounded-full bg-muted p-1 lg:flex">
            {nav.filter((item) => item.href !== "/").map((item) => {
              const current = isCurrent(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "group relative rounded-full px-2.5 py-1.5 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 xl:px-3",
                    current ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {current ? (
                    <motion.span
                      layoutId={reduce ? undefined : "nav-active"}
                      className="absolute inset-0 rounded-full bg-card shadow-sm ring-1 ring-border"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : (
                    <span className="absolute inset-0 rounded-full bg-card/60 opacity-0 transition-opacity group-hover:opacity-100" />
                  )}
                  <span className="relative">{item.label}</span>
                </Link>
              )
            })}
            <Link
              href={cashbackLink.href}
              aria-current={isCurrent(pathname, cashbackLink.href) ? "page" : undefined}
              className={cn("rounded-full px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50", isCurrent(pathname, cashbackLink.href) ? "bg-card text-foreground shadow-sm ring-1 ring-border" : "text-primary hover:bg-card/60")}
            >
              {cashbackLink.label}
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <Button asChild variant="outline" className="hidden xl:inline-flex">
              <a href={links.x} target="_blank" rel="noopener noreferrer">
                Follow on X
              </a>
            </Button>
            <Button asChild className="hidden min-h-11 gap-2 px-4 sm:inline-flex">
              <a href={links.discord} target="_blank" rel="noopener noreferrer">
                <DiscordIcon className="size-4" />
                Join Discord
              </a>
            </Button>
            <Sheet open={open} onOpenChange={(next) => setOpenPath(next ? pathname : null)}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-11 lg:hidden"
                  aria-label="Open menu"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                showCloseButton={false}
                className="h-dvh w-full max-w-none gap-0 border-0 bg-background p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-none"
              >
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">
                  Site pages, theme, and Discord.
                </SheetDescription>
                <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-2">
                  <Link
                    href="/"
                    onClick={() => setOpenPath(null)}
                    className="flex min-h-11 items-center gap-2 rounded-full pr-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <FlaskConicalIcon className="size-4" />
                    </span>
                    <span className="text-sm font-medium">{site.name}</span>
                  </Link>
                  <Button type="button" variant="outline" size="icon" className="size-11" onClick={() => setOpenPath(null)}>
                    <span className="sr-only">Close</span>
                    <XIcon />
                  </Button>
                </div>
                <motion.nav
                  aria-label="Mobile"
                  className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 py-4"
                  initial={reduce ? false : "hidden"}
                  animate="show"
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045 } } }}
                >
                  {nav.filter((item) => item.href !== "/").map((item) => (
                    <MobileLink
                      key={item.href}
                      href={item.href}
                      current={isCurrent(pathname, item.href)}
                      onNavigate={() => setOpenPath(null)}
                      reduce={Boolean(reduce)}
                    >
                      {item.label}
                    </MobileLink>
                  ))}
                  <MobileLink
                    href={cashbackLink.href}
                    current={isCurrent(pathname, cashbackLink.href)}
                    onNavigate={() => setOpenPath(null)}
                    reduce={Boolean(reduce)}
                    highlight
                  >
                    {cashbackLink.label}
                  </MobileLink>
                </motion.nav>
                <div className="mt-auto flex flex-col gap-3 border-t px-4 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-muted-foreground">Theme</span>
                    <ThemeToggle />
                  </div>
                  <Button asChild variant="outline" className="min-h-11">
                    <a href={links.x} target="_blank" rel="noopener noreferrer">
                      Follow on X
                    </a>
                  </Button>
                  <Button asChild size="lg" className="min-h-12 gap-2 text-base">
                    <a href={links.discord} target="_blank" rel="noopener noreferrer">
                      <DiscordIcon className="size-5" />
                      Join Discord
                    </a>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  )
}

function MobileLink({
  href,
  current,
  onNavigate,
  reduce,
  highlight,
  children,
}: {
  href: (typeof nav)[number]["href"] | "/cashback"
  current: boolean
  onNavigate: () => void
  reduce: boolean
  highlight?: boolean
  children: string
}) {
  return (
    <motion.div
      variants={
        reduce
          ? undefined
          : { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }
      }
    >
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={current ? "page" : undefined}
        className={cn(
          "flex min-h-12 items-center rounded-2xl px-4 text-2xl font-medium tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          highlight && "mt-2 bg-primary/12 text-primary ring-1 ring-primary/30",
          !highlight && current && "bg-primary/15 text-foreground",
          !highlight && !current && "text-foreground/80",
        )}
      >
        {children}
      </Link>
    </motion.div>
  )
}

export function HeaderFallback() {
  return <div className="h-[4.75rem]" aria-hidden />
}
