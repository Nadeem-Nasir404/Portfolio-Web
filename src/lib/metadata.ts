import type { Metadata } from "next"

import { getSiteUrl } from "@/lib/site-url"

/** Same artwork as app/opengraph-image.tsx and app/twitter-image.tsx. */
const shareImage = {
  width: 1200,
  height: 630,
  alt: "NadXBT, The Alpha Lab. Exploring the new era of onchain perps. Code NADXBT.",
}

export function createMetadata({
  title,
  description,
  path,
  index = true,
}: {
  title: string
  description: string
  path: string
  index?: boolean
}): Metadata {
  const url = new URL(path, getSiteUrl()).toString()

  return {
    title,
    description,
    alternates: { canonical: path },
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      images: [{ ...shareImage, url: "/opengraph-image" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ ...shareImage, url: "/twitter-image" }],
    },
  }
}
