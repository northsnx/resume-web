import type { Post } from "./posts";

export default function ArticleText({ post }: { post: Post }) {
  return <div className="article-text">
    {post.passages.map((passage, index) => <section key={passage.heading}>
      <h2 id={`${post.slug}-${index + 1}`} tabIndex={-1}>{passage.heading}</h2>
      {passage.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {passage.examples && <dl className="writing-examples">
        {passage.examples.map(example => <div key={example.label}>
          <dt>{example.label}</dt><dd>{example.text}</dd>
        </div>)}
      </dl>}
    </section>)}
  </div>;
}
