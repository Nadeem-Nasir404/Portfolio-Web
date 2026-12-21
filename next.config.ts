import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Receipts are up to 5 MB. On Vercel they upload straight to Blob storage instead;
      // this only matters for local runs without a Blob token.
      bodySizeLimit: "6mb",
    },
  },
  async redirects() {
    return [
      { source: "/tier-list", destination: "/deals", permanent: true },
      { source: "/lab", destination: "/deals", permanent: true },
      // The old address keeps working, but every page now lives on nadxbt.com.
      // Preview deployments use other hosts, so they are not affected.
      {
        source: "/:path*",
        has: [{ type: "host", value: "nadxbt.vercel.app" }],
        destination: "https://nadxbt.com/:path*",
        permanent: true,
      },
    ]
  },
  async headers() {
    const privateHeaders = [
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Cache-Control", value: "private, no-store" },
      { key: "X-Frame-Options", value: "DENY" },
    ]
    const siteHeaders = [
      {
        key: "Content-Security-Policy",
        value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
      },
    ]
    return [
      { source: "/:path*", headers: siteHeaders },
      { source: "/cashback", headers: privateHeaders },
      { source: "/cashback/:path*", headers: privateHeaders },
    ]
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
