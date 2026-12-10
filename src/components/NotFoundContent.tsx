import Link from "next/link";

/**
 * Shared 404 body. Rendered by the root `app/not-found.tsx` (unmatched URLs,
 * no site shell) and `(site)/not-found.tsx` (`notFound()` inside the shell).
 */
export function NotFoundContent() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-wide text-highlight">
        404
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="mt-3 max-w-xl text-muted">
        That page does not exist or has moved. Try the home page or the blog.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-lg bg-highlight px-5 py-2.5 text-sm font-semibold text-background shadow-sm hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Home
        </Link>
        <Link
          href="/blog"
          className="rounded-lg border border-brand bg-surface px-5 py-2.5 text-sm font-semibold text-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Read the blog
        </Link>
      </div>
    </div>
  );
}
