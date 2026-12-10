/**
 * Pure post URL + schema.org BlogPosting builders (no I/O, no Next.js
 * imports). Site-agnostic: the site URL, brand name, and topic labels are
 * injected. The author and publisher are the brand as an Organization, never
 * a person.
 */
export type StructuredDataPost = {
  slug: string;
  frontmatter: {
    title: string;
    description: string;
    pubDate: string;
    updatedDate?: string;
    tags: readonly string[];
    coverImage?: string;
  };
};

export type BlogPostingInput = {
  siteUrl: string;
  /** Brand name used for the Organization author and publisher. */
  brandName: string;
  post: StructuredDataPost;
  /** URL prefix for posts. Defaults to "/blog". */
  postBasePath?: string;
  /** Maps a tag slug to its display label. Defaults to the slug. */
  topicLabel?: (tag: string) => string;
};

/**
 * Absolute URL of a post. Every post is the original, so this is also its
 * canonical URL. Used by metadata and JSON-LD so they cannot drift apart.
 */
export function getPostUrl(
  siteUrl: string,
  slug: string,
  postBasePath = "/blog",
): string {
  return new URL(`${postBasePath}/${slug}`, siteUrl).toString();
}

export function buildBlogPostingJsonLd({
  siteUrl,
  brandName,
  post,
  postBasePath = "/blog",
  topicLabel = (tag) => tag,
}: BlogPostingInput) {
  const { frontmatter } = post;
  const url = getPostUrl(siteUrl, post.slug, postBasePath);
  const organization = {
    "@type": "Organization",
    name: brandName,
    url: new URL("/", siteUrl).toString(),
  };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: frontmatter.title,
    description: frontmatter.description,
    // Date-only (YYYY-MM-DD) is valid; we do not invent a time of day.
    datePublished: frontmatter.pubDate,
    dateModified: frontmatter.updatedDate ?? frontmatter.pubDate,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    inLanguage: "en",
    author: organization,
    publisher: organization,
    keywords: frontmatter.tags.map(topicLabel).join(", "),
    ...(frontmatter.coverImage
      ? { image: new URL(frontmatter.coverImage, siteUrl).toString() }
      : {}),
  };
}

/**
 * Serializes JSON-LD for inline embedding in a <script> tag. Escapes
 * characters that could end the script element or break the JS parser, so a
 * title containing "</script>" stays inert text.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
