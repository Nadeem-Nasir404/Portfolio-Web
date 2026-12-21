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
    bg: "#0a0f14",
    orbA: "rgba(52,211,153,0.40)",
    orbB: "rgba(56,189,248,0.32)",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04))",
    border: "rgba(255,255,255,0.18)",
    shadow: "0 30px 80px rgba(0,0,0,0.5)",
    text: "#f4f7fb",
    muted: "#9fb0c2",
    amount: "#ecfdf5",
    pillBg: "rgba(52,211,153,0.16)",
    pillBorder: "rgba(52,211,153,0.45)",
    pillText: "#6ee7b7",
    codeBg: "#f4f7fb",
    codeText: "#0a0f14",
    divider: "rgba(255,255,255,0.12)",
  },
  glass: {
    bg: "linear-gradient(135deg, #0b1f2a 0%, #14506a 48%, #0a3a3a 100%)",
    orbA: "rgba(110,231,183,0.55)",
    orbB: "rgba(125,211,252,0.50)",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.08))",
    border: "rgba(255,255,255,0.38)",
    shadow: "0 30px 90px rgba(0,20,30,0.55)",
    text: "#ffffff",
    muted: "#cfe3ee",
    amount: "#ffffff",
    pillBg: "rgba(255,255,255,0.18)",
    pillBorder: "rgba(255,255,255,0.45)",
    pillText: "#d1fae5",
    codeBg: "rgba(255,255,255,0.92)",
    codeText: "#0b1f2a",
    divider: "rgba(255,255,255,0.25)",
  },
  light: {
    bg: "#e8f0f5",
    orbA: "rgba(16,185,129,0.30)",
    orbB: "rgba(14,165,233,0.28)",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.88), rgba(255,255,255,0.58))",
    border: "rgba(15,23,42,0.10)",
    shadow: "0 30px 70px rgba(15,23,42,0.16)",
    text: "#0f172a",
    muted: "#52627a",
    amount: "#047857",
    pillBg: "rgba(16,185,129,0.14)",
    pillBorder: "rgba(5,150,105,0.40)",
    pillText: "#047857",
    codeBg: "#0f172a",
    codeText: "#ffffff",
    divider: "rgba(15,23,42,0.10)",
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
