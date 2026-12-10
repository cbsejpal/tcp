import Link from "next/link";
import type { Post } from "@/lib/blog/posts";

export type PostNavPost = Pick<Post, "slug" | "frontmatter">;

export interface PostNavProps {
  older?: PostNavPost;
  newer?: PostNavPost;
}

const linkClass =
  "group block h-full rounded-lg border border-border bg-surface p-4 transition hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** Older / newer post links under an article (zero client JS). */
export function PostNav({ older, newer }: PostNavProps) {
  if (!older && !newer) return null;

  return (
    <nav
      aria-label="More posts"
      className="mt-12 grid gap-3 border-t border-border pt-8 sm:grid-cols-2"
    >
      {older ? (
        <Link href={`/blog/${older.slug}`} rel="prev" className={linkClass}>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            ← Older
          </span>
          <span className="mt-1 block font-semibold group-hover:text-accent">
            {older.frontmatter.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" className="hidden sm:block" />
      )}
      {newer && (
        <Link
          href={`/blog/${newer.slug}`}
          rel="next"
          className={`${linkClass} sm:text-right`}
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            Newer →
          </span>
          <span className="mt-1 block font-semibold group-hover:text-accent">
            {newer.frontmatter.title}
          </span>
        </Link>
      )}
    </nav>
  );
}
