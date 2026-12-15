import type { Metadata } from "next";
import { brandName } from "./brand";

export const siteUrl = new URL("/", process.env.SITE_URL || "https://resume-web-beryl.vercel.app");

type PageDetails = {
  path: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  type?: "website" | "article";
};

export function pageMetadata({ path, title, description, image, imageAlt, type = "website" }: PageDetails): Metadata {
  const pageTitle = `${title} | ${brandName}`;
  const images = [{ url: new URL(image, siteUrl), alt: imageAlt }];
  return {
    title: pageTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      type, locale: "th_TH", siteName: brandName, url: path, title: pageTitle, description, images,
    },
    twitter: { card: "summary_large_image", title: pageTitle, description, images },
  };
}
