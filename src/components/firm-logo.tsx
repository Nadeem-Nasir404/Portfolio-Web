import type { Firm } from "@/content/site"
import Image from "next/image"

import { cn } from "@/lib/utils"

export function firmMonogram(name: string) {
  const letters = name.replace(/[^A-Za-z0-9]/g, "")
  return letters.slice(0, 2).toUpperCase()
}

export function FirmLogo({
  firm,
  className,
}: {
  firm: Pick<Firm, "name" | "logo">
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-logo-plate text-logo-foreground",
        className,
      )}
    >
      {firm.logo ? (
        <Image
          src={firm.logo}
          alt=""
          width={96}
          height={96}
          className="size-full object-contain p-1"
        />
      ) : (
        <span className="font-mono text-sm font-semibold">
          {firmMonogram(firm.name)}
        </span>
      )}
    </span>
  )
}

