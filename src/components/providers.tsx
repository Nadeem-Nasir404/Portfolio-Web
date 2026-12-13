"use client"

import { MotionConfig } from "framer-motion"
import { ThemeProvider } from "next-themes"
import type { ReactNode } from "react"

import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      forcedTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <TooltipProvider>
        <MotionConfig reducedMotion="user">
          <div className="flex min-h-svh flex-col">{children}</div>
          <Toaster />
        </MotionConfig>
      </TooltipProvider>
    </ThemeProvider>
  )
}
