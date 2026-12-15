import type { MetadataRoute } from "next";
import { siteUrl } from "./seo";

// Prerender this single URL in both static export and Cache Components builds.
export function generateStaticParams() {
  return [{}];
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
