import type { Metadata } from "next";
import { brandName } from "./brand";
import { siteUrl } from "./seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: brandName,
  applicationName: brandName,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="th" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
