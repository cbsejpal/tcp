import { PostCard, type PostCardPost } from "@/components/PostCard";

export interface RelatedPostsProps {
  posts: readonly PostCardPost[];
}

/** Build-time related posts under an article (zero client JS). */
export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section
      aria-labelledby="related-posts-heading"
      className="mt-12 border-t border-border pt-8"
    >
      <h2
        id="related-posts-heading"
        className="mb-4 border-l-4 border-highlight pl-3 text-xl font-semibold tracking-tight"
      >
        Related posts
      </h2>
      <ul className="space-y-4">
        {posts.map((post) => (
          <li key={post.slug}>
            <PostCard post={post} headingLevel="h3" />
          </li>
        ))}
      </ul>
    </section>
  );
}
