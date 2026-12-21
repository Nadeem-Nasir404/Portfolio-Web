import { ImageResponse } from "next/og"
import type { NextRequest } from "next/server"

import { firms, site } from "@/content/site"
import { buyerLedger, currentBuyer } from "@/lib/cashback/data"
import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
import { firmKey } from "@/lib/cashback/rates"
import { uuid } from "@/lib/cashback/schemas"

/** The shareable cashback card. Only the signed-in owner can get it, and only once the purchase is approved. */
export const maxDuration = 30

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

/** Satori needs the image bytes. Fetch it from our own public folder; a failure falls back to a monogram. */
const imageCache = new Map<string, string>()
async function image(origin: string, path: string | null | undefined) {
  if (!path || !path.startsWith("/")) return null
  const hit = imageCache.get(path)
  if (hit) return hit
  try {
    const res = await fetch(new URL(path, origin))
    if (!res.ok) return null
    const type = res.headers.get("content-type") ?? "image/png"
    const uri = `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`
    imageCache.set(path, uri)
    return uri
  } catch {
    return null
  }
}

const themes = {
  dark: {
    bg: "#0e0f11",
    orbA: "rgba(34,211,238,0.30)",
    orbB: "rgba(148,163,184,0.16)",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))",
    border: "rgba(255,255,255,0.14)",
    shadow: "0 30px 80px rgba(0,0,0,0.5)",
    text: "#f4f5f7",
    muted: "#9aa0aa",
    amount: "#67e8f9",
    pillBg: "rgba(34,211,238,0.14)",
    pillBorder: "rgba(34,211,238,0.40)",
    pillText: "#67e8f9",
    codeBg: "#f4f5f7",
    codeText: "#0e0f11",
    divider: "rgba(255,255,255,0.10)",
  },
  glass: {
    bg: "linear-gradient(135deg, #111418 0%, #1e2a33 50%, #0f1a20 100%)",
    orbA: "rgba(34,211,238,0.45)",
    orbB: "rgba(148,163,184,0.30)",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.06))",
    border: "rgba(255,255,255,0.30)",
    shadow: "0 30px 90px rgba(0,0,0,0.55)",
    text: "#ffffff",
    muted: "#c3cad3",
    amount: "#a5f3fc",
    pillBg: "rgba(255,255,255,0.16)",
    pillBorder: "rgba(255,255,255,0.40)",
    pillText: "#cffafe",
    codeBg: "rgba(255,255,255,0.92)",
    codeText: "#0e0f11",
    divider: "rgba(255,255,255,0.22)",
  },
  light: {
    bg: "#eef0f2",
    orbA: "rgba(34,211,238,0.22)",
    orbB: "rgba(148,163,184,0.22)",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(255,255,255,0.64))",
    border: "rgba(15,17,21,0.10)",
    shadow: "0 30px 70px rgba(15,17,21,0.14)",
    text: "#14171c",
    muted: "#5b626d",
    amount: "#0e7490",
    pillBg: "rgba(14,116,144,0.10)",
    pillBorder: "rgba(14,116,144,0.38)",
    pillText: "#0e7490",
    codeBg: "#14171c",
    codeText: "#ffffff",
    divider: "rgba(15,17,21,0.10)",
  },
} as const

export async function GET(req: NextRequest, ctx: RouteContext<"/cashback/card/[entryId]">) {
  const buyer = await currentBuyer()
  const { entryId } = await ctx.params
  if (!buyer || !uuid.safeParse(entryId).success) return new Response("Not found", { status: 404 })
  const { entries } = await buyerLedger(buyer.id)
  const entry = entries.find((e) => e.id === entryId)
  if (!entry || entry.status !== "approved") return new Response("Not found", { status: 404 })

  const who = buyer.xHandle ? `@${buyer.xHandle.replace(/^@/, "")}` : buyer.username ? `@${buyer.username}` : ""
  const asked = req.nextUrl.searchParams.get("theme")
  const mode = asked === "light" || asked === "glass" ? asked : "dark"
  const t = themes[mode]
  const download = req.nextUrl.searchParams.get("download") === "1"
  const fileName = `nadxbt-cashback-${entry.purchaseDate}-${mode}.png`

  const firm = entry.firm || "Prop firm"
  const known = firms.find((f) => firmKey(f.name) === firmKey(firm))
  const origin = req.nextUrl.origin
  const [firmLogo, avatar] = await Promise.all([image(origin, known?.logo), image(origin, "/avatar.jpg")])

  const glass = { display: "flex", background: t.glass, border: `1.5px solid ${t.border}` } as const

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: t.bg,
          color: t.text,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -200,
            left: -140,
            width: 760,
            height: 760,
            borderRadius: 760,
            background: `radial-gradient(circle, ${t.orbA}, rgba(0,0,0,0) 68%)`,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -260,
            right: -160,
            width: 800,
            height: 800,
            borderRadius: 800,
            background: `radial-gradient(circle, ${t.orbB}, rgba(0,0,0,0) 68%)`,
            display: "flex",
          }}
        />

        <div
          style={{
            ...glass,
            flexDirection: "column",
            justifyContent: "space-between",
            width: 1080,
            height: 534,
            margin: "auto",
            padding: "40px 52px 36px",
            borderRadius: 44,
            boxShadow: t.shadow,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              {firmLogo ? (
                // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain img tags
                <img src={firmLogo} alt="" width={72} height={72} style={{ borderRadius: 22, objectFit: "cover" }} />
              ) : (
                <div
                  style={{
                    ...glass,
                    width: 72,
                    height: 72,
                    borderRadius: 22,
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 28,
                    fontWeight: 700,
                  }}
                >
                  {initials(firm)}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", marginLeft: 20 }}>
                <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>{firm}</div>
                <div style={{ display: "flex", fontSize: 20, color: t.muted }}>
                  {entry.accountSizeCents > 0 ? `${formatUsd(entry.accountSizeCents)} account · ` : ""}
                  {formatDate(entry.purchaseDate)}
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 22px",
                borderRadius: 999,
                background: t.pillBg,
                border: `1.5px solid ${t.pillBorder}`,
                color: t.pillText,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              Cashback approved
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 22, color: t.muted }}>Cashback earned</div>
            <div style={{ display: "flex", fontSize: 152, fontWeight: 800, lineHeight: 1.02, color: t.amount }}>
              +{formatUsd(entry.cashbackCents)}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
              <div style={{ display: "flex", fontSize: 22, color: t.muted }}>
                {formatRate(entry.rateBp)} of {formatUsd(entry.amountPaidCents)} paid
              </div>
              {who ? (
                <div
                  style={{
                    ...glass,
                    alignItems: "center",
                    padding: "8px 20px",
                    borderRadius: 999,
                    fontSize: 26,
                    fontWeight: 700,
                  }}
                >
                  {who}
                </div>
              ) : null}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: `1.5px solid ${t.divider}`,
              paddingTop: 22,
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain img tags
                <img src={avatar} alt="" width={56} height={56} style={{ borderRadius: 18, objectFit: "cover" }} />
              ) : null}
              <div style={{ display: "flex", flexDirection: "column", marginLeft: avatar ? 16 : 0 }}>
                <div style={{ display: "flex", fontSize: 26, fontWeight: 700 }}>{site.name}</div>
                <div style={{ display: "flex", fontSize: 18, color: t.muted }}>{site.brand}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", fontSize: 20, color: t.muted, marginRight: 14 }}>Code</div>
              <div
                style={{
                  display: "flex",
                  padding: "10px 22px",
                  borderRadius: 14,
                  background: t.codeBg,
                  color: t.codeText,
                  fontSize: 26,
                  fontWeight: 800,
                  letterSpacing: 4,
                }}
              >
                {site.referralCode}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "cache-control": "private, max-age=300",
        "x-robots-tag": "noindex",
        ...(download ? { "content-disposition": `attachment; filename="${fileName}"` } : {}),
      },
    },
  )
}
