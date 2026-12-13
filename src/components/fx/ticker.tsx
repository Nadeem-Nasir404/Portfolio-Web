const words = [
  "Onchain perps",
  "NQ",
  "Gold",
  "Order flow",
  "Auction market theory",
  "VWAP",
  "The Alpha Lab",
  "Code NADXBT",
]

/** Slow scrolling keyword tape. Purely decorative. */
export function Ticker() {
  const row = [...words, ...words]
  return (
    <div
      aria-hidden
      className="relative overflow-hidden border-y border-primary/20 bg-primary/5 py-3 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
    >
      <div className="marquee-track flex w-max items-center gap-10 font-mono text-xs tracking-[0.3em] text-primary/80 uppercase">
        {[...row, ...row].map((word, index) => (
          <span key={`${word}-${index}`} className="flex items-center gap-10">
            {word}
            <span className="size-1.5 rotate-45 bg-chart-2 shadow-[0_0_8px_var(--chart-2)]" />
          </span>
        ))}
      </div>
    </div>
  )
}
