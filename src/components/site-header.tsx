"use client"

import { FlaskConicalIcon, MenuIcon } from "lucide-react"
import { motion } from "framer-motion"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { ThemeToggle } from "@/components/theme-toggle"
import { DiscordIcon, discordButton } from "@/components/discord-icon"
import { links, nav, site } from "@/content/site"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()

  return (
    <>
      <div data-site-chrome className="h-[4.75rem]" aria-hidden />
      <header data-site-chrome className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-5">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full border bg-background px-2 shadow-lg backdrop-blur-xl sm:px-3 dark:bg-background/70">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span
              aria-hidden
              className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              <FlaskConicalIcon className="size-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-medium tracking-tight">{site.name}</span>
              <span className="hidden text-[10px] text-muted-foreground sm:block">
                {site.brand}
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="mx-auto hidden items-center gap-0.5 lg:flex">
            {nav.map((item) => {
              const current = isCurrent(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3 py-1.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    current ? "text-foreground" : "text-muted-foreground transition-colors hover:bg-foreground hover:text-background",
                  )}
                >
                  {current ? (
                    <motion.span
                      layoutId={reduce ? undefined : "nav-active"}
                      className="absolute inset-0 rounded-full bg-primary/15"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  <span className="relative">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <Button asChild variant="outline" className="hidden md:inline-flex">
              <a href={links.x} target="_blank" rel="noopener noreferrer">
                Follow on X
              </a>
            </Button>
            <Button asChild className={`hidden gap-2 px-4 sm:inline-flex ${discordButton}`}>
              <a href={links.discord} target="_blank" rel="noopener noreferrer">
                <DiscordIcon className="size-4" />
                Join Discord
              </a>
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open menu"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>{site.brand}</SheetTitle>
                  <SheetDescription>{site.name}</SheetDescription>
                </SheetHeader>
                <motion.nav
                  aria-label="Mobile"
                  className="flex flex-col gap-1 px-4"
                  initial={reduce ? false : "hidden"}
                  animate="show"
                  variants={{
                    hidden: {},
                    show: { transition: { staggerChildren: 0.04 } },
                  }}
                >
                  <MobileLink href="/" current={pathname === "/"} onNavigate={() => setOpen(false)} reduce={Boolean(reduce)}>
                    Home
                  </MobileLink>
                  {nav.map((item) => (
                    <MobileLink
                      key={item.href}
                      href={item.href}
                      current={isCurrent(pathname, item.href)}
                      onNavigate={() => setOpen(false)}
                      reduce={Boolean(reduce)}
                    >
                      {item.label}
                    </MobileLink>
                  ))}
                </motion.nav>
                <SheetFooter>
                  <Button asChild variant="outline">
                    <a href={links.x} target="_blank" rel="noopener noreferrer">
                      Follow on X
                    </a>
                  </Button>
                  <Button asChild className={`gap-2 ${discordButton}`}>
                    <a href={links.discord} target="_blank" rel="noopener noreferrer">
                      <DiscordIcon className="size-4" />
                      Join Discord
                    </a>
                  </Button>
                </SheetFooter>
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
  children,
}: {
  href: "/" | "/about" | "/deals" | "/compare" | "/tier-list" | "/lab" | "/contact" | "/cashback"
  current: boolean
  onNavigate: () => void
  reduce: boolean
  children: string
}) {
  return (
    <motion.div
      variants={
        reduce
          ? undefined
          : {
              hidden: { opacity: 0, x: 12 },
              show: { opacity: 1, x: 0 },
            }
      }
    >
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={current ? "page" : undefined}
        className={cn(
          "flex min-h-11 items-center rounded-lg px-2 text-base",
          current ? "bg-primary/15 text-foreground" : "text-muted-foreground",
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
