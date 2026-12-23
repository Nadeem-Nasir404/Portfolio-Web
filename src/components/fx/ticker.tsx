import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"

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

/** Two crossing tilted tapes: firms in front, keywords behind. Decorative; hover pauses them. */
export function Ticker() {
  return (
    <div aria-hidden className="bands relative overflow-hidden py-6 md:py-14">
      <div className="relative mb-2 -rotate-1 bg-secondary py-2.5 md:absolute md:inset-x-[-2rem] md:top-1/2 md:mb-0 md:-translate-y-1/2 md:rotate-3 md:py-3">
        <div className="marquee-track marquee-reverse flex w-max items-center font-display text-lg font-black text-muted-foreground uppercase sm:text-2xl md:text-4xl">
          {[...words, ...words, ...words, ...words].map((word, index) => (
            <span key={index} className="mr-8 whitespace-nowrap sm:mr-12">
              {word}
            </span>
          ))}
        </div>
      </div>
      <div className="relative rotate-1 bg-primary py-2.5 text-primary-foreground md:-mx-8 md:rotate-0 md:-rotate-2 md:py-3">
        <div className="marquee-track flex w-max items-center">
          {[...firms, ...firms].map((firm, index) => (
            <span key={`${firm.id}-${index}`} className="mr-8 flex items-center gap-2 font-display text-lg font-black whitespace-nowrap uppercase sm:mr-14 sm:gap-3 sm:text-2xl md:text-4xl">
              <FirmLogo firm={firm} className="size-8 sm:size-10 md:size-12" />
              {firm.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
