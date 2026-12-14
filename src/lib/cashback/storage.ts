import "server-only"

import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"

import { del, get, put } from "@vercel/blob"

/**
 * Receipts live in a private Vercel Blob store. Without BLOB_READ_WRITE_TOKEN
 * outside production, files go to .data/receipts so the feature can run locally.
 */
export function storageMode(): "blob" | "local" {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob"
  if (process.env.NODE_ENV === "production") {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set")
  }
  return "local"
}

const localRoot = path.join(process.cwd(), ".data")

function localPath(pathname: string) {
  const full = path.resolve(localRoot, pathname)
  if (!full.startsWith(localRoot + path.sep)) throw new Error("Bad path")
  return full
}

export async function saveFile(pathname: string, bytes: Buffer, contentType: string) {
  if (storageMode() === "blob") {
    await put(pathname, bytes, {
      access: "private",
      contentType,
      addRandomSuffix: false,
      allowOverwrite: false,
      // Without a limit a stalled transfer holds the function until it is killed.
      abortSignal: AbortSignal.timeout(20_000),
    })
    return
  }
  const full = localPath(pathname)
  await mkdir(path.dirname(full), { recursive: true })
  await writeFile(full, bytes)
}

export async function readFileBytes(pathname: string): Promise<Buffer | null> {
  if (storageMode() === "blob") {
    const result = await get(pathname, {
      access: "private",
      useCache: false,
      abortSignal: AbortSignal.timeout(20_000),
    })
    if (!result || result.statusCode !== 200) return null
    return Buffer.from(await new Response(result.stream).arrayBuffer())
  }
  try {
    return await readFile(localPath(pathname))
  } catch {
    return null
  }
}

export async function deleteFile(pathname: string) {
  try {
    if (storageMode() === "blob") await del(pathname)
    else await rm(localPath(pathname), { force: true })
  } catch {
    // Best effort; incoming uploads also expire on their own.
  }
}
