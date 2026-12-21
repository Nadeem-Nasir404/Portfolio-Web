"use client"

import { motion, useReducedMotion } from "framer-motion"
import { CheckIcon, XIcon } from "lucide-react"

import type { TimelineStep } from "@/lib/cashback/timeline"
import { cn } from "@/lib/utils"

export function StatusTracker({ steps, horizontal = false }: { steps: TimelineStep[]; horizontal?: boolean }) {
  const reduce = useReducedMotion()
  if (horizontal) {
    return (
      <ol className="grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, i) => (
          <li key={step.id} className="relative flex flex-col items-center gap-1.5 text-center">
            {i > 0 ? (
              <span
                aria-hidden
                className={cn("absolute top-[7px] right-1/2 h-0.5 w-full", steps[i - 1].state === "done" ? "bg-primary" : "bg-border")}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 grid size-4 place-items-center rounded-full border bg-background text-primary-foreground",
                step.state === "done" && "border-primary bg-primary",
                step.state === "current" && "border-primary",
                step.state === "rejected" && "border-destructive bg-destructive text-white",
                step.state === "current" && !reduce && "animate-pulse",
              )}
            >
              {step.state === "done" ? <CheckIcon className="size-2.5" strokeWidth={3} aria-hidden /> : null}
              {step.state === "rejected" ? <XIcon className="size-2.5" strokeWidth={3} aria-hidden /> : null}
            </span>
            <span className={cn("text-[11px] leading-tight", step.state === "current" || step.state === "done" ? "font-medium" : "text-muted-foreground")}>
              {step.label}
            </span>
            {step.at && step.state !== "current" ? (
              <span className="text-[10px] leading-none text-muted-foreground tabular-nums">
                {new Date(step.at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    )
  }
  const done = steps.filter((s) => s.state === "done").length
  const width = steps.length > 1 ? `${(done / (steps.length - 1)) * 100}%` : "0%"
  return (
    <ol className="relative flex flex-col gap-3">
      <span aria-hidden className="absolute top-3 bottom-3 left-[15px] w-0.5 bg-border" />
      <motion.span
        aria-hidden
        className="absolute top-3 left-[15px] w-0.5 origin-top bg-primary"
        initial={false}
        animate={{ height: reduce ? width : width }}
      />
      {steps.map((step) => (
        <li key={step.id} className="relative flex items-start gap-3 pl-1">
          <span
            className={cn(
              "relative z-10 mt-0.5 size-8 shrink-0 rounded-full border bg-background",
              step.state === "done" && "border-primary bg-primary",
              step.state === "current" && "border-primary",
              step.state === "rejected" && "border-destructive bg-destructive/15",
              step.state === "current" && !reduce && "animate-pulse",
            )}
          />
          <span>
            <span className="block text-sm font-medium">{step.label}</span>
            {step.at ? <span className="block text-xs text-muted-foreground">{new Date(step.at).toLocaleDateString()}</span> : null}
            {step.detail ? <span className="block text-sm text-destructive">{step.detail}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  )
}
