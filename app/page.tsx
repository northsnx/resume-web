import BlogSection from "./blog/BlogSection";
import { brandName } from "./brand";
import ExampleSection from "./examples/ExampleSection";
import JsonLd from "./JsonLd";
import LandingPage from "./LandingPage";
import { pageMetadata, siteUrl } from "./seo";

const description = "ทำเรซูเม่สมัครงานภาษาไทยหรืออังกฤษ เลือกจาก 6 เทมเพลต ดูตัวอย่างขณะเขียน แล้วดาวน์โหลด PDF ขนาด A4 ฟรี ไม่มีลายน้ำ ไม่ต้องสมัครสมาชิก";

export const metadata = pageMetadata({
  path: "/",
  title: "สร้างเรซูเม่ฟรี ภาษาไทยและอังกฤษ ดาวน์โหลด PDF",
  description,
  image: "/resume-preview.jpg",
  imageAlt: `ตัวอย่างเรซูเม่จาก ${brandName}`,
});

export default function Home() {
  return <>
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: brandName,
      url: siteUrl.href,
      description,
      inLanguage: "th",
    }}/>
    <LandingPage>
      <ExampleSection/>
      <BlogSection/>
    </LandingPage>
  </>;
}
