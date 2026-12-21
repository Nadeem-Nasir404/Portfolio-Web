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
  const { entries, summary } = await buyerLedger(buyer.id)
  const entry = entries.find((e) => e.id === entryId)
  if (!entry || entry.status !== "approved") return new Response("Not found", { status: 404 })

  const q = req.nextUrl.searchParams
  const asked = q.get("theme")
  const mode = asked === "light" || asked === "glass" ? asked : "dark"
  const t = themes[mode]
  const story = q.get("format") === "story"
  const showHandle = q.get("handle") !== "0"
  const showSize = q.get("size") !== "0"
  const round = q.get("round") === "1"
  const download = q.get("download") === "1"
  const fileName = `nadxbt-cashback-${entry.purchaseDate}-${mode}${story ? "-story" : ""}.png`

  const who = !showHandle ? "" : buyer.xHandle ? `@${buyer.xHandle.replace(/^@/, "")}` : buyer.username ? `@${buyer.username}` : ""
  const money = (cents: number) => formatUsd(round ? Math.round(cents / 100) * 100 : cents)
  const approvedCount = entries.filter((e) => e.status === "approved").length
  const paid = Boolean(entry.paidAt)
  const stamp = paid ? `Paid · ${formatDate(new Date(entry.paidAt as string).toISOString().slice(0, 10))}` : "Cashback approved"

  const firm = entry.firm || "Prop firm"
  const known = firms.find((f) => firmKey(f.name) === firmKey(firm))
  const origin = req.nextUrl.origin
  const [firmLogo, avatar] = await Promise.all([image(origin, known?.logo), image(origin, "/avatar.jpg")])

  const glass = { display: "flex", background: t.glass, border: `1.5px solid ${t.border}` } as const
  // One layout, two sizes. k scales type and spacing for the tall story format.
  const k = story ? 1.35 : 1
  const px = (n: number) => Math.round(n * k)
  const size = story ? { width: 1080, height: 1920 } : { width: 1200, height: 630 }
  const meta = [showSize && entry.accountSizeCents > 0 ? `${formatUsd(entry.accountSizeCents)} account` : "", formatDate(entry.purchaseDate)]
    .filter(Boolean)
    .join(" · ")

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: t.bg, color: t.text, fontFamily: "sans-serif" }}>
        <div style={{ position: "absolute", top: -200, left: -140, width: 760, height: 760, borderRadius: 760, background: `radial-gradient(circle, ${t.orbA}, rgba(0,0,0,0) 68%)`, display: "flex" }} />
        <div style={{ position: "absolute", bottom: -260, right: -160, width: 800, height: 800, borderRadius: 800, background: `radial-gradient(circle, ${t.orbB}, rgba(0,0,0,0) 68%)`, display: "flex" }} />

        <div
          style={{
            ...glass,
            flexDirection: "column",
            justifyContent: "space-between",
            width: story ? 960 : 1080,
            height: story ? 1620 : 534,
            margin: "auto",
            padding: story ? "64px 56px 56px" : "32px 48px 28px",
            borderRadius: 44,
            boxShadow: t.shadow,
          }}
        >
          <div style={{ display: "flex", flexDirection: story ? "column" : "row", alignItems: story ? "flex-start" : "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              {firmLogo ? (
                // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain img tags
                <img src={firmLogo} alt="" width={px(72)} height={px(72)} style={{ borderRadius: px(22), objectFit: "cover" }} />
              ) : (
                <div style={{ ...glass, width: px(72), height: px(72), borderRadius: px(22), alignItems: "center", justifyContent: "center", fontSize: px(28), fontWeight: 700 }}>
                  {initials(firm)}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", marginLeft: px(20) }}>
                <div style={{ display: "flex", fontSize: px(34), fontWeight: 700 }}>{firm}</div>
                <div style={{ display: "flex", fontSize: px(20), color: t.muted }}>{meta}</div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginTop: story ? 36 : 0,
                padding: `${px(10)}px ${px(22)}px`,
                borderRadius: 999,
                background: t.pillBg,
                border: `1.5px solid ${t.pillBorder}`,
                color: t.pillText,
                fontSize: px(20),
                fontWeight: 700,
              }}
            >
              <div style={{ display: "flex", width: px(10), height: px(10), borderRadius: 99, background: t.pillText, marginRight: px(10) }} />
              {stamp}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: px(22), color: t.muted }}>Cashback earned</div>
            <div style={{ display: "flex", fontSize: story ? 250 : 124, fontWeight: 800, lineHeight: 1.02, color: t.amount }}>
              +{money(entry.cashbackCents)}
            </div>
            <div style={{ display: "flex", fontSize: px(22), color: t.muted, marginTop: 6 }}>
              {formatRate(entry.rateBp)} of {money(entry.amountPaidCents)} paid
            </div>
            <div style={{ display: "flex", alignItems: "center", marginTop: story ? 30 : 14 }}>
              <div style={{ ...glass, flexDirection: "column", padding: `${px(12)}px ${px(22)}px`, borderRadius: px(20) }}>
                <div style={{ display: "flex", fontSize: px(17), color: t.muted }}>Total earned</div>
                <div style={{ display: "flex", fontSize: px(30), fontWeight: 800 }}>{money(summary.cashbackDueCents)}</div>
              </div>
              <div style={{ ...glass, flexDirection: "column", padding: `${px(12)}px ${px(22)}px`, borderRadius: px(20), marginLeft: px(14) }}>
                <div style={{ display: "flex", fontSize: px(17), color: t.muted }}>Purchases</div>
                <div style={{ display: "flex", fontSize: px(30), fontWeight: 800 }}>{approvedCount}</div>
              </div>
              {who ? (
                <div style={{ ...glass, alignItems: "center", padding: `${px(8)}px ${px(20)}px`, borderRadius: 999, fontSize: px(26), fontWeight: 700, marginLeft: "auto" }}>{who}</div>
              ) : null}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: `1.5px solid ${t.divider}`, paddingTop: px(22) }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain img tags
                <img src={avatar} alt="" width={px(56)} height={px(56)} style={{ borderRadius: px(18), objectFit: "cover" }} />
              ) : null}
              <div style={{ display: "flex", flexDirection: "column", marginLeft: avatar ? px(16) : 0 }}>
                <div style={{ display: "flex", fontSize: px(26), fontWeight: 700 }}>{site.name}</div>
                <div style={{ display: "flex", fontSize: px(18), color: t.muted }}>{site.brand}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", fontSize: px(20), color: t.muted, marginRight: 14 }}>Code</div>
              <div style={{ display: "flex", padding: `${px(10)}px ${px(22)}px`, borderRadius: 14, background: t.codeBg, color: t.codeText, fontSize: px(26), fontWeight: 800, letterSpacing: 4 }}>
                {site.referralCode}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      headers: {
        "cache-control": "private, max-age=300",
        "x-robots-tag": "noindex",
        ...(download ? { "content-disposition": `attachment; filename="${fileName}"` } : {}),
      },
    },
  )
}
