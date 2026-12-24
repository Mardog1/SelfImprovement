import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Browsers keep the pictures for a month instead of asking again on every page.
  headers: async () => [
    { source: "/emoji/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=31536000" }] },
  ],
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
