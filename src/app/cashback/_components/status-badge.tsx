import { Badge } from "@/components/ui/badge"
import type { EntryStatus } from "@/lib/cashback/rates"
import { cn } from "@/lib/utils"

const styles: Record<EntryStatus, string> = {
  pending: "border-amber-500/50 bg-amber-400/15 text-amber-700 dark:text-amber-300",
  approved: "border-emerald-500/50 bg-emerald-400/15 text-emerald-700 dark:text-emerald-300",
  rejected: "border-destructive/40 bg-destructive/10 text-destructive",
}

export function StatusBadge({ status, className }: { status: EntryStatus; className?: string }) {
  return (
    <Badge variant="outline" className={cn("capitalize", styles[status], className)}>
      {status}
    </Badge>
  )
}
