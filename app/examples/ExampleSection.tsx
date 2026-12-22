import Link from "next/link";
import { ArrowRight, Backpack, Calculator, CodeXml, Folders, GraduationCap, Megaphone } from "lucide-react";
import { examples } from "./examples";
import "./directory.css";

const icons = new Map([
  ["fresh-graduate", GraduationCap], ["internship", Backpack], ["programmer", CodeXml],
  ["accountant", Calculator], ["marketing", Megaphone], ["admin", Folders],
]);

export default function ExampleSection() {
  return <section id="examples" tabIndex={-1} className="home-section career-directory" aria-labelledby="examples-heading">
    <div className="home-width">
      <h2 id="examples-heading">ตัวอย่างเรซูเม่<span className="blog-title-accent">ตามสายงาน</span></h2>
      <p>ดูวิธีเขียนทั้งภาษาไทยและอังกฤษ แล้วเลือกตัวอย่างเพื่อเริ่มฉบับของคุณ</p>
      <ul>
        {examples.map(sample => {
          const Icon = icons.get(sample.slug) ?? Folders;
          return <li key={sample.slug}>
            <Link href={`/examples/${sample.slug}/`} prefetch={false}>
              <span className="career-icon"><Icon size={25} aria-hidden="true"/></span>
              <span><strong>{sample.label}</strong><span lang="en">{sample.en.role}</span></span>
              <ArrowRight size={19} aria-hidden="true"/>
            </Link>
          </li>;
        })}
      </ul>
    </div>
  </section>;
}
