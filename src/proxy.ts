import { createHash } from "node:crypto"

import { NextResponse, type NextRequest } from "next/server"
import postgres from "postgres"

import { TOKEN_PATTERN } from "@/lib/cashback/config"

export const config = {
  matcher: "/cashback/reset",
}

/** A missing or used reset link is a real 404 before the page shell is sent. */
export async function proxy(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("t") ?? ""
  if (!TOKEN_PATTERN.test(token) || !(await tokenIsLive(token))) return missing(request)
  return NextResponse.next()
}

async function tokenIsLive(token: string) {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL
  if (!url) return false
  const hash = createHash("sha256").update(token).digest("hex")
  const sql = postgres(url, { max: 1, idle_timeout: 1, connect_timeout: 10, prepare: false })
  try {
    const rows = await sql<{ id: string }[]>`
      select id from cb_buyers
      where reset_token_hash = ${hash} and reset_expires_at > now()
      limit 1
    `
    return rows.length > 0
  } catch {
    // Let the page decide if the lookup itself failed.
    return true
  } finally {
    await sql.end({ timeout: 1 })
  }
}

async function missing(request: NextRequest) {
  const page = await fetch(new URL("/__cashback_reset_missing", request.nextUrl.origin), {
    headers: { accept: "text/html" },
  })
  return new NextResponse(await page.text(), {
    status: 404,
    headers: {
      "content-type": page.headers.get("content-type") ?? "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  })
}
