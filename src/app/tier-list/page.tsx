import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { TierBoard } from "@/components/tier-board"
import { site, tierCriteria } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Prop firm tier list",
  description:
    "Nad's next-gen prop firm tier list, ranked by rules, payouts, and transparency. S tier: Hypernova. Not partnerships — an honest take.",
  path: "/tier-list",
})

export default function TierListPage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Tier list" title={site.tierListTitle}>
        {site.tierCriteriaLine} {site.tierDisclaimer}
      </PageHeader>

      <div className="flex flex-col gap-10">
        <ul className="grid gap-4 md:grid-cols-3">
          {tierCriteria.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 rounded-xl border bg-card p-5"
            >
              <h2 className="font-serif text-2xl">{item.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>

        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          S tier is Hypernova, from the pinned post. The other tiers are open
          slots until they are filled in. Partner offers live on the Deals page.
          This ranking is the opinion, not the ad.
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
