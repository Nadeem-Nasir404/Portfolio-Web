# NadXBT — The Alpha Lab

Personal site for Nadeem Nasir (Nad / NadXBT). Onchain perps, NQ, and gold, plus prop-firm deals under the code **NADXBT** and a free Discord for The Alpha Lab.

Stack: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Postgres (Neon), Vercel Blob. Dark theme by default. No contact form.

The public pages are static. `/cashback` is a private area where buyers upload receipts and the admin reviews and pays cashback.

## Edit the site

All partners, links, the referral code, stats, timeline, tier list and FAQ live in one file:

`src/content/site.ts`

Each firm has an official site, a public perk, and an optional code. `referralUrl` is Nad's own referral link. Firms with `cta: "dm"` show a DM button instead of a link.

Profile images:

- `public/avatar.jpg` — X profile photo

After the production domain is known, set `NEXT_PUBLIC_SITE_URL` (for example `https://example.com`) so canonical URLs, Open Graph, and the sitemap use that host. On Vercel the production host is used when the variable is unset.

## Local

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The cashback area needs these environment variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string. Tables are created on first use. |
| `CASHBACK_ADMIN_PASSWORD` | Password for `/cashback/admin`. |
| `BLOB_READ_WRITE_TOKEN` | Private receipt storage. Keep it marked Sensitive in Vercel. Without it, local runs save to disk. |
| `DISCORD_WEBHOOK_URL` | Optional. Pings a private channel when a buyer submits a purchase. |
| `RESEND_API_KEY` | Optional. Turns on email through [Resend](https://resend.com): password reset links and the buyer emails below. Without it, no email is sent. |
| `RESEND_FROM` | Sender, e.g. `NadXBT <cashback@yourdomain.com>`. The domain must be verified in Resend. Without it, Resend's test sender is used, which only delivers to the Resend account's own address. |
| `RESEND_REPLY_TO` | Optional. Where replies to buyer emails go. |

Buyers get an email when their account is approved, when a purchase they submit goes into review (24 to 48 hours), and when that purchase is approved. Emails send after the page responds, so a mail problem never blocks an approval or a submission; failures show in the server logs as `Email failed (...)`.

To see the emails with sample data, run `node scripts/email-preview.mts` and open the files in `email-previews/`.

Receipt reading goes through Vercel AI Gateway, which needs a card on the Vercel account. Without it, buyers type the details.

```bash
npm run lint
npm test
npm run build
```

## Deploy on Vercel

1. Import the GitHub repo [Nadeem-Nasir404/Portfolio-Web](https://github.com/Nadeem-Nasir404/Portfolio-Web).
2. Framework preset: **Next.js**. Leave the build command as `npm run build` and the output as the Next.js default. No extra install flags.
3. Optional environment variable: `NEXT_PUBLIC_SITE_URL` = the public domain, including `https://`.
4. Set the cashback variables above, then deploy.

A custom domain can be added later in the Vercel project under Domains. Point DNS at Vercel, then set `NEXT_PUBLIC_SITE_URL` to that domain and redeploy so share cards and the sitemap match it.
