import { ImageResponse } from "next/og"
import type { NextRequest } from "next/server"

import { firms, site } from "@/content/site"
import { buyerLedger, currentBuyer } from "@/lib/cashback/data"
import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
import { firmKey } from "@/lib/cashback/rates"
import { uuid } from "@/lib/cashback/schemas"

import { CashbackCard, cardSizes, type CardFormat, type CardTheme } from "../card-image"

/** The shareable cashback card. Only the signed-in owner can get it, and only once the purchase is approved. */
export const maxDuration = 30

/** Satori needs raw bytes, so fonts and images come from our own public folder. A failure falls back quietly. */
const assetCache = new Map<string, Promise<ArrayBuffer | null>>()
function asset(origin: string, path: string) {
  let hit = assetCache.get(path)
  if (!hit) {
    hit = fetch(new URL(path, origin))
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null)
    // Don't keep a miss: the next request tries again.
    hit.then((v) => (v ? undefined : assetCache.delete(path)))
    assetCache.set(path, hit)
  }
  return hit
}

async function image(origin: string, path: string | null | undefined) {
  if (!path || !path.startsWith("/")) return null
  const bytes = await asset(origin, path)
  if (!bytes) return null
  const type = path.endsWith(".jpg") || path.endsWith(".jpeg") ? "image/jpeg" : path.endsWith(".webp") ? "image/webp" : "image/png"
  return `data:${type};base64,${Buffer.from(bytes).toString("base64")}`
}

const weights = [500, 600, 700, 800] as const
async function fonts(origin: string) {
  const loaded = await Promise.all(weights.map((w) => asset(origin, `/fonts/card/inter-${w}.woff`)))
  return weights.flatMap((weight, i) => {
    const data = loaded[i]
    return data ? [{ name: "Inter", data, weight, style: "normal" as const }] : []
  })
}

export async function GET(req: NextRequest, ctx: RouteContext<"/cashback/card/[entryId]">) {
  // Fonts and the avatar don't depend on the buyer, so fetch them while the database answers instead of after.
  const origin = req.nextUrl.origin
  const shared = Promise.all([image(origin, "/avatar.jpg"), fonts(origin)])
  const buyer = await currentBuyer()
  const { entryId } = await ctx.params
  if (!buyer || !uuid.safeParse(entryId).success) return new Response("Not found", { status: 404 })
  const { entries, summary } = await buyerLedger(buyer.id)
  const entry = entries.find((e) => e.id === entryId)
  if (!entry || entry.status !== "approved") return new Response("Not found", { status: 404 })

  const q = req.nextUrl.searchParams
  const asked = q.get("theme")
  const theme: CardTheme = asked === "light" || asked === "glass" ? asked : "dark"
  const format: CardFormat = q.get("format") === "story" ? "story" : "post"
  const showHandle = q.get("handle") !== "0"
  const showSize = q.get("size") !== "0"
  const download = q.get("download") === "1"

  const firm = entry.firm || "Prop firm"
  const known = firms.find((f) => firmKey(f.name) === firmKey(firm))
  const slug = firm.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "firm"
  const fileName = `nadxbt-cashback-${slug}-${entry.purchaseDate}-${format}-${theme}.png`

  const handle = !showHandle ? "" : buyer.xHandle ? `@${buyer.xHandle.replace(/^@/, "")}` : buyer.username ? `@${buyer.username}` : ""
  const approvedCount = entries.filter((e) => e.status === "approved").length
  const status = entry.paidAt ? `Cashback paid · ${formatDate(new Date(entry.paidAt).toISOString().slice(0, 10))}` : "Cashback approved"
  const meta = [showSize && entry.accountSizeCents > 0 ? `${formatUsd(entry.accountSizeCents)} account` : "", formatDate(entry.purchaseDate)]
    .filter(Boolean)
    .join(" · ")

  const [firmLogo, [avatar, fontList]] = await Promise.all([image(origin, known?.logo), shared])

  return new ImageResponse(
    (
      <CashbackCard
        theme={theme}
        format={format}
        firm={firm}
        firmLogo={firmLogo}
        meta={meta}
        status={status}
        amount={`+${formatUsd(entry.cashbackCents)}`}
        rateLine={`${formatRate(entry.rateBp)} back on ${formatUsd(entry.amountPaidCents)}`}
        handle={handle}
        // One purchase: the big number already is the total, so the line would only repeat it.
        total={approvedCount > 1 ? { amount: formatUsd(summary.cashbackDueCents), count: approvedCount } : null}
        brand={{ name: site.name, sub: site.brand, avatar }}
        code={site.referralCode}
        url={`${req.nextUrl.host}/cashback`}
      />
    ),
    {
      ...cardSizes[format],
      ...(fontList.length ? { fonts: fontList } : {}),
      headers: {
        "cache-control": "private, max-age=300",
        "x-robots-tag": "noindex",
        ...(download ? { "content-disposition": `attachment; filename="${fileName}"` } : {}),
      },
    },
  )
}
