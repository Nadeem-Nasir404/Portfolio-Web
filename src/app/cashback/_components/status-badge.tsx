import { Badge } from "@/components/ui/badge"
import type { EntryStatus } from "@/lib/cashback/rates"
import { cn } from "@/lib/utils"

const styles: Record<EntryStatus, string> = {
  pending: "border-warning/50 bg-warning/15 text-warning",
  approved: "border-success/50 bg-success/15 text-success",
  rejected: "border-destructive/40 bg-destructive/10 text-destructive",
}

export function StatusBadge({ status, className }: { status: EntryStatus; className?: string }) {
  return (
    <Badge variant="outline" className={cn("capitalize", styles[status], className)}>
      {status}
    </Badge>
  )
}
