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
        "inline-flex min-h-12 max-w-full flex-nowrap items-center gap-2 rounded-xl border border-border bg-muted/60 py-1.5 pr-1.5 pl-3 text-foreground",
        className,
      )}
    >
      <span className="text-xs font-medium text-muted-foreground">
        Use code
      </span>
      <span className="min-w-0 truncate border-l border-dashed border-border pl-3 font-mono text-sm font-semibold tracking-[0.14em] select-all">
        {code}
      </span>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="ml-auto min-h-11 min-w-[4.75rem] shrink-0"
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
