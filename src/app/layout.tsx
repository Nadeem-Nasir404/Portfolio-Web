import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"
import { Suspense } from "react"

import { JsonLd } from "@/components/json-ld"
import { CursorGlow, ScrollProgress } from "@/components/motion"
import { Providers } from "@/components/providers"
import { HeaderFallback, SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { site } from "@/content/site"
import { getSiteUrl } from "@/lib/site-url"

import "./globals.css"

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
})

const description =
  "Nad (Nadeem Nasir) trades onchain perps, NQ, and gold. Founder of The Alpha Lab, a free community of 700+ traders. Prop firm code NADXBT."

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
  themeColor: "#121820",
  colorScheme: "dark",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <Providers>
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <JsonLd />
          <ScrollProgress />
          <CursorGlow />
          <div
            aria-hidden
            className="grain pointer-events-none fixed inset-0 z-40"
          />
          <Suspense fallback={<HeaderFallback />}>
            <SiteHeader />
          </Suspense>
          <main id="content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  )
}
