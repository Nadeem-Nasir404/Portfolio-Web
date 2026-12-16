import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { TierBoard } from "@/components/tier-board"
import { site, tierCriteria } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Prop firm tier list",
  description:
    "My next-gen prop firm tier list, ranked by rules, payouts, and transparency. S tier: Hypernova.",
  path: "/tier-list",
})

export default function TierListPage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Tier list" title={site.tierListTitle}>
        {site.tierCriteriaLine}
      </PageHeader>

      <div className="flex flex-col gap-10">
        <ul className="grid gap-4 md:grid-cols-3">
          {tierCriteria.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 surface rounded-2xl p-6"
            >
              <h2 className="font-serif text-2xl">{item.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>

        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          This is my own opinion. A Partner tag means I&apos;m officially affiliated
          with that firm, so weigh my ranking with that in mind.
        </p>

        <TierBoard />

        <p className="text-sm">
          <a
            href={site.pinnedPostUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline-offset-4 hover:underline"
          >
            Read the original post on X
          </a>
        </p>
      </div>
    </Container>
  )
}
