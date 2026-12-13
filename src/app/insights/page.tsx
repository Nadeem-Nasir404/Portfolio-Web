import Link from "next/link"

import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { posts } from "@/content/site"
import { createMetadata } from "@/lib/metadata"
import { InfoIcon } from "lucide-react"

export const metadata = createMetadata({
  title: "Insights",
  description:
    "Draft notes from NadXBT. These posts are placeholders, not finished research.",
  path: "/insights",
})

export default function InsightsPage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Insights" title="Notes, still on the bench.">
        Two drafts live here so the shelf exists. They are marked as drafts and
        they are not finished writing.
      </PageHeader>
      <div className="flex flex-col gap-4">
        <Alert>
          <InfoIcon />
          <AlertTitle>Drafts, not published research</AlertTitle>
          <AlertDescription>
            Both notes are placeholders. They stay up so the section has a
            shape, and they ask not to be indexed as finished work.
          </AlertDescription>
        </Alert>
        <ul className="flex flex-col gap-4">
          {posts.map((post) => (
            <li key={post.slug}>
              <Card>
                <CardHeader>
                  <CardAction>
                    {post.draft ? <Badge variant="secondary">Draft</Badge> : null}
                  </CardAction>
                  <CardTitle>
                    <h2>
                      <Link
                        href={`/insights/${post.slug}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h2>
                  </CardTitle>
                  <CardDescription>{post.excerpt}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  )
}
