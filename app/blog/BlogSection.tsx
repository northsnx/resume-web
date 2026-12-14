import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { posts } from "./posts";
import "./blog.css";

export default function BlogSection() {
  const [featured, ...otherStories] = posts.slice(0, 3);

  return <section id="blog" tabIndex={-1} className="home-section blog-section" aria-labelledby="blog-heading">
    <div className="home-width">
      <div className="blog-head">
        <h2 id="blog-heading">บล็อก<span className="blog-title-accent">เขียนเรซูเม่</span></h2>
        <Link className="blog-all-link" href="/blog/">ดูบทความทั้งหมด <ArrowRight size={17} aria-hidden="true"/></Link>
      </div>

      <Link id="recommended-story" className="lead-story" href={`/blog/${featured.slug}/`}
        aria-labelledby="recommended-title" aria-describedby="recommended-reason">
        <div className="lead-copy">
          <span className="lead-label"><BookOpen size={17} aria-hidden="true"/>บทความแนะนำ</span>
          <h3 id="recommended-title">{featured.title.split(" ").map((phrase, index) => (
            <Fragment key={index}>{index > 0 && " "}<span>{phrase}</span></Fragment>
          ))}</h3>
          <p id="recommended-reason">{featured.deck}</p>
          <span className="story-read">อ่านพร้อมดูตัวอย่าง <ArrowRight size={17} aria-hidden="true"/></span>
        </div>
        <div className="lead-art">
          <Image src={featured.cover} alt="" width={960} height={640}
            sizes="(max-width: 720px) 90vw, (max-width: 1400px) 45vw, 560px"/>
        </div>
      </Link>

      <div className="other-stories">
        {otherStories.map(post => (
          <Link key={post.slug} className="short-story" href={`/blog/${post.slug}/`} aria-labelledby={`title-${post.slug}`}>
            <Image src={post.cover} alt="" width={960} height={640} sizes="(max-width: 540px) 80px, 110px"/>
            <div>
              <span className="story-topic">{post.topic}</span>
              <h3 id={`title-${post.slug}`}>{post.title}</h3>
            </div>
            <span className="story-read" aria-hidden="true"><ArrowRight size={17}/></span>
          </Link>
        ))}
      </div>
    </div>
  </section>;
}
