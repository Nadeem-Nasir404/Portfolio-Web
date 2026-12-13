import { links, site } from "@/content/site"
import { getSiteUrl } from "@/lib/site-url"

export function JsonLd() {
  const url = getSiteUrl()
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: site.legalName,
        alternateName: [site.shortName, site.name, `${site.name}${site.emoji}`],
        url,
        image: `${url}/avatar.jpg`,
        homeLocation: {
          "@type": "Place",
          name: site.location,
        },
        sameAs: [links.x],
        description: site.bio,
      },
      {
        "@type": "Organization",
        name: site.brand,
        url: `${url}/lab`,
        founder: {
          "@type": "Person",
          name: site.legalName,
        },
      },
      {
        "@type": "WebSite",
        name: site.name,
        url,
        description: site.tagline,
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}
