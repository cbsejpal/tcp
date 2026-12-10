import Link from "next/link";
import type { Post } from "@/lib/blog/posts";
import { formatIsoDate } from "@/lib/format-date";
import { getTopicLabel } from "@/site.config";

export type PostCardPost = Pick<
  Post,
  "slug" | "frontmatter" | "readingTimeMinutes"
>;

export type PostCardProps = {
  post: PostCardPost;
  headingLevel?: "h2" | "h3";
};

/** Reusable post summary card for /blog, homepage /, and future /tags/[tag] lists. */
export function PostCard({ post, headingLevel = "h2" }: PostCardProps) {
  const { slug, frontmatter, readingTimeMinutes } = post;
  const Heading = headingLevel;
  const hasUpdate =
    Boolean(frontmatter.updatedDate) &&
    frontmatter.updatedDate !== frontmatter.pubDate;
  const showBadges = frontmatter.pinned || Boolean(frontmatter.series);

  return (
    <article
      className={`rounded-xl border bg-surface p-6 shadow-sm transition hover:border-brand hover:shadow-md ${
        frontmatter.pinned
          ? "border-l-4 border-border border-l-highlight hover:border-l-highlight"
          : "border-border"
      }`}
    >
      {showBadges && (
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {frontmatter.pinned && (
            <span className="inline-block rounded-full bg-highlight-soft px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-highlight">
              Start Here
            </span>
          )}
          {frontmatter.series && (
            <span className="inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
              {frontmatter.series}
              {frontmatter.seriesOrder ? ` · Part ${frontmatter.seriesOrder}` : ""}
            </span>
          )}
        </div>
      )}

      <Heading className="text-xl font-semibold tracking-tight">
        <Link
          href={`/blog/${slug}`}
          className="rounded-sm hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {frontmatter.title}
        </Link>
      </Heading>

      <p className="mt-1.5 text-sm text-muted">
        <time dateTime={frontmatter.pubDate}>
          {formatIsoDate(frontmatter.pubDate)}
        </time>
        {hasUpdate && frontmatter.updatedDate && (
          <>
            {" · "}
            <time dateTime={frontmatter.updatedDate}>
              Updated {formatIsoDate(frontmatter.updatedDate)}
            </time>
          </>
        )}
        {` · ${readingTimeMinutes} min read`}
        {frontmatter.draft && " · Draft"}
      </p>

      <p className="mt-3 text-foreground/85">{frontmatter.description}</p>

      <ul aria-label="Topics" className="mt-4 flex flex-wrap gap-2">
        {frontmatter.tags.map((tag) => (
          <li
            key={tag}
            className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent"
          >
            <Link
              href={`/tags/${tag}`}
              className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {getTopicLabel(tag)}
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
