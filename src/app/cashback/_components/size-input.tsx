"use client"

import { useState } from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const SIZES = [
  { value: "25000", label: "25K" },
  { value: "50000", label: "50K" },
  { value: "100000", label: "100K" },
  { value: "150000", label: "150K" },
  { value: "200000", label: "200K" },
]

/** Account size field with one-tap quick picks. */
export function SizeInput({ id = "accountSize", defaultValue = "" }: { id?: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue)
  return (
    <div className="flex flex-col gap-2">
      <Input
        id={id}
        name="accountSize"
        required
        inputMode="decimal"
        autoComplete="off"
        placeholder="50000"
        className="h-11"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <div className="flex flex-wrap gap-1.5" aria-label="Quick account sizes">
        {SIZES.map((s) => {
          const active = value.replace(/[$,\s]/g, "") === s.value
          return (
            <button
              key={s.value}
              type="button"
              aria-pressed={active}
              onClick={() => setValue(s.value)}
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-xs transition-all",
                active
                  ? "border-primary bg-primary/15 text-primary shadow-[0_0_12px_-2px] shadow-primary/60"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground",
              )}
            >
              ${s.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
