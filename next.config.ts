import type { NextConfig } from "next";

// A fully static site: every page is HTML built from content/ at build time, served from a CDN.
// cacheComponents and partialPrefetching are not supported with output: "export" (Next 16.5 docs).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
