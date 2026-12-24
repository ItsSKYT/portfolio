import type { NextConfig } from "next";

/**
 * Two build modes:
 *  - default: server build for `next start` (the VPS runs it under pm2 behind Cloudflare Tunnel)
 *  - STATIC_EXPORT=1: static export to out/ (Cloudflare Pages or any static host)
 * The default must stay the server build: `next start` re-reads this file and refuses to run with output: "export".
 */
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export" as const } : {}),
  // Rustify is called Oxytone since 12.2026; old links keep working (redirects need the server build).
  ...(staticExport
    ? {}
    : {
        redirects: async () => [
          { source: "/projekty/rustify", destination: "/projekty/oxytone", permanent: true },
          { source: "/en/projects/rustify", destination: "/en/projects/oxytone", permanent: true },
        ],
      }),
  images: { unoptimized: true },
  // Polish and English have separate root layouts, so the 404 page lives in app/global-not-found.tsx.
  experimental: { globalNotFound: true },
};

export default nextConfig;
