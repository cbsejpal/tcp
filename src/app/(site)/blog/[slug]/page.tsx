import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MdxContent } from "@/components/MdxContent";
import { PostNav } from "@/components/PostNav";
import { RelatedPosts } from "@/components/RelatedPosts";
import { SeriesNav } from "@/components/SeriesNav";
import { TableOfContents } from "@/components/TableOfContents";
import { getAdjacentPosts, getRelatedPosts } from "@/lib/blog/navigation";
import { getAllPosts, getPostBySlug, getSeriesPosts } from "@/lib/blog/posts";
import {
  buildBlogPostingJsonLd,
  getPostUrl,
  serializeJsonLd,
} from "@/lib/blog/structured-data";
import { formatIsoDate } from "@/lib/format-date";
import { brand, getTopicLabel, siteUrl } from "@/site.config";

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
  const { title, description, pubDate, updatedDate, tags } = post.frontmatter;
  const url = getPostUrl(siteUrl, post.slug);
  return {
    title,
    description,
    // Every post is the original, so its canonical is its own URL.
    alternates: { canonical: url },
    // A page-level openGraph replaces the root one, so siteName is repeated.
    openGraph: {
      type: "article",
      url,
      siteName: brand.name,
      title,
      description,
      publishedTime: pubDate,
      modifiedTime: updatedDate ?? pubDate,
      tags: tags.map(getTopicLabel),
    },
  };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/blog/[slug]">) {
  const post = getPostBySlug((await params).slug);
  if (!post) notFound();
  const { frontmatter, content, readingTimeMinutes, headings } = post;
  const seriesPosts = frontmatter.series
    ? getSeriesPosts(frontmatter.series)
    : [];
  const allPosts = getAllPosts();
  const { older, newer } = getAdjacentPosts(allPosts, post.slug);
  const relatedPosts = getRelatedPosts(allPosts, post);
  const jsonLd = buildBlogPostingJsonLd({
    siteUrl,
    brandName: brand.name,
    post,
    topicLabel: getTopicLabel,
  });

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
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
                <Link
                  href={`/tags/${tag}`}
                  className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  {getTopicLabel(tag)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>
      <div className="py-10 xl:grid xl:grid-cols-[1fr_minmax(0,48rem)_1fr] xl:items-start">
        <div className="mx-auto w-full max-w-3xl px-6 xl:col-start-2">
          {frontmatter.series && (
            <SeriesNav
              series={frontmatter.series}
              posts={seriesPosts}
              currentSlug={post.slug}
            />
          )}
          <TableOfContents headings={headings} variant="inline" />
          <MdxContent source={content} />
          <RelatedPosts posts={relatedPosts} />
          <PostNav older={older} newer={newer} />
        </div>
        <div className="xl:col-start-3 xl:max-w-64 xl:pr-6">
          <TableOfContents headings={headings} variant="sidebar" />
        </div>
      </div>
    </article>
  );
}
