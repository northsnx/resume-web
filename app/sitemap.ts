import type { MetadataRoute } from "next";
import { posts } from "./blog/posts";
import { examples } from "./examples/examples";
import { siteUrl } from "./seo";

// Prerender this single URL in both static export and Cache Components builds.
export function generateStaticParams() {
  return [{}];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/blog/",
    ...posts.map(post => `/blog/${post.slug}/`),
    ...examples.map(sample => `/examples/${sample.slug}/`),
  ];
  return paths.map(path => ({ url: new URL(path, siteUrl).href }));
}
