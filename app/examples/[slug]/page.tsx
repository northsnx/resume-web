import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, FilePenLine, Lightbulb, Mail, MapPin } from "lucide-react";
import BlogHeader from "../../blog/BlogHeader";
import { posts } from "../../blog/posts";
import { brandName } from "../../brand";
import JsonLd from "../../JsonLd";
import { entriesFor, headings, type Resume } from "../../resume";
import { pageMetadata, siteUrl } from "../../seo";
import { exampleResume, examples } from "../examples";
import "../example.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return examples.map(({ slug }) => ({ slug }));
}

async function getExample(params: Props["params"]) {
  const { slug } = await params;
  return examples.find(sample => sample.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const sample = await getExample(params);
  return pageMetadata({
    path: `/examples/${sample.slug}/`,
    title: `ตัวอย่างเรซูเม่${sample.label} ภาษาไทยและอังกฤษ`,
    description: sample.description,
    image: "/resume-preview.jpg",
    imageAlt: `สร้างเรซูเม่ด้วย ${brandName}`,
  });
}

function SampleDocument({ data }: { data: Resume }) {
  const labels = headings[data.headingLang];
  return <article className="career-document" lang={data.headingLang} aria-label={data.role}>
    <header>
      <h2>{data.firstName} {data.lastName}</h2>
      <p>{data.role}</p>
      <div className="career-contact">
        <span><Mail size={15} aria-hidden="true"/>{data.email}</span>
        <span><MapPin size={15} aria-hidden="true"/>{data.location}</span>
      </div>
    </header>
    <h3>{labels.summary}</h3>
    <p>{data.summary}</p>
    {data.sections.map(section => {
      const kind = section.kind;
      const entries = entriesFor(data, section);
      const text = kind === "skills" || kind === "languages" ? data[kind] : "";
      if (!entries.length && !text) return null;
      return <section key={section.id}>
        <h3>{labels[kind]}</h3>
        {text && <p>{text}</p>}
        {entries.map(entry => <div key={entry.id}>
          <div className="career-entry">
            <strong>{entry.title}</strong>
            <span>{entry.period}</span>
          </div>
          <p>{entry.organization}</p>
          {entry.detail && <ul>
            {entry.detail.split("\n").map(line => <li key={line}>{line}</li>)}
          </ul>}
        </div>)}
      </section>;
    })}
  </article>;
}

export default async function ExamplePage({ params }: Props) {
  const sample = await getExample(params);
  const post = posts.find(item => item.slug === sample.article);
  const title = `ตัวอย่างเรซูเม่${sample.label}`;
  return <div className="blog-reader career-page">
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "หน้าแรก", item: siteUrl.href },
        { "@type": "ListItem", position: 2, name: title, item: new URL(`/examples/${sample.slug}/`, siteUrl).href },
      ],
    }}/>
    <BlogHeader href="/#examples" label="ดูตัวอย่างทั้งหมด"/>
    <main className="career-layout">
      <header className="career-intro">
        <h1>ตัวอย่างเรซูเม่<wbr/><span className="blog-title-accent">{sample.label}</span></h1>
        <p>{sample.description}</p>
      </header>
      <form className="career-viewer" method="get" action="/builder/">
        <input type="hidden" name="example" value={sample.slug}/>
        <div className="career-tools">
          <div className="career-languages" role="radiogroup" aria-label="ภาษาตัวอย่าง">
            <label><input type="radio" name="lang" value="th" defaultChecked/>ภาษาไทย</label>
            <label lang="en"><input type="radio" name="lang" value="en"/>English</label>
          </div>
          <button type="submit"><FilePenLine size={18} aria-hidden="true"/>ใช้ตัวอย่างนี้สร้างเรซูเม่</button>
        </div>
        <SampleDocument data={exampleResume(sample, "th")}/>
        <SampleDocument data={exampleResume(sample, "en")}/>
      </form>
      <aside className="career-tips">
        <h2><Lightbulb size={21} aria-hidden="true"/>วิธีปรับให้เป็นเรซูเม่ของคุณ</h2>
        <ul>
          {sample.tips.map(tip => <li key={tip}><Check size={17} aria-hidden="true"/>{tip}</li>)}
        </ul>
        <p>ตัวอย่างนี้ใช้ข้อมูลสมมติ เมื่อเปิดเป็นฉบับใหม่แล้ว ให้เปลี่ยนชื่อ อีเมล และรายละเอียดผลงานเป็นของคุณก่อนส่งสมัครงาน</p>
        {post && <Link href={`/blog/${post.slug}/`}>{post.title}<ArrowUpRight size={18} aria-hidden="true"/></Link>}
      </aside>
    </main>
  </div>;
}
