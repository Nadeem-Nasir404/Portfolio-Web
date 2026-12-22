import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"

/** Quiet firm strip under the hero. Decorative; hover pauses the motion. */
export function Ticker() {
  return (
    <div aria-hidden className="bands overflow-hidden border-b py-4">
      <div className="marquee-track flex w-max items-center">
        {[...firms, ...firms].map((firm, index) => (
          <span key={index} className="mr-8 flex items-center gap-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground">
            <FirmLogo firm={firm} className="size-7 rounded-md" />
            {firm.name}
          </span>
        ))}
      </div>
    </div>
  )
}
