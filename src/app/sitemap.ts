import type { MetadataRoute } from "next"

import { site } from "@/content/site"
import { getSiteUrl } from "@/lib/site-url"

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteUrl()
  const lastModified = site.contentUpdated
  const paths = ["", "/about", "/deals", "/compare", "/tier-list", "/lab", "/contact"]

  return paths.map((path) => ({
    url: `${origin}${path || "/"}`,
    lastModified,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }))
}
