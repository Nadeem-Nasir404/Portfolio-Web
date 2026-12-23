import { Container } from "@/components/container"
import { FirmLogo } from "@/components/firm-logo"
import { PageHeader } from "@/components/page-header"
import changes from "@/content/firm-changelog.json"
import { firms } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Offer and rule changes",
  description: "Before and after for prices, codes, discounts, and rule fields, taken from the firm data history.",
  path: "/changes",
})

/** Firm cell: logo plus name. A firm that is no longer in the data keeps its id and a monogram. */
function FirmCell({ id }: { id: string }) {
  const firm = firms.find((f) => f.id === id)
  return (
    <span className="flex items-center gap-2">
      <FirmLogo firm={{ name: firm?.name ?? id, logo: firm?.logo ?? null }} className="size-6 rounded-md text-[10px]" />
      <span>{firm?.name ?? id}</span>
    </span>
  )
}

const labels: Record<string, string> = {
  code: "Code",
  perk: "Perk",
  offer: "Offer",
  off: "Discount percent",
  daily: "Daily loss",
  split: "Profit split",
  drawdown: "Drawdown",
}

/** Turns stored values into plain words: "15" for a percent field reads "15%", an offer object reads "VANTA35: 35% off until 2026-12-24". */
function show(field: string, value: string) {
  if (!value) return "None"
  if (field === "off" && /^\d+(\.\d+)?$/.test(value)) return `${value}%`
  if (field === "offer") {
    const code = value.match(/code:\s*"([^"]+)"/)?.[1]
    const percent = value.match(/percent:\s*(\d+(?:\.\d+)?)/)?.[1]
    const until = value.match(/until:\s*"([^"]+)"/)?.[1]
    if (code && percent) return `${code}: ${percent}% off${until ? ` until ${until}` : ""}`
  }
  return value
}

export default function ChangesPage() {
  const rows = changes as { date: string; sha: string; firm: string; field: string; before: string; after: string }[]
  return (
    <Container className="flex flex-col gap-6 pb-20">
      <PageHeader eyebrow="Log" title="What changed in the firm data.">
        Built from the git history of the firm files. Each row is a field that differed between two commits.
      </PageHeader>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No stored changes yet.</p>
      ) : (
        <>
        <ul className="flex flex-col gap-3 md:hidden">
          {rows.map((row, index) => (
            <li key={`${row.sha}-${row.firm}-${row.field}-${index}`} className="surface flex flex-col gap-2 rounded-2xl p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium"><FirmCell id={row.firm} /></p>
                <p className="shrink-0 text-xs text-muted-foreground tabular-nums">{row.date}</p>
              </div>
              <p className="text-xs text-muted-foreground">{labels[row.field] ?? row.field}</p>
              <div className="flex flex-col gap-1 text-sm">
                <p className="break-words text-muted-foreground line-through">{show(row.field, row.before)}</p>
                <p className="break-words">
                  <span aria-hidden className="mr-2 text-muted-foreground">→</span>
                  <span className="sr-only"> changed to </span>
                  {show(row.field, row.after)}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div className="surface hidden overflow-x-auto rounded-2xl md:block">
          <table className="w-full min-w-[40rem] text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Firm</th>
                <th className="px-3 py-2 font-medium">Field</th>
                <th className="px-3 py-2 font-medium">Before</th>
                <th className="px-3 py-2 font-medium">After</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${row.sha}-${row.firm}-${row.field}-${index}`} className="border-b last:border-0">
                  <td className="px-3 py-2 whitespace-nowrap tabular-nums">{row.date}</td>
                  <td className="px-3 py-2"><FirmCell id={row.firm} /></td>
                  <td className="px-3 py-2">{labels[row.field] ?? row.field}</td>
                  <td className="px-3 py-2 text-muted-foreground">{show(row.field, row.before)}</td>
                  <td className="px-3 py-2">{show(row.field, row.after)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </Container>
  )
}
