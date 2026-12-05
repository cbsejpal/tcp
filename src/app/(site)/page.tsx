import Link from "next/link";
import { getAllPosts } from "@/lib/blog/posts";
import { brand } from "@/site.config";

export default function Home() {
  const pinned = getAllPosts().find((post) => post.frontmatter.pinned);

  return (
    <div className="flex-1">
      <section className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-20">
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
                className="rounded-lg bg-highlight px-5 py-2.5 text-sm font-semibold text-background shadow-sm hover:opacity-90"
              >
                Start Here
              </Link>
            )}
            <Link
              href="/blog"
              className="rounded-lg border border-brand bg-surface px-5 py-2.5 text-sm font-semibold text-accent hover:bg-accent-soft"
            >
              Read the blog
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
