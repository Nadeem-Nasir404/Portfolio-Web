import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Container } from "@/components/container"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { getPost, posts, site } from "@/content/site"
import { createMetadata } from "@/lib/metadata"
import { InfoIcon } from "lucide-react"

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return { title: "Note" }

  return createMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/insights/${post.slug}`,
    index: !post.draft,
  })
}

export default async function InsightPage({
  params,
}: PageProps<"/insights/[slug]">) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()

  return (
    <Container className="pb-20">
      <article className="flex max-w-2xl flex-col gap-6 pt-12 md:pt-16">
        <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
          Insights
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {post.draft ? <Badge variant="secondary">Draft</Badge> : null}
          <p className="text-sm text-muted-foreground">{site.name}</p>
        </div>
        <h1 className="font-serif text-4xl tracking-tight text-balance md:text-6xl">
          {post.title}
        </h1>
        {post.draft ? (
          <Alert>
            <InfoIcon />
            <AlertTitle>Draft placeholder</AlertTitle>
            <AlertDescription>
              This note is not finished. It is here so the section has a page
              to replace later.
            </AlertDescription>
          </Alert>
        ) : null}
        <div className="flex flex-col gap-4 text-base leading-relaxed text-pretty">
          {post.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <Link
          href="/insights"
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          All notes
        </Link>
      </article>
    </Container>
  )
}
