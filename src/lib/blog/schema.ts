import { z } from "zod";
import { topics } from "../../site.config.ts";

/**
 * Zod schema for post frontmatter (the Bean Validation equivalent).
 * Source of truth for docs/blog-publishing-contract.md.
 *
 * Site-agnostic: the allowed tags are passed in, so another repo can reuse
 * this file unchanged and supply its own topic list.
 */

// YAML parsers turn an unquoted `2026-12-03` into a Date. Normalize to a string.
const isoDate = z.preprocess(
  (value) =>
    value instanceof Date ? value.toISOString().slice(0, 10) : value,
  z.iso.date(),
);

export function createPostSchema(topicSlugs: readonly [string, ...string[]]) {
  return z
    .object({
      title: z.string().min(10).max(120),
      description: z.string().min(40).max(200),
      pubDate: isoDate,
      updatedDate: isoDate.optional(),
      draft: z.boolean().default(false),
      pinned: z.boolean().default(false),
      featured: z.boolean().default(false),
      tags: z.array(z.enum(topicSlugs)).min(1).max(6),
      series: z.string().min(1).optional(),
      seriesOrder: z.number().int().positive().optional(),
      coverImage: z.string().startsWith("/").optional(),
      coverAlt: z.string().min(1).optional(),
      canonicalUrl: z.union([z.literal(""), z.url()]).optional(),
    })
    .strict()
    .refine((post) => !post.coverImage || !!post.coverAlt, {
      message: "coverAlt is required when coverImage is set",
      path: ["coverAlt"],
    })
    .refine((post) => !post.seriesOrder || !!post.series, {
      message: "seriesOrder requires series",
      path: ["seriesOrder"],
    })
    .refine((post) => !post.updatedDate || post.updatedDate >= post.pubDate, {
      message: "updatedDate must not be before pubDate",
      path: ["updatedDate"],
    });
}

const topicSlugs = topics.map((t) => t.slug) as [string, ...string[]];

export const postSchema = createPostSchema(topicSlugs);
export type PostFrontmatter = z.infer<typeof postSchema>;
