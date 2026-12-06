import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/blog/posts";
import { formatIsoDate } from "@/lib/format-date";
import { brand } from "@/site.config";

export const metadata: Metadata = {
  title: "Blog",
  description: brand.description,
};

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <div className="flex-1">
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
            {posts.map(({ slug, frontmatter, readingTimeMinutes }) => (
              <li
                key={slug}
                className={`rounded-xl border bg-surface p-6 shadow-sm transition hover:border-brand hover:shadow-md ${
                  frontmatter.pinned
                    ? "border-l-4 border-border border-l-highlight"
                    : "border-border"
                }`}
              >
                {frontmatter.pinned && (
                  <span className="inline-block rounded-full bg-highlight-soft px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-highlight">
                    Start Here
                  </span>
                )}
                <h2 className="mt-2 text-xl font-semibold">
                  <Link href={`/blog/${slug}`} className="hover:text-accent">
                    {frontmatter.title}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {frontmatter.updatedDate ? (
                    <time dateTime={frontmatter.updatedDate}>
                      Updated {formatIsoDate(frontmatter.updatedDate)}
                    </time>
                  ) : (
                    <time dateTime={frontmatter.pubDate}>
                      {formatIsoDate(frontmatter.pubDate)}
                    </time>
                  )}
                  {` · ${readingTimeMinutes} min read`}
                  {frontmatter.draft && " · Draft"}
                </p>
                <p className="mt-3 text-foreground/85">{frontmatter.description}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {frontmatter.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
