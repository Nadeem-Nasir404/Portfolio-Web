import type { MetadataRoute } from "next"

import { site, firms } from "@/content/site"
import { firmPairs } from "@/lib/firm-facts"
import { getSiteUrl } from "@/lib/site-url"

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteUrl()
  const lastModified = site.contentUpdated
  const paths = [
    "",
    "/about",
    "/deals",
    "/compare",
    "/cost",
    "/risk",
    "/changes",
    "/contact",
    ...firms.map((firm) => `/firms/${firm.id}`),
    ...firmPairs().map((pair) => `/compare/${pair.slug}`),
  ]

  return paths.map((path) => ({
    url: `${origin}${path || "/"}`,
    lastModified,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }))
}
