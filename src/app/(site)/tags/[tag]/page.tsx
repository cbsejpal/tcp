import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/PostCard";
import { getAllPosts } from "@/lib/blog/posts";
import { getPostsByTag, getTopicCounts } from "@/lib/blog/tags";
import { brand, topics } from "@/site.config";

// Only topics with at least one post get a page; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getTopicCounts(getAllPosts(), topics).map((topic) => ({
    tag: topic.slug,
  }));
}

function findActiveTopic(slug: string) {
  return getTopicCounts(getAllPosts(), topics).find(
    (topic) => topic.slug === slug,
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/tags/[tag]">): Promise<Metadata> {
  const topic = findActiveTopic((await params).tag);
  if (!topic) return {};
  return {
    title: topic.label,
    description: `${brand.name} posts about ${topic.label}.`,
  };
}

export default async function TagPage({ params }: PageProps<"/tags/[tag]">) {
  const topic = findActiveTopic((await params).tag);
  if (!topic) notFound();

  const posts = getPostsByTag(getAllPosts(), topic.slug);

  return (
    <div>
      <section className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-14">
          <Link
            href="/tags"
            className="text-sm font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            ← All topics
          </Link>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            {topic.label}
          </h1>
          <p className="mt-3 text-muted">
            {posts.length === 1 ? "1 post" : `${posts.length} posts`}
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-6 py-10">
        <ul className="space-y-5">
          {posts.map((post) => (
            <li key={post.slug}>
              <PostCard post={post} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
