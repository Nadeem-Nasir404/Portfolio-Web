# NadXBT — The Alpha Lab

Personal site for Nadeem Nasir (Nad / NadXBT). Onchain perps, NQ, and gold, plus prop-firm deals under the code **NADXBT** and a free Discord for The Alpha Lab.

Stack: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion. Dark theme. No database and no contact form.

## Edit the site

All partners, links, the referral code, stats, timeline, tier list, FAQ, and draft notes live in one file:

`src/content/site.ts`

Each firm has an official site, a public perk, and an optional code. `referralUrl` currently matches the official site. Replace it with Nad's personal link when that URL exists. A, B, and C on the tier list are open slots on purpose. o2 and Northbook are flagged `verify`.

Profile images:

- `public/avatar.jpg` — X profile photo
- `public/banner.jpg` — X header

After the production domain is known, set `NEXT_PUBLIC_SITE_URL` (for example `https://example.com`) so canonical URLs, Open Graph, and the sitemap use that host. On Vercel the production host is used when the variable is unset.

## Local

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run lint
npm run build
```

## Deploy on Vercel

1. Import the GitHub repo [Nadeem-Nasir404/Portfolio-Web](https://github.com/Nadeem-Nasir404/Portfolio-Web).
2. Framework preset: **Next.js**. Leave the build command as `npm run build` and the output as the Next.js default. No extra install flags.
3. Optional environment variable: `NEXT_PUBLIC_SITE_URL` = the public domain, including `https://`.
4. Deploy. The site is static content with no secrets, database, or server form.

A custom domain can be added later in the Vercel project under Domains. Point DNS at Vercel, then set `NEXT_PUBLIC_SITE_URL` to that domain and redeploy so share cards and the sitemap match it.
