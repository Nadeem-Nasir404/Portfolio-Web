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
    <div aria-hidden className="bands relative overflow-hidden py-10 md:py-14">
      <div className="absolute -inset-x-8 top-1/2 -translate-y-1/2 rotate-3 bg-secondary py-3">
        <div className="marquee-track marquee-reverse flex w-max items-center font-serif text-2xl font-black text-muted-foreground uppercase md:text-4xl">
          {[...words, ...words, ...words, ...words].map((word, index) => (
            <span key={index} className="mr-12 whitespace-nowrap">
              {word}
            </span>
          ))}
        </div>
      </div>
      <div className="relative -mx-8 -rotate-2 bg-primary py-3 text-primary-foreground">
        <div className="marquee-track flex w-max items-center">
          {[...firms, ...firms].map((firm, index) => (
            <span key={index} className="mr-14 flex items-center gap-3 font-serif text-2xl font-black whitespace-nowrap uppercase md:text-4xl">
              <FirmLogo firm={firm} className="size-10 md:size-12" />
              {firm.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
