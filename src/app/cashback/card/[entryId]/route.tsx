import { ImageResponse } from "next/og"
import type { NextRequest } from "next/server"

import { site } from "@/content/site"
import { buyerLedger, currentBuyer } from "@/lib/cashback/data"
import { formatDate, formatRate, formatUsd } from "@/lib/cashback/format"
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

export async function GET(req: NextRequest, ctx: RouteContext<"/cashback/card/[entryId]">) {
  const buyer = await currentBuyer()
  const { entryId } = await ctx.params
  if (!buyer || !uuid.safeParse(entryId).success) return new Response("Not found", { status: 404 })
  const { entries } = await buyerLedger(buyer.id)
  const entry = entries.find((e) => e.id === entryId)
  if (!entry || entry.status !== "approved") return new Response("Not found", { status: 404 })

  const who = buyer.xHandle ? `@${buyer.xHandle.replace(/^@/, "")}` : buyer.username ? `@${buyer.username}` : ""
  const firm = entry.firm || "Prop firm"
  const download = req.nextUrl.searchParams.get("download") === "1"
  const fileName = `nadxbt-cashback-${entry.purchaseDate}.png`

  const glass = {
    display: "flex",
    background: "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
    border: "1.5px solid rgba(255,255,255,0.18)",
  } as const

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#0a0f14",
          color: "#f4f7fb",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            left: -120,
            width: 720,
            height: 720,
            borderRadius: 720,
            background: "radial-gradient(circle, rgba(52,211,153,0.42), rgba(52,211,153,0) 68%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -240,
            right: -140,
            width: 760,
            height: 760,
            borderRadius: 760,
            background: "radial-gradient(circle, rgba(56,189,248,0.34), rgba(56,189,248,0) 68%)",
            display: "flex",
          }}
        />

        <div
          style={{
            ...glass,
            flexDirection: "column",
            justifyContent: "space-between",
            width: 1072,
            height: 526,
            margin: "auto",
            padding: "44px 52px",
            borderRadius: 40,
            boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div
                style={{
                  ...glass,
                  width: 64,
                  height: 64,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                {initials(firm)}
              </div>
              <div style={{ display: "flex", flexDirection: "column", marginLeft: 18 }}>
                <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>{firm}</div>
                <div style={{ display: "flex", fontSize: 20, color: "#9fb0c2" }}>
                  {entry.accountSizeCents > 0 ? `${formatUsd(entry.accountSizeCents)} account · ` : ""}
                  {formatDate(entry.purchaseDate)}
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 20px",
                borderRadius: 999,
                background: "rgba(52,211,153,0.16)",
                border: "1.5px solid rgba(52,211,153,0.45)",
                color: "#6ee7b7",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              Cashback approved
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 22, color: "#9fb0c2" }}>Cashback earned</div>
            <div style={{ display: "flex", fontSize: 148, fontWeight: 800, lineHeight: 1, color: "#ecfdf5" }}>
              +{formatUsd(entry.cashbackCents)}
            </div>
            <div style={{ display: "flex", fontSize: 22, color: "#9fb0c2", marginTop: 10 }}>
              {formatRate(entry.rateBp)} of {formatUsd(entry.amountPaidCents)} paid
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 24, color: "#c5d0dc" }}>{who}</div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", fontSize: 20, color: "#9fb0c2", marginRight: 14 }}>Code</div>
              <div
                style={{
                  display: "flex",
                  padding: "10px 20px",
                  borderRadius: 14,
                  background: "#f4f7fb",
                  color: "#0a0f14",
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
        "cache-control": "private, no-store",
        "x-robots-tag": "noindex",
        ...(download ? { "content-disposition": `attachment; filename="${fileName}"` } : {}),
      },
    },
  )
}
