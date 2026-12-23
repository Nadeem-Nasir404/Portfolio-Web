import type { Metadata, Viewport } from "next"
import Script from "next/script"
import { Suspense } from "react"

import { ClickTracker } from "@/components/click-tracker"
import { JsonLd } from "@/components/json-ld"
import { MobileCta } from "@/components/mobile-cta"
import { Providers } from "@/components/providers"
import { HeaderFallback, SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { site } from "@/content/site"
import { getSiteUrl } from "@/lib/site-url"

import "@fontsource-variable/inter"
import "@fontsource-variable/big-shoulders-display"
import "@fontsource-variable/jetbrains-mono"
import "./globals.css"

const description =
  "Nad (Nadeem Nasir) trades onchain perps, NQ, and gold. Founder of The Alpha Lab, a free community of 1000+ traders. Prop firm code NADXBT."

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "NadXBT — Onchain perps and prop firms",
    template: "%s · NadXBT",
  },
  description,
  applicationName: site.name,
  authors: [{ name: site.legalName, url: "https://x.com/NadTrades_" }],
  creator: site.legalName,
  keywords: [
    "NadXBT",
    "Nadeem Nasir",
    "The Alpha Lab",
    "onchain perps",
    "prop firms",
    "NADXBT",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    title: "NadXBT — Onchain perps and prop firms",
    description,
  },
  twitter: {
    card: "summary_large_image",
    creator: "@NadTrades_",
    title: "NadXBT — Onchain perps and prop firms",
    description,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: "#0e0f11",
  colorScheme: "light dark",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full overflow-x-clip">
        <Providers>
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <JsonLd />
          <Suspense fallback={<HeaderFallback />}>
            <SiteHeader />
          </Suspense>
          <main id="content" className="min-w-0 flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0">
            {children}
          </main>
          <SiteFooter />
          <MobileCta />
          <ClickTracker />
        </Providers>
        {/* Vercel Web Analytics: page views and visitors, no cookies. Only loads on Vercel. */}
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
      </body>
    </html>
  )
}
