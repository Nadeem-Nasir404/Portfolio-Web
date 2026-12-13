import { readFileSync } from "node:fs"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { site } from "@/content/site"

const avatarSrc = `data:image/jpeg;base64,${readFileSync(join(process.cwd(), "public/avatar.jpg")).toString("base64")}`

export const alt = "NadXBT, The Alpha Lab. Exploring the new era of onchain perps. Code NADXBT."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#121820",
          color: "#f4f7fb",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "64px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 18,
              letterSpacing: 4,
              color: "#b7e9ff",
              textTransform: "uppercase",
            }}
          >
            {site.brand}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 92, lineHeight: 0.95 }}>
              {site.name}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 18,
                fontSize: 32,
                color: "#c5d0dc",
                maxWidth: 640,
              }}
            >
              {site.tagline}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                background: "#f4f7fb",
                color: "#121820",
                borderRadius: 14,
                padding: "14px 20px",
                fontSize: 28,
                letterSpacing: 4,
                fontWeight: 700,
              }}
            >
              {site.referralCode}
            </div>
            <div
              style={{
                display: "flex",
                marginLeft: 18,
                fontSize: 22,
                color: "#c5d0dc",
              }}
            >
              Prop firm code
            </div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            paddingRight: 64,
          }}
        >
          <img
            src={avatarSrc}
            alt=""
            width={380}
            height={380}
            style={{
              borderRadius: 36,
              objectFit: "cover",
            }}
          />
        </div>
      </div>
    ),
    { ...size },
  )
}
