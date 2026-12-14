import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"
import type { NextRequest } from "next/server"

import { uploadRules } from "@/lib/cashback/config"
import { currentBuyer } from "@/lib/cashback/data"
import { recordHit, underLimit } from "@/lib/cashback/db"
import { storageMode } from "@/lib/cashback/storage"

/** Issues a short-lived token so the buyer's browser can upload straight to private Blob storage. */
export async function POST(request: NextRequest) {
  const buyer = await currentBuyer()
  if (!buyer || buyer.status !== "active" || storageMode() !== "blob") {
    return new Response("Not found", { status: 404 })
  }

  let body: HandleUploadBody
  try {
    body = (await request.json()) as HandleUploadBody
  } catch {
    return new Response("Bad request", { status: 400 })
  }
  if (body.type !== "blob.generate-client-token") return new Response("Bad request", { status: 400 })

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith(`incoming/${buyer.id}/`) || pathname.includes("..")) {
          throw new Error("Bad path")
        }
        const key = `upload-token:${buyer.id}`
        if (!(await underLimit(key, uploadRules.maxUploadTokensPerDay, 24 * 60))) {
          throw new Error("Daily upload limit reached")
        }
        await recordHit(key)
        return {
          allowedContentTypes: [...uploadRules.allowedTypes],
          maximumSizeInBytes: uploadRules.maxBytes,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60_000,
          // Unconfirmed uploads expire; confirmed ones are re-encoded to receipts/ and this copy is deleted.
          ttlDays: 1,
        }
      },
    })
    return Response.json(result, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    const message =
      error instanceof Error && error.message === "Daily upload limit reached"
        ? error.message
        : "Upload not allowed"
    return Response.json({ error: message }, { status: 400 })
  }
}
