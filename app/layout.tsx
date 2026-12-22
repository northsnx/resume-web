import type { Metadata } from "next";
import { brandName } from "./brand";
import { siteUrl } from "./seo";
import "./globals.css";

// Public Search Console tag for the canonical MadeMeResume site.
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim() ||
  (siteUrl.origin === "https://resume-web-beryl.vercel.app"
    ? "pa0hLuGBjc8j5BIlSNl0O5wbuT0fPkPUCUuIMhGenlY"
    : undefined);

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: brandName,
  applicationName: brandName,
  verification: { google: googleVerification },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="th" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
