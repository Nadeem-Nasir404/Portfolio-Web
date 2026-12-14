import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"
import { cn } from "@/lib/utils"

/** Small logo for a stored firm name. Unknown firms get a monogram. */
export function FirmMark({ name, className }: { name: string; className?: string }) {
  const key = name.trim().toLowerCase()
  const known = firms.find((f) => f.name.toLowerCase() === key)
  return <FirmLogo firm={{ name, logo: known?.logo ?? null }} className={cn("size-9 rounded-lg text-xs", className)} />
}
