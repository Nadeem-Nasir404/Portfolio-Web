import { cn } from "@/lib/utils"

/**
 * Endless ticker strip. Pure CSS (see `marquee` keyframes in globals.css), so it
 * renders on the server and pauses on hover and for reduced motion.
 */
export function Marquee({
  items,
  className,
  reverse = false,
}: {
  items: readonly string[]
  className?: string
  reverse?: boolean
}) {
  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="marquee-track flex shrink-0 items-center gap-10 pr-10"
    >
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex items-center gap-10 font-mono text-sm tracking-[0.18em] whitespace-nowrap text-muted-foreground uppercase"
        >
          <span>{item}</span>
          <span aria-hidden className="size-1.5 rotate-45 bg-primary/70" />
        </li>
      ))}
    </ul>
  )

  return (
    <div
      className={cn(
        "group/marquee flex overflow-hidden mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]",
        reverse && "marquee-reverse",
        className,
      )}
    >
      {row(false)}
      {row(true)}
    </div>
  )
}
