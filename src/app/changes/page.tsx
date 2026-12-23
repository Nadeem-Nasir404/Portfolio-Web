import { ChangesExplorer } from "@/components/changes-explorer"
import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { publicChanges } from "@/lib/changelog"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Rule and offer changes",
  description: "Recent changes to firm offers, discounts, and published rules.",
  path: "/changes",
})

export default function ChangesPage() {
  const rows = publicChanges()
  return (
    <Container className="flex flex-col gap-6 pb-20">
      <PageHeader eyebrow="Changes" title="Rule and offer changes">
        What changed in the public firm offers and rules listed on this site.
      </PageHeader>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No changes to show yet.</p>
      ) : (
        <ChangesExplorer rows={rows} />
      )}
    </Container>
  )
}
