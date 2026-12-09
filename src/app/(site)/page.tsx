import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { getAllPosts } from "@/lib/blog/posts";
import { brand, topics } from "@/site.config";

const MAX_LATEST_POSTS = 5;

export default function Home() {
  const posts = getAllPosts();
  const pinned = posts.find((post) => post.frontmatter.pinned);
  const latestPosts = posts
    .filter((post) => post.slug !== pinned?.slug)
    .slice(0, MAX_LATEST_POSTS);

  const topicCounts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.frontmatter.tags) {
      topicCounts.set(tag, (topicCounts.get(tag) ?? 0) + 1);
    }
  }
  const activeTopics = topics
    .map((topic) => ({ ...topic, count: topicCounts.get(topic.slug) ?? 0 }))
    .filter((topic) => topic.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div>
      <section className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-wide text-highlight">
            {brand.tagline}
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            <span className="text-accent">The Cloud</span>{" "}
            <span className="text-highlight">Pundit</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">{brand.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {pinned && (
              <Link
                href={`/blog/${pinned.slug}`}
                className="rounded-lg bg-highlight px-5 py-2.5 text-sm font-semibold text-background shadow-sm hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Start Here
              </Link>
            )}
            <Link
              href="/blog"
              className="rounded-lg border border-brand bg-surface px-5 py-2.5 text-sm font-semibold text-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Read the blog
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-12 px-6 py-12">
        {pinned && (
          <section aria-labelledby="start-here-heading">
            <h2
              id="start-here-heading"
              className="mb-4 border-l-4 border-highlight pl-3 text-2xl font-semibold tracking-tight"
            >
              Start Here
            </h2>
            <PostCard post={pinned} headingLevel="h3" />
          </section>
        )}

        {latestPosts.length > 0 && (
          <section aria-labelledby="latest-posts-heading">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2
                id="latest-posts-heading"
                className="border-l-4 border-highlight pl-3 text-2xl font-semibold tracking-tight"
              >
                Latest Posts
              </h2>
              <Link
                href="/blog"
                className="text-sm font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                All posts →
              </Link>
            </div>
            <ul className="space-y-5">
              {latestPosts.map((post) => (
                <li key={post.slug}>
                  <PostCard post={post} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {activeTopics.length > 0 && (
          <section aria-labelledby="topics-heading">
            <h2
              id="topics-heading"
              className="mb-4 border-l-4 border-highlight pl-3 text-2xl font-semibold tracking-tight"
            >
              Topics
            </h2>
            <ul className="flex flex-wrap gap-2">
              {activeTopics.map((topic) => (
                <li
                  key={topic.slug}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-sm font-medium text-accent"
                >
                  {topic.label}
                  <span className="ml-1.5 text-muted">{topic.count}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
