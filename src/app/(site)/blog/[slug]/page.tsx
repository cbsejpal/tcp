import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MdxContent } from "@/components/MdxContent";
import { getAllPosts, getPostBySlug } from "@/lib/blog/posts";
import { formatIsoDate } from "@/lib/format-date";

// Only slugs returned below exist; anything else is a 404 (pure SSG).
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPostBySlug((await params).slug);
  if (!post) return {};
  return {
    title: post.frontmatter.title,
    description: post.frontmatter.description,
  };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/blog/[slug]">) {
  const post = getPostBySlug((await params).slug);
  if (!post) notFound();
  const { frontmatter, content, readingTimeMinutes } = post;

  return (
    <article className="flex-1">
      <header className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Link href="/blog" className="text-sm font-medium text-accent hover:underline">
            ← All posts
          </Link>
          {frontmatter.pinned && (
            <span className="ml-3 inline-block rounded-full bg-highlight-soft px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-highlight">
              Start Here
            </span>
          )}
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            {frontmatter.title}
          </h1>
          <p className="mt-3 text-sm text-muted">
            <time dateTime={frontmatter.pubDate}>
              Published {formatIsoDate(frontmatter.pubDate)}
            </time>
            {frontmatter.updatedDate &&
              frontmatter.updatedDate !== frontmatter.pubDate && (
                <>
                  {" · "}
                  <time dateTime={frontmatter.updatedDate}>
                    Updated {formatIsoDate(frontmatter.updatedDate)}
                  </time>
                </>
              )}
            {` · ${readingTimeMinutes} min read`}
          </p>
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
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-6 py-10">
        <MdxContent source={content} />
      </div>
    </article>
  );
}
