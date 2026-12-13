"use client"

import { MotionConfig } from "framer-motion"
import { ThemeProvider } from "next-themes"
import type { ReactNode } from "react"

import { CursorGlow } from "@/components/fx/cursor-glow"
import { ParticlesBg } from "@/components/fx/particles-bg"
import { ScrollProgress } from "@/components/fx/scroll-progress"
import { SmoothScroll } from "@/components/fx/smooth-scroll"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      storageKey="nadxbt-theme-v2"
      disableTransitionOnChange
    >
      <TooltipProvider>
        <MotionConfig reducedMotion="user">
          <ParticlesBg />
          <CursorGlow />
          <ScrollProgress />
          <SmoothScroll />
          <div className="relative z-10 flex min-h-svh flex-col">{children}</div>
          <Toaster />
        </MotionConfig>
      </TooltipProvider>
    </ThemeProvider>
  )
}
