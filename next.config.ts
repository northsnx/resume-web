import type { NextConfig } from "next";
import { existsSync } from "node:fs";

const staticExport = process.env.RESUME_STATIC_EXPORT === "1" || existsSync(".openai/hosting.json");

const nextConfig: NextConfig = {
  output: staticExport ? "export" : undefined,
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  devIndicators: false,
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { agentFeedback: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
