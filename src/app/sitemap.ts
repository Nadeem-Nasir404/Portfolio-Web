import type { MetadataRoute } from "next"

import { posts, site } from "@/content/site"
import { getSiteUrl } from "@/lib/site-url"

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteUrl()
  const lastModified = site.contentUpdated
  const paths = ["", "/about", "/deals", "/tier-list", "/lab", "/insights", "/contact"]

  const pages: MetadataRoute.Sitemap = paths.map((path) => ({
    url: `${origin}${path || "/"}`,
    lastModified,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }))

  const notes: MetadataRoute.Sitemap = posts
    .filter((post) => !post.draft)
    .map((post) => ({
      url: `${origin}/insights/${post.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    }))

  return [...pages, ...notes]
}
