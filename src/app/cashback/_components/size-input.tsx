"use client"

import { useState } from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const SIZES = [
  { value: "5000", label: "5K" },
  { value: "10000", label: "10K" },
  { value: "25000", label: "25K" },
  { value: "50000", label: "50K" },
  { value: "100000", label: "100K" },
  { value: "150000", label: "150K" },
  { value: "200000", label: "200K" },
]

/**
 * Account size field with one-tap quick picks. Uncontrolled by default; pass `value` and
 * `onValueChange` to drive it from the parent, for example when a receipt scan fills it in.
 */
export function SizeInput({
  id = "accountSize",
  defaultValue = "",
  value: controlled,
  onValueChange,
}: {
  id?: string
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
}) {
  const [own, setOwn] = useState(defaultValue)
  const value = controlled ?? own
  const setValue = (next: string) => {
    setOwn(next)
    onValueChange?.(next)
  }
  return (
    <div className="flex flex-col gap-2">
      <div role="group" className="flex flex-wrap gap-2" aria-label="Quick account sizes">
        {SIZES.map((s) => {
          const active = value.replace(/[$,\s]/g, "") === s.value
          return (
            <button
              key={s.value}
              type="button"
              aria-pressed={active}
              onClick={() => setValue(s.value)}
              className={cn(
                "min-h-10 rounded-xl border px-3.5 font-mono text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground",
              )}
            >
              ${s.label}
            </button>
          )
        })}
      </div>
      <label htmlFor={id} className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="shrink-0">Other size, $</span>
        <Input
          id={id}
          name="accountSize"
          required
          inputMode="decimal"
          autoComplete="off"
          placeholder="50000"
          className="h-10 max-w-40"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        </label>
    </div>
  )
}
