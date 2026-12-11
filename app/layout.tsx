import type { Metadata } from "next";
import { brandName } from "./brand";
import "./globals.css";

export const metadata: Metadata = {
  title: `${brandName} | สร้างเรซูเม่ฟรี ภาษาไทยและอังกฤษ`,
  applicationName: brandName,
  description: "สร้างเรซูเม่ภาษาไทยและอังกฤษ เลือกเทมเพลต ดูตัวอย่าง และดาวน์โหลดเป็น PDF ขนาด A4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="th" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
