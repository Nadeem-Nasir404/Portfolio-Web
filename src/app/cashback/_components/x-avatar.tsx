"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/** The X profile picture for a handle, with initials while there is none. Not verified as theirs. */
export function XAvatar({ handle, name, className }: { handle: string | null; name: string; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null)
  const parts = name.trim().split(/\s+/)
  const img = useRef<HTMLImageElement>(null)
  // A load error can fire before hydration; check the finished image once mounted.
  useEffect(() => {
    const el = img.current
    if (el && handle && el.complete && el.naturalWidth === 0) setFailed(handle)
  }, [handle])
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/12 font-mono text-xs text-primary ring-1 ring-primary/30",
        className,
      )}
    >
      {handle && failed !== handle ? (
        // unavatar answers with the account's current picture; next/image would need it allow-listed and cached.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={img}
          src={`https://unavatar.io/x/${encodeURIComponent(handle)}?fallback=false`}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailed(handle)}
          className="size-full object-cover"
        />
      ) : (
        ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?"
      )}
    </span>
  )
}
