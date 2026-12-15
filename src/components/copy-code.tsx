"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import { site } from "@/content/site"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function CopyCode({
  code = site.referralCode,
  className,
}: {
  code?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timeout)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success(`Copied ${code}`)
    } catch {
      toast.error("Couldn't copy. Select the code and copy it manually.")
    }
  }

  return (
    <div
      className={cn(
        "inline-flex max-w-full flex-wrap items-center gap-3 rounded-xl border border-primary/40 bg-primary/10 py-1.5 pr-1.5 pl-3 text-primary shadow-[0_0_22px_-8px_var(--primary)]",
        className,
      )}
    >
      <span className="text-[10px] font-medium">
        Use code
      </span>
      <span className="border-l border-dashed border-primary/40 pl-3 font-mono text-sm font-semibold tracking-[0.16em] select-all">
        {code}
      </span>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="min-h-9 min-w-[4.5rem]"
        onClick={copy}
        aria-label={copied ? `Copied code ${code}` : `Copy code ${code}`}
      >
        {copied ? (
          <CheckIcon data-icon="inline-start" />
        ) : (
          <CopyIcon data-icon="inline-start" />
        )}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  )
}
