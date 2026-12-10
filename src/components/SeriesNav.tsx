import Link from "next/link";
import type { Post } from "@/lib/blog/posts";

export interface SeriesNavProps {
  series: string;
  posts: readonly Post[];
  currentSlug: string;
}

/** Ordered navigation card for multi-part post series (zero client JS). */
export function SeriesNav({ series, posts, currentSlug }: SeriesNavProps) {
  if (posts.length === 0) {
    return null;
  }

  const currentIndex = posts.findIndex((post) => post.slug === currentSlug);

  return (
    <nav
      aria-label={`Series: ${series}`}
      className="mb-8 rounded-lg border border-border bg-surface p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Series
          </p>
          <p className="mt-0.5 text-sm font-semibold text-foreground">
            {series}
          </p>
        </div>
        {currentIndex >= 0 && (
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
            Part {currentIndex + 1} of {posts.length}
          </span>
        )}
      </div>
      <ol className="mt-3 space-y-2 text-sm">
        {posts.map((post, index) => {
          const isCurrent = post.slug === currentSlug;
          const partNumber = post.frontmatter.seriesOrder ?? index + 1;
          return (
            <li key={post.slug} className="flex items-baseline gap-2">
              <span className="shrink-0 font-mono text-xs text-muted">
                {partNumber}.
              </span>
              {isCurrent ? (
                <span
                  aria-current="page"
                  className="font-semibold text-accent"
                >
                  {post.frontmatter.title}
                </span>
              ) : (
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-muted underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {post.frontmatter.title}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
