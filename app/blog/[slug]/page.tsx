import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, ChevronDown, FilePenLine, List, PenLine } from "lucide-react";
import { brandName } from "../../brand";
import { examples } from "../../examples/examples";
import JsonLd from "../../JsonLd";
import { pageMetadata, siteUrl } from "../../seo";
import BlogHeader from "../BlogHeader";
import ArticleText from "../ArticleText";
import { posts, type Post } from "../posts";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

async function getPost(params: Props["params"]) {
  const { slug } = await params;
  return posts.find(post => post.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost(params);
  return pageMetadata({
    path: `/blog/${post.slug}/`,
    type: "article",
    title: post.title,
    description: post.deck,
    image: post.cover,
    imageAlt: `ภาพประกอบบทความ ${post.title}`,
  });
}

export default async function BlogPost({ params }: Props) {
  const post = await getPost(params);
  return <div className="blog-reader">
    <BlogHeader href="/blog/" label="กลับไปที่บล็อก"/>
    <main className="reader-layout">
      <ArticleContent post={post}/>
    </main>
  </div>;
}

function ArticleContent({ post }: { post: Post }) {
  const sample = examples.find(item => item.article === post.slug);
  const position = posts.indexOf(post);
  const articleUrl = new URL(`/blog/${post.slug}/`, siteUrl).href;
  const relatedPosts = [...posts.slice(position + 1), ...posts.slice(0, position)].slice(0, 3);
  return <>
    <article className="reader-story">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting",
            mainEntityOfPage: articleUrl,
            headline: post.title,
            description: post.deck,
            image: new URL(post.cover, siteUrl).href,
            author: { "@type": "Organization", name: brandName, url: siteUrl.href },
            articleSection: post.topic,
            inLanguage: "th",
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "หน้าแรก", item: siteUrl.href },
              { "@type": "ListItem", position: 2, name: "บล็อกเรซูเม่ทั้งหมด", item: new URL("/blog/", siteUrl).href },
              { "@type": "ListItem", position: 3, name: post.title, item: articleUrl },
            ],
          },
        ],
      }}/>
      <figure className="reader-figure">
        <Image src={post.cover} alt="" width={960} height={640} loading="eager" fetchPriority="high"
          sizes="(max-width: 820px) 100vw, (max-width: 1230px) 67vw, 800px"/>
        <figcaption>ภาพประกอบสร้างด้วย AI</figcaption>
      </figure>
      <div className="reader-story-copy">
        <header className="reader-heading">
          <p className="reader-meta">
            <span className="reader-topic">{post.topic}</span>
            <span><PenLine size={14} aria-hidden="true"/> โดย {brandName}</span>
          </p>
          <h1>{post.title.split(" ").map((phrase, index) => (
            <Fragment key={index}>{index > 0 && " "}<span>{phrase}</span></Fragment>
          ))}</h1>
          <p className="reader-deck">{post.deck}</p>
        </header>
        <p className="reader-intro">{post.intro}</p>
        <details className="reader-contents">
          <summary><List size={18} aria-hidden="true"/>ในบทความนี้<ChevronDown size={16} aria-hidden="true"/></summary>
          <nav aria-label="สารบัญบทความ"><ol>
            {post.passages.map((passage, index) => <li key={passage.heading}>
              <a href={`#${post.slug}-${index + 1}`}>{passage.heading}</a>
            </li>)}
          </ol></nav>
        </details>
        <ArticleText post={post}/>
        {sample && <Link className="article-example" href={`/examples/${sample.slug}/`}>
          ดูตัวอย่างเรซูเม่{sample.label} <ArrowRight size={17} aria-hidden="true"/>
        </Link>}
      </div>
    </article>
    <aside className="reader-sidebar" aria-label="อ่านต่อและสร้างเรซูเม่">
      <nav className="related-stories" aria-labelledby="related-heading">
        <h2 id="related-heading"><BookOpen size={19} aria-hidden="true"/>บทความแนะนำ</h2>
        <ul>
          {relatedPosts.map(item => (
            <li key={item.slug}>
              <Link href={`/blog/${item.slug}/`} aria-label={item.title}>
                <Image src={item.cover} alt="" width={960} height={640} sizes="88px"/>
                <span className="related-copy">
                  <span>{item.topic}</span>
                  <strong>{item.title}</strong>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="reader-all" href="/blog/">ดูบทความทั้งหมด <ArrowRight size={16}/></Link>
      </nav>
      <section className="reader-builder" aria-labelledby="reader-builder-heading">
        <div className="reader-builder-head">
          <h2 id="reader-builder-heading">เรซูเม่ของคุณ</h2>
          <Image src="/brand.svg" alt="" width={40} height={42}/>
        </div>
        <p>เลือกเทมเพลต เขียนประสบการณ์ของคุณ แล้วดาวน์โหลดเป็น PDF</p>
        <Link href="/builder/"><FilePenLine size={16} aria-hidden="true"/> เริ่มสร้างเรซูเม่</Link>
      </section>
    </aside>
  </>;
}
