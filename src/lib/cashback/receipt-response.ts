import "server-only"

import { readFileBytes } from "./storage"

/** Streams a stored receipt with headers that keep it out of shared caches. */
export async function receiptResponse(path: string, type: string) {
  const bytes = await readFileBytes(path)
  if (!bytes) return new Response("Not found", { status: 404 })
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": type,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, no-store",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
      "X-Robots-Tag": "noindex, nofollow, noarchive, noimageindex",
    },
  })
}
