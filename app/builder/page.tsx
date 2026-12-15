import type { Metadata } from "next";
import Builder from "../Builder";
import { brandName } from "../brand";

export const metadata: Metadata = {
  title: `สร้างเรซูเม่ | ${brandName}`,
  description: "กรอกประสบการณ์และทักษะ เลือกเทมเพลต ดูตัวอย่างเรซูเม่ของคุณ แล้วดาวน์โหลดเป็น PDF",
  robots: { index: false, follow: true },
};

export default function BuilderPage() {
  return <Builder />;
}
