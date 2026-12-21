import { formatDate, formatRate, formatUsd } from "./format.ts"

/**
 * Transactional emails for cashback buyers. Pure functions: no env, no network,
 * so they can be previewed and tested without a database or a mail provider.
 *
 * The HTML is table-based with inline styles so it holds up in Gmail, Outlook and
 * Apple Mail, on phones too. Every email also has a plain-text version.
 */

export type EmailContent = {
  subject: string
  /** Inbox preview line shown next to the subject. */
  preheader: string
  html: string
  text: string
}

// Brand colours, taken from the site's dark theme (globals.css).
const c = {
  page: "#050a16",
  card: "#0b1324",
  inset: "#111a2d",
  border: "#222e42",
  text: "#ebf3f9",
  muted: "#9badc1",
  primary: "#45d8fc",
  primaryText: "#040d1e",
  success: "#63d18f",
  warning: "#e8be62",
}

const font = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
const mono = "'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', monospace"

/** Escapes text that came from a buyer or a receipt before it goes into HTML. */
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** Keeps buyer text on one short line, for subjects. */
function oneLine(value: string, max = 60) {
  return value.replace(/\s+/g, " ").trim().slice(0, max)
}

/** "Nadeem Nasir" -> "Nadeem". Falls back to "there". */
export function firstName(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? ""
  return first.slice(0, 40) || "there"
}

type Row = { label: string; value: string; strong?: boolean }

function detailRows(rows: Row[]) {
  return rows
    .map(
      (r, i) => `
      <tr>
        <td style="padding:12px 16px;${i ? `border-top:1px solid ${c.border};` : ""}font:14px/20px ${font};color:${c.muted};">${escapeHtml(r.label)}</td>
        <td align="right" style="text-align:right;padding:12px 16px;${i ? `border-top:1px solid ${c.border};` : ""}font:${r.strong ? "600 " : ""}14px/20px ${font};color:${c.text};word-break:break-word;">${escapeHtml(r.value)}</td>
      </tr>`,
    )
    .join("")
}

function detailTable(rows: Row[]) {
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:separate;background:${c.inset};border:1px solid ${c.border};border-radius:12px;">
    ${detailRows(rows)}
  </table>`
}

function button(label: string, href: string) {
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 4px;">
    <tr>
      <td align="center" bgcolor="${c.primary}" style="background:${c.primary};border-radius:10px;">
        <a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:14px 28px;font:600 15px/20px ${font};color:${c.primaryText};text-decoration:none;border-radius:10px;">${escapeHtml(label)}</a>
      </td>
    </tr>
  </table>`
}

/** A small coloured pill above the headline, e.g. "Approved" or "In review". */
function badge(label: string, color: string) {
  return `<span style="display:inline-block;padding:5px 12px;border:1px solid ${color};border-radius:999px;font:600 11px/14px ${font};letter-spacing:1.2px;text-transform:uppercase;color:${color};">${escapeHtml(label)}</span>`
}

function paragraph(html: string) {
  return `<p style="margin:16px 0 0;font:15px/24px ${font};color:${c.muted};">${html}</p>`
}

function layout(opts: { preheader: string; badge: string; headline: string; body: string; siteUrl: string }) {
  const dashboard = `${opts.siteUrl}/cashback`
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(opts.headline)}</title>
<style>
  @media (max-width: 620px) {
    .container { width: 100% !important; }
    .pad { padding: 28px 22px !important; }
    .headline { font-size: 26px !important; line-height: 32px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${c.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(opts.preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.page}" style="width:100%;background:${c.page};">
  <tr>
    <td align="center" style="padding:32px 12px;">
      <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
        <tr>
          <td style="padding:0 4px 18px;">
            <a href="${escapeHtml(opts.siteUrl)}" target="_blank" style="text-decoration:none;font:800 18px/24px ${font};letter-spacing:2px;color:${c.text};">NAD<span style="color:${c.primary};">XBT</span></a>
            <span style="font:12px/24px ${font};color:${c.muted};letter-spacing:1px;">&nbsp;&nbsp;CASHBACK</span>
          </td>
        </tr>
        <tr>
          <td bgcolor="${c.card}" style="background:${c.card};border:1px solid ${c.border};border-radius:16px;">
            <div style="height:3px;line-height:3px;font-size:3px;border-radius:16px 16px 0 0;background:${c.primary};background-image:linear-gradient(90deg,${c.primary},#67a3e0);">&nbsp;</div>
            <table role="presentation" width="100%" style="width:100%;" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="pad" style="padding:36px 40px 40px;">
                  ${opts.badge}
                  <h1 class="headline" style="margin:18px 0 0;font:700 30px/36px ${font};color:${c.text};letter-spacing:-0.3px;">${opts.headline}</h1>
                  ${opts.body}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:22px 8px 0;font:12px/18px ${font};color:${c.muted};text-align:center;">
            You're getting this because you have a NadXBT cashback account.<br>
            <a href="${escapeHtml(dashboard)}" target="_blank" style="color:${c.muted};text-decoration:underline;">Open your dashboard</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`
}

function textFooter(siteUrl: string) {
  return `\n\n--\nNadXBT Cashback\n${siteUrl}/cashback`
}

// ---------- account approved ----------

export function accountApprovedEmail(p: { name: string; siteUrl: string; referralCode?: string }): EmailContent {
  const name = firstName(p.name)
  const subject = "You're in: your NadXBT cashback account is approved"
  const preheader = "Upload your prop firm receipts and start earning cashback."
  const dashboard = `${p.siteUrl}/cashback`
  const code = p.referralCode
  const steps = [
    code
      ? `Buy your challenge at a partner firm, with code <strong style="color:${c.text};font-family:${mono};">${escapeHtml(code)}</strong> where the firm has one.`
      : "Buy your challenge at a partner firm.",
    "Upload the receipt from your dashboard.",
    "Add your payout wallet so your cashback can be sent.",
  ]
  const stepRows = steps
    .map(
      (s, i) => `
      <tr>
        <td width="34" valign="top" style="padding:10px 0;">
          <div style="width:26px;height:26px;border-radius:999px;background:${c.inset};border:1px solid ${c.border};font:600 13px/26px ${font};color:${c.primary};text-align:center;">${i + 1}</div>
        </td>
        <td valign="top" style="padding:13px 0 10px 8px;font:15px/22px ${font};color:${c.muted};">${s}</td>
      </tr>`,
    )
    .join("")

  const body = `
    ${paragraph(`Hey ${escapeHtml(name)}, your account has been approved. You can now submit purchases and earn cashback on them.`)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin-top:20px;">${stepRows}</table>
    ${button("Open your dashboard", dashboard)}`

  const text = [
    `Hey ${name},`,
    "",
    "Your NadXBT cashback account has been approved. You can now submit purchases and earn cashback on them.",
    "",
    `1. ${code ? `Buy your challenge at a partner firm, with code ${code} where the firm has one.` : "Buy your challenge at a partner firm."}`,
    "2. Upload the receipt from your dashboard.",
    "3. Add your payout wallet so your cashback can be sent.",
    "",
    `Open your dashboard: ${dashboard}`,
  ].join("\n")

  return {
    subject,
    preheader,
    html: layout({ preheader, badge: badge("Account approved", c.success), headline: "You're in.", body, siteUrl: p.siteUrl }),
    text: text + textFooter(p.siteUrl),
  }
}

// ---------- cashback in review ----------

export function cashbackInReviewEmail(p: {
  name: string
  siteUrl: string
  firm: string
  accountSizeCents: number
  amountPaidCents: number
  orderId: string
  purchaseDate: string
}): EmailContent {
  const name = firstName(p.name)
  const firm = p.firm || "Not set"
  const subject = `Got it: your ${oneLine(p.firm) || "prop firm"} purchase is in review`
  const preheader = "Reviews can take 24 to 48 hours. We'll email you once it's approved."
  const rows: Row[] = [
    { label: "Firm", value: firm, strong: true },
    ...(p.accountSizeCents > 0 ? [{ label: "Account size", value: formatUsd(p.accountSizeCents) }] : []),
    { label: "Amount paid", value: formatUsd(p.amountPaidCents) },
    { label: "Purchase date", value: formatDate(p.purchaseDate) },
    ...(p.orderId ? [{ label: "Order ID", value: p.orderId }] : []),
    { label: "Status", value: "In review" },
  ]

  const body = `
    ${paragraph(`Hey ${escapeHtml(name)}, we got your receipt. Your cashback is now in review.`)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:22px 0 0;">
      <tr>
        <td style="padding:14px 16px;background:${c.inset};border-left:3px solid ${c.warning};border-radius:8px;font:14px/21px ${font};color:${c.text};">
          Reviews can take <strong>24 to 48 hours</strong>. We'll email you as soon as it's approved.
        </td>
      </tr>
    </table>
    <div style="height:20px;line-height:20px;font-size:20px;">&nbsp;</div>
    ${detailTable(rows)}
    ${paragraph("If something above looks wrong, message Nad before it's approved.")}
    ${button("Track it on your dashboard", `${p.siteUrl}/cashback`)}`

  const text = [
    `Hey ${name},`,
    "",
    "We got your receipt. Your cashback is now in review.",
    "Reviews can take 24 to 48 hours. We'll email you as soon as it's approved.",
    "",
    ...rows.map((r) => `${r.label}: ${r.value}`),
    "",
    "If something above looks wrong, message Nad before it's approved.",
    "",
    `Track it on your dashboard: ${p.siteUrl}/cashback`,
  ].join("\n")

  return {
    subject,
    preheader,
    html: layout({ preheader, badge: badge("In review", c.warning), headline: "Your cashback is in review.", body, siteUrl: p.siteUrl }),
    text: text + textFooter(p.siteUrl),
  }
}

// ---------- cashback approved ----------

export function cashbackApprovedEmail(p: {
  name: string
  siteUrl: string
  firm: string
  amountPaidCents: number
  cashbackCents: number
  rateBp: number
  purchaseDate: string
  /** The buyer's saved payout network, or null if no wallet is saved yet. */
  payoutNetwork: string | null
}): EmailContent {
  const name = firstName(p.name)
  const firm = p.firm || "your firm"
  const earns = p.cashbackCents > 0
  const amount = formatUsd(p.cashbackCents)
  const subject = earns
    ? `Approved: ${amount} cashback on your ${oneLine(p.firm) || "prop firm"} purchase`
    : `Approved: your ${oneLine(p.firm) || "prop firm"} purchase`
  const preheader = earns
    ? p.payoutNetwork
      ? `${amount} is approved and will be sent to your ${p.payoutNetwork} wallet.`
      : `${amount} is approved. Add a payout wallet so it can be sent.`
    : "Your purchase is approved."

  const rows: Row[] = [
    { label: "Firm", value: p.firm || "Not set", strong: true },
    { label: "Amount paid", value: formatUsd(p.amountPaidCents) },
    { label: "Purchase date", value: formatDate(p.purchaseDate) },
    ...(earns ? [{ label: "Cashback rate", value: formatRate(p.rateBp) }] : []),
  ]

  const hero = earns
    ? `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:22px 0 20px;">
      <tr>
        <td align="center" style="text-align:center;padding:26px 16px;background:${c.inset};border:1px solid ${c.border};border-radius:12px;">
          <div style="font:600 12px/16px ${font};letter-spacing:1.4px;text-transform:uppercase;color:${c.muted};">Cashback approved</div>
          <div style="margin-top:8px;font:800 44px/50px ${font};color:${c.success};letter-spacing:-0.5px;">${escapeHtml(amount)}</div>
        </td>
      </tr>
    </table>`
    : `<div style="height:22px;line-height:22px;font-size:22px;">&nbsp;</div>`

  const payoutLine = !earns
    ? `This purchase doesn't earn cashback at ${escapeHtml(firm)}'s current rate, but it's approved and on your record.`
    : p.payoutNetwork
      ? `It will be sent to the ${escapeHtml(p.payoutNetwork)} wallet saved on your account.`
      : `<strong style="color:${c.text};">Add your payout wallet</strong> on your dashboard so it can be sent to you.`

  const body = `
    ${paragraph(`Hey ${escapeHtml(name)}, good news. Your ${escapeHtml(firm)} purchase has been approved.`)}
    ${hero}
    ${detailTable(rows)}
    ${paragraph(payoutLine)}
    ${button(earns && !p.payoutNetwork ? "Add your wallet" : "Open your dashboard", `${p.siteUrl}/cashback`)}`

  const text = [
    `Hey ${name},`,
    "",
    `Good news. Your ${firm} purchase has been approved.`,
    ...(earns ? ["", `Cashback approved: ${amount}`] : []),
    "",
    ...rows.map((r) => `${r.label}: ${r.value}`),
    "",
    !earns
      ? `This purchase doesn't earn cashback at ${firm}'s current rate, but it's approved and on your record.`
      : p.payoutNetwork
        ? `It will be sent to the ${p.payoutNetwork} wallet saved on your account.`
        : "Add your payout wallet on your dashboard so it can be sent to you.",
    "",
    `Open your dashboard: ${p.siteUrl}/cashback`,
  ].join("\n")

  return {
    subject,
    preheader,
    html: layout({
      preheader,
      badge: badge("Approved", c.success),
      headline: earns ? "Your cashback is approved." : "Your purchase is approved.",
      body,
      siteUrl: p.siteUrl,
    }),
    text: text + textFooter(p.siteUrl),
  }
}
