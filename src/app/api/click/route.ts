import { after, type NextRequest } from "next/server"

import { firms } from "@/content/site"
import { ipKey } from "@/lib/cashback/auth"
import { recordClick } from "@/lib/cashback/clicks"
import { takeHit } from "@/lib/cashback/db"

const ids = new Set(firms.map((firm) => firm.id))

/** Counts a click on a firm link. Sent by the browser with sendBeacon, so it never slows the click down. */
export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = JSON.parse(await request.text())
  } catch {
    return new Response(null, { status: 400 })
  }
  const { firm, path } = (body ?? {}) as { firm?: unknown; path?: unknown }
  if (typeof firm !== "string" || !ids.has(firm)) return new Response(null, { status: 400 })
  const page = typeof path === "string" && path.startsWith("/") ? path.slice(0, 120) : ""

  const key = await ipKey("click")
  after(async () => {
    try {
      // A person clicks a few links; a script clicking hundreds is not counted.
      if (!(await takeHit(key, 60, 60)).ok) return
      await recordClick(firm, page)
    } catch (error) {
      console.error("[clicks] could not record a click", error)
    }
  })
  return new Response(null, { status: 204 })
}
