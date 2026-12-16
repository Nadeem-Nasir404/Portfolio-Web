import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import changes from "@/content/firm-changelog.json"
import { firms } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Offer and rule changes",
  description: "Before and after for prices, codes, discounts, and rule fields, taken from the firm data history.",
  path: "/changes",
})

const labels: Record<string, string> = {
  code: "Code",
  perk: "Perk",
  offer: "Offer",
  off: "Discount percent",
  daily: "Daily loss",
  split: "Profit split",
  drawdown: "Drawdown",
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
        <div className="overflow-x-auto rounded-2xl border">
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
                  <td className="px-3 py-2 whitespace-nowrap">{row.date}</td>
                  <td className="px-3 py-2">{firms.find((firm) => firm.id === row.firm)?.name ?? row.firm}</td>
                  <td className="px-3 py-2">{labels[row.field] ?? row.field}</td>
                  <td className="px-3 py-2 text-muted-foreground">{row.before}</td>
                  <td className="px-3 py-2">{row.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  )
}
