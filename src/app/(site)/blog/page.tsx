import type { Metadata } from "next";
import { PostCard } from "@/components/PostCard";
import { getAllPosts } from "@/lib/blog/posts";
import { brand } from "@/site.config";

export const metadata: Metadata = {
  title: "Blog",
  description: brand.description,
};

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <div>
      <section className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-highlight">
            {brand.tagline}
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Blog</h1>
          <p className="mt-3 max-w-xl text-muted">{brand.description}</p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-10">
        {posts.length === 0 ? (
          <p className="text-muted">No posts yet.</p>
        ) : (
          <ul className="space-y-5">
            {posts.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
