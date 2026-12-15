import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "../seo";
import BlogHeader from "./BlogHeader";
import { posts } from "./posts";
import "./archive.css";

const archiveTitle = "บล็อกเรซูเม่ทั้งหมด";

export const metadata = pageMetadata({
  path: "/blog/",
  title: "วิธีเขียนเรซูเม่ จัดพอร์ต และส่งใบสมัครงาน",
  description: "รวมบทความเขียนเรซูเม่ จัดพอร์ต และส่งใบสมัคร พร้อมตัวอย่างประโยคให้ลองปรับใช้กับงานของคุณ",
  image: posts[0].cover,
  imageAlt: `ภาพประกอบบทความ ${posts[0].title}`,
});

export default function BlogArchive() {
  return <div className="blog-reader">
    <BlogHeader href="/" label="กลับหน้าแรก"/>
    <main className="blog-archive">
      <header className="archive-heading">
        <h1 aria-label={archiveTitle}>บล็อก<span className="blog-title-accent">เรซูเม่</span>ทั้งหมด</h1>
        <p>ตั้งแต่บรรทัดแรกของเรซูเม่ ไปจนถึงอีเมลที่ส่งใบสมัคร</p>
      </header>
      <p className="archive-count">{posts.length} เรื่อง</p>
      <ul className="archive-grid" aria-label="รายการบทความ">
        {posts.map(post => <li key={post.slug}>
          <Link href={`/blog/${post.slug}/`} aria-labelledby={`archive-${post.slug}`}>
            <Image src={post.cover} width={960} height={640} alt=""
              sizes="(max-width: 600px) 94vw, (max-width: 900px) 46vw, 370px"/>
            <div className="archive-copy">
              <span>{post.topic}</span>
              <h2 id={`archive-${post.slug}`}>{post.title}</h2>
              <p>{post.deck}</p>
            </div>
          </Link>
        </li>)}
      </ul>
    </main>
  </div>;
}
