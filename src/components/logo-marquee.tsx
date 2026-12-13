import Link from "next/link"

import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"

export function LogoMarquee() {
  const row = [...firms, ...firms]

  return (
    <section aria-label="Partner firms" className="border-y py-4">
      <div className="overflow-hidden">
        <ul className="marquee-track flex w-max gap-3 px-3 motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:px-5">
          {row.map((firm, index) => {
            const clone = index >= firms.length
            return (
              <li key={`${firm.id}-${index}`} className={clone ? "motion-reduce:hidden" : undefined}>
                <LogoChip firm={firm} hidden={clone} />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function LogoChip({
  firm,
  hidden = false,
}: {
  firm: (typeof firms)[number]
  hidden?: boolean
}) {
  return (
    <Link
      href={`/deals#${firm.id}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className="flex items-center gap-2 rounded-full border bg-card py-1.5 pr-4 pl-1.5 text-sm whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <FirmLogo firm={firm} className="size-8 rounded-full" />
      <span>{firm.name}</span>
    </Link>
  )
}
