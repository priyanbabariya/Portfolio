import { getBlogPosts } from "@/data/blog";
import Link from "next/link";

export const metadata = {
  title: "Blog",
  description: "My thoughts on software development, life, and more.",
};

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <section>
      <h1 className="title mb-10">Blog</h1>
      {posts
        .sort((a, b) => {
          if (
            new Date(a.metadata.publishedAt) > new Date(b.metadata.publishedAt)
          ) {
            return -1;
          }
          return 1;
        })
        .map((post) => (
          <Link className="post" href={`/blog/${post.slug}`} key={post.slug}>
            <span>{post.metadata.title}</span>
            <time>{post.metadata.publishedAt}</time>
          </Link>
        ))}
    </section>
  );
}
