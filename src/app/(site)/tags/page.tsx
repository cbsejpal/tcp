import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/blog/posts";
import { getTopicCounts } from "@/lib/blog/tags";
import { brand, topics } from "@/site.config";

export const metadata: Metadata = {
  title: "Topics",
  description: `Browse ${brand.name} posts by topic.`,
};

export default function TagsIndexPage() {
  const activeTopics = getTopicCounts(getAllPosts(), topics);

  return (
    <div>
      <section className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-highlight">
            {brand.tagline}
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Topics</h1>
          <p className="mt-3 max-w-xl text-muted">
            Browse posts by topic. A topic appears here once it has a post.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-6 py-10">
        {activeTopics.length === 0 ? (
          <p className="text-muted">No topics yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {activeTopics.map((topic) => (
              <li key={topic.slug}>
                <Link
                  href={`/tags/${topic.slug}`}
                  className="group flex h-full items-baseline justify-between gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm transition hover:border-brand hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span className="font-semibold group-hover:text-accent">
                    {topic.label}
                  </span>
                  <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                    {topic.count === 1 ? "1 post" : `${topic.count} posts`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-8">
          <Link
            href="/blog"
            className="text-sm font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            ← All posts
          </Link>
        </p>
      </div>
    </div>
  );
}
