/**
 * The shareable cashback card, drawn by Satori (next/og). Pure layout: the route works out every
 * string and image first, so this file has no data access and can be rendered on its own.
 *
 * Satori rules that shape this file: every element with more than one child needs display flex,
 * there is no backdrop blur, and text never wraps on its own unless it has a width to wrap in.
 */

import type { ReactNode } from "react"

export type CardTheme = "dark" | "light" | "glass"
export type CardFormat = "post" | "story"

export type CardProps = {
  theme: CardTheme
  format: CardFormat
  firm: string
  /** data: URI, or null to draw a monogram. */
  firmLogo: string | null
  /** "$100,000 account · Dec 21, 2026", or just the date. */
  meta: string
  status: string
  /** "+$516.45" style amount, already formatted. */
  amount: string
  /** "15% back on $3,443". */
  rateLine: string
  /** "@handle" or "". */
  handle: string
  /** Only when the buyer has more than one approved purchase. */
  total: { amount: string; count: number } | null
  brand: { name: string; sub: string; avatar: string | null }
  code: string
  /** "nadxbt.vercel.app/cashback" */
  url: string
}

export const cardSizes: Record<CardFormat, { width: number; height: number }> = {
  post: { width: 1200, height: 630 },
  story: { width: 1080, height: 1920 },
}

type Palette = {
  bg: string
  glowA: string
  glowB: string
  text: string
  muted: string
  label: string
  amount: string
  /** Gradient for the big number. Null keeps it a flat colour. */
  amountGradient: string | null
  chipBg: string
  chipBorder: string
  chipText: string
  dot: string
  surface: string
  surfaceBorder: string
  divider: string
  plate: string
  plateBorder: string
  codeBg: string
  codeText: string
  /** Rising chart line drawn behind the amount. */
  line: string
  /** Glass draws everything on a frosted panel over a colourful backdrop. */
  panel: { bg: string; border: string } | null
}

const palettes: Record<CardTheme, Palette> = {
  dark: {
    bg: "#0a0c0f",
    glowA: "rgba(34,211,238,0.26)",
    glowB: "rgba(59,130,246,0.16)",
    text: "#f5f7fa",
    muted: "#949ca8",
    label: "#6f7884",
    amount: "#67e8f9",
    amountGradient: "linear-gradient(90deg, #a5f3fc 0%, #22d3ee 100%)",
    chipBg: "rgba(103,232,249,0.08)",
    chipBorder: "rgba(103,232,249,0.28)",
    chipText: "#a5f3fc",
    dot: "#22d3ee",
    surface: "rgba(255,255,255,0.04)",
    surfaceBorder: "rgba(255,255,255,0.09)",
    divider: "rgba(255,255,255,0.08)",
    plate: "#ffffff",
    plateBorder: "rgba(255,255,255,0.0)",
    codeBg: "#67e8f9",
    codeText: "#05171c",
    line: "#22d3ee",
    panel: null,
  },
  light: {
    bg: "#eef5f7",
    glowA: "rgba(34,211,238,0.30)",
    glowB: "rgba(99,102,241,0.12)",
    text: "#0d1821",
    muted: "#526170",
    label: "#6b7a88",
    amount: "#0e7490",
    amountGradient: "linear-gradient(90deg, #0e7490 0%, #0891b2 100%)",
    chipBg: "rgba(14,116,144,0.08)",
    chipBorder: "rgba(14,116,144,0.26)",
    chipText: "#0e6a83",
    dot: "#0891b2",
    surface: "rgba(255,255,255,0.75)",
    surfaceBorder: "rgba(13,24,33,0.08)",
    divider: "rgba(13,24,33,0.09)",
    plate: "#ffffff",
    plateBorder: "rgba(13,24,33,0.08)",
    codeBg: "#0d1821",
    codeText: "#ffffff",
    line: "#0891b2",
    panel: null,
  },
  glass: {
    bg: "linear-gradient(140deg, #071a24 0%, #0c2a3a 45%, #161a3a 100%)",
    glowA: "rgba(34,211,238,0.55)",
    glowB: "rgba(139,92,246,0.42)",
    text: "#ffffff",
    muted: "rgba(255,255,255,0.70)",
    label: "rgba(255,255,255,0.58)",
    amount: "#ffffff",
    amountGradient: "linear-gradient(90deg, #ffffff 0%, #a5f3fc 100%)",
    chipBg: "rgba(255,255,255,0.12)",
    chipBorder: "rgba(255,255,255,0.28)",
    chipText: "#ffffff",
    dot: "#67e8f9",
    surface: "rgba(255,255,255,0.08)",
    surfaceBorder: "rgba(255,255,255,0.18)",
    divider: "rgba(255,255,255,0.16)",
    plate: "#ffffff",
    plateBorder: "rgba(255,255,255,0.0)",
    codeBg: "#ffffff",
    codeText: "#071a24",
    line: "#a5f3fc",
    panel: {
      bg: "linear-gradient(150deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.05) 100%)",
      border: "rgba(255,255,255,0.26)",
    },
  },
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

/** Inter ExtraBold advance widths in em, on the generous side so the big number always fits its line. */
function textWidthEm(s: string) {
  let w = 0
  for (const ch of s) w += /[0-9$+]/.test(ch) ? 0.74 : /[.,]/.test(ch) ? 0.34 : 0.7
  return w
}

/** Largest size up to max at which the text fits width, allowing for the tight letter spacing. */
function fitSize(s: string, width: number, max: number, tracking = -0.035) {
  const em = textWidthEm(s) + tracking * s.length
  return Math.max(48, Math.min(max, Math.floor(width / em)))
}

/** "+$516.45" -> ["+$516", ".45"], so the cents can sit smaller like a banking app. */
function splitCents(amount: string): [string, string] {
  const m = amount.match(/^(.*?)(\.\d{2})$/)
  return m ? [m[1], m[2]] : [amount, ""]
}

export function CashbackCard(p: CardProps) {
  const t = palettes[p.theme]
  const story = p.format === "story"
  const { width, height } = cardSizes[p.format]

  // Spacing scale per format. Post is a wide banner, story is a tall phone screen with a bigger type scale.
  const s = story
    ? { pad: 88, inset: 40, logo: 200, logoR: 52, firm: 84, meta: 34, label: 26, amountMax: 250, chip: 30 }
    : { pad: 60, inset: 24, logo: 92, logoR: 24, firm: 46, meta: 22, label: 17, amountMax: 150, chip: 20 }

  // Glass puts content on a panel inset from the edge, so its inner padding is a little smaller.
  const outer = t.panel ? s.inset : 0
  const inner = t.panel ? s.pad - (story ? 16 : 12) : s.pad
  const contentWidth = width - 2 * (outer + inner)

  const [whole, cents] = splitCents(p.amount)
  // The cents print at 56%, so they count for a little over half their width.
  const amountSize = fitSize(whole + cents.slice(0, Math.ceil(cents.length * 0.56)), contentWidth * (story ? 0.96 : 0.9), s.amountMax)
  const centsSize = Math.round(amountSize * 0.56)

  const chip = (children: ReactNode, strong = false) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: story ? "14px 26px" : "9px 18px",
        borderRadius: 999,
        background: strong ? t.chipBg : t.surface,
        border: `1.5px solid ${strong ? t.chipBorder : t.surfaceBorder}`,
        color: strong ? t.chipText : t.text,
        fontSize: s.chip,
        fontWeight: 600,
      }}
    >
      {children}
    </div>
  )

  const statusChip = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: story ? "14px 26px" : "10px 18px",
        borderRadius: 999,
        background: t.chipBg,
        border: `1.5px solid ${t.chipBorder}`,
        color: t.chipText,
        fontSize: story ? 26 : 18,
        fontWeight: 600,
      }}
    >
      <div
        style={{
          display: "flex",
          width: story ? 14 : 10,
          height: story ? 14 : 10,
          borderRadius: 99,
          background: t.dot,
          marginRight: story ? 14 : 10,
          boxShadow: `0 0 0 ${story ? 6 : 4}px ${t.chipBg}`,
        }}
      />
      {p.status}
    </div>
  )

  const firmMark = p.firmLogo ? (
    <div
      style={{
        display: "flex",
        width: s.logo,
        height: s.logo,
        borderRadius: s.logoR,
        background: t.plate,
        border: `1.5px solid ${t.plateBorder}`,
        overflow: "hidden",
        boxShadow: story ? "0 18px 40px rgba(0,0,0,0.22)" : "0 10px 24px rgba(0,0,0,0.18)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain img tags */}
      <img src={p.firmLogo} alt="" width={s.logo} height={s.logo} style={{ width: s.logo, height: s.logo, objectFit: "cover" }} />
    </div>
  ) : (
    <div
      style={{
        display: "flex",
        width: s.logo,
        height: s.logo,
        borderRadius: s.logoR,
        alignItems: "center",
        justifyContent: "center",
        background: t.surface,
        border: `1.5px solid ${t.surfaceBorder}`,
        fontSize: Math.round(s.logo * 0.38),
        fontWeight: 800,
      }}
    >
      {initials(p.firm)}
    </div>
  )

  const firmBlock = (
    <div style={{ display: "flex", flexDirection: story ? "column" : "row", alignItems: story ? "flex-start" : "center" }}>
      {firmMark}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginLeft: story ? 0 : 24,
          marginTop: story ? 44 : 0,
          maxWidth: story ? contentWidth : 640,
        }}
      >
        <div style={{ display: "flex", fontSize: s.firm, fontWeight: 800, letterSpacing: story ? -2 : -1, lineHeight: 1.05 }}>{p.firm}</div>
        {p.meta ? (
          <div style={{ display: "flex", fontSize: s.meta, fontWeight: 500, color: t.muted, marginTop: story ? 16 : 6 }}>{p.meta}</div>
        ) : null}
      </div>
    </div>
  )

  const amountBlock = (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", fontSize: s.label, fontWeight: 700, letterSpacing: story ? 5 : 3.5, color: t.label }}>CASHBACK EARNED</div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          marginTop: story ? 10 : 2,
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: -amountSize * 0.035,
          color: t.amount,
          ...(t.amountGradient ? { backgroundImage: t.amountGradient, backgroundClip: "text", color: "transparent" } : {}),
        }}
      >
        <div style={{ display: "flex", fontSize: amountSize, lineHeight: 1, whiteSpace: "nowrap" }}>{whole}</div>
        {cents ? (
          <div style={{ display: "flex", fontSize: centsSize, lineHeight: 1, paddingBottom: Math.round(amountSize * 0.075), marginLeft: 2, whiteSpace: "nowrap" }}>
            {cents}
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", marginTop: story ? 30 : 16 }}>
        {chip(p.rateLine, true)}
        {p.handle ? <div style={{ display: "flex", marginLeft: story ? 16 : 12 }}>{chip(p.handle)}</div> : null}
      </div>
      {p.total ? (
        <div style={{ display: "flex", fontSize: story ? 28 : 19, color: t.muted, marginTop: story ? 26 : 14, fontWeight: 500 }}>
          {`${p.total.amount} earned across ${p.total.count} purchases`}
        </div>
      ) : null}
    </div>
  )

  const brand = (
    <div style={{ display: "flex", alignItems: "center" }}>
      {p.brand.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain img tags
        <img
          src={p.brand.avatar}
          alt=""
          width={story ? 72 : 52}
          height={story ? 72 : 52}
          style={{ borderRadius: 999, objectFit: "cover", border: `2px solid ${t.surfaceBorder}` }}
        />
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", marginLeft: p.brand.avatar ? (story ? 20 : 14) : 0 }}>
        <div style={{ display: "flex", fontSize: story ? 32 : 22, fontWeight: 700 }}>{p.brand.name}</div>
        <div style={{ display: "flex", fontSize: story ? 24 : 16, color: t.muted, fontWeight: 500 }}>{p.brand.sub}</div>
      </div>
    </div>
  )

  const code = (big: boolean) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: big ? "26px 56px" : "12px 26px",
        borderRadius: big ? 28 : 16,
        background: t.codeBg,
        color: t.codeText,
        fontSize: big ? 84 : 30,
        fontWeight: 800,
        letterSpacing: big ? 14 : 5,
        boxShadow: big ? "0 24px 60px rgba(0,0,0,0.25)" : "0 10px 24px rgba(0,0,0,0.16)",
      }}
    >
      {p.code}
    </div>
  )

  const content = story ? (
    <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: inner }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {brand}
        {statusChip}
      </div>
      <div style={{ display: "flex", flexGrow: 1 }} />
      {firmBlock}
      <div style={{ display: "flex", flexDirection: "column", marginTop: 100 }}>{amountBlock}</div>
      <div style={{ display: "flex", flexGrow: 1.4 }} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "52px 48px 48px",
          borderRadius: 44,
          background: t.surface,
          border: `1.5px solid ${t.surfaceBorder}`,
        }}
      >
        <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: 5, color: t.label }}>CASHBACK ON YOUR NEXT PROP FIRM</div>
        <div style={{ display: "flex", marginTop: 30 }}>{code(true)}</div>
        <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: t.muted, marginTop: 30 }}>{p.url}</div>
      </div>
    </div>
  ) : (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flexGrow: 1, padding: `${inner - 6}px ${inner}px ${inner - 14}px` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {firmBlock}
        {statusChip}
      </div>
      {amountBlock}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: `1.5px solid ${t.divider}`, paddingTop: 22 }}>
        {brand}
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", marginRight: 18 }}>
            <div style={{ display: "flex", fontSize: 15, fontWeight: 700, letterSpacing: 2.5, color: t.label }}>USE CODE</div>
            <div style={{ display: "flex", fontSize: 16, fontWeight: 500, color: t.muted, marginTop: 2 }}>{p.url}</div>
          </div>
          {code(false)}
        </div>
      </div>
    </div>
  )

  // A soft rising line in the empty side of the card, so it reads as a trading win at a glance.
  // Post: behind the right half of the amount. Story: in the open band between the chips and the code panel.
  const chartW = story ? contentWidth : 600
  const chartH = story ? 230 : 290
  // Drawn on a 640x300 grid, then scaled to the box so the end dot stays round.
  const sx = chartW / 640
  const sy = chartH / 300
  const linePath = "M0 260 C 60 250, 90 215, 140 222 S 230 250, 280 190 S 360 150, 410 168 S 500 120, 540 70 S 600 30, 630 20".replace(
    /(\d+) (\d+)/g,
    (_, x: string, y: string) => `${Math.round(Number(x) * sx)} ${Math.round(Number(y) * sy)}`,
  )
  const end = { x: Math.round(630 * sx), y: Math.round(20 * sy) }
  const chart = (
    <svg
      width={chartW}
      height={chartH}
      viewBox={`0 0 ${chartW} ${chartH}`}
      style={{ position: "absolute", right: outer + inner, bottom: story ? 500 : 120, opacity: 0.9 }}
    >
      <defs>
        <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.line} stopOpacity="0.20" />
          <stop offset="1" stopColor={t.line} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={t.line} stopOpacity="0" />
          <stop offset="0.5" stopColor={t.line} stopOpacity="0.45" />
          <stop offset="1" stopColor={t.line} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path d={`${linePath} L ${end.x} ${chartH} L 0 ${chartH} Z`} fill="url(#fill)" />
      <path d={linePath} fill="none" stroke="url(#stroke)" strokeWidth="3" />
      <circle cx={end.x} cy={end.y} r="8" fill={t.line} />
    </svg>
  )

  const glowSize = story ? 1300 : 900
  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        position: "relative",
        background: t.bg,
        color: t.text,
        fontFamily: "Inter",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -glowSize * 0.45,
          left: -glowSize * 0.3,
          width: glowSize,
          height: glowSize,
          display: "flex",
          background: `radial-gradient(circle, ${t.glowA} 0%, rgba(0,0,0,0) 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -glowSize * 0.5,
          right: -glowSize * 0.35,
          width: glowSize,
          height: glowSize,
          display: "flex",
          background: `radial-gradient(circle, ${t.glowB} 0%, rgba(0,0,0,0) 65%)`,
        }}
      />
      {chart}
      {t.panel ? (
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: outer,
            left: outer,
            right: outer,
            bottom: outer,
            borderRadius: story ? 56 : 36,
            background: t.panel.bg,
            border: `1.5px solid ${t.panel.border}`,
            // No drop shadow and no clipping here: on a panel this big, the blurred shadow and the rounded
            // clip made the Glass card take 3 to 6 times longer to draw than Dark or Light, and the shadow
            // barely showed on the dark backdrop.
          }}
        >
          {content}
        </div>
      ) : (
        content
      )}
    </div>
  )
}
