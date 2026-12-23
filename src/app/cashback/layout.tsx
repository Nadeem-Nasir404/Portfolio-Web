import type { Metadata } from "next"
import type { ReactNode } from "react"

// Private pages: never indexed, never previewed with a descriptive title, no referrer leaks of the token.
// Fail fast instead of holding a stuck request for the platform's 300s.
export const maxDuration = 60

export const metadata: Metadata = {
  title: { absolute: "Private" },
  description: null,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  referrer: "no-referrer",
  openGraph: null,
  twitter: null,
  alternates: null,
}

export default function CashbackLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* The sticky promo bar would cover the form on phones. */}
      <style>{"[data-mobile-cta]{display:none!important}#content{padding-bottom:0!important}"}</style>
      <div className="cb">{children}</div>
    </>
  )
}
