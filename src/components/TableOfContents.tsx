import type { Heading } from "@/lib/blog/posts";

export interface TableOfContentsProps {
  headings: readonly Heading[];
  variant?: "inline" | "sidebar";
}

/** Zero-JS server-rendered table of contents built from H2/H3 headings. */
export function TableOfContents({
  headings,
  variant = "inline",
}: TableOfContentsProps) {
  if (headings.length < 2) {
    return null;
  }

  const list = (
    <ol className="space-y-1.5 text-sm">
      {headings.map((heading) => (
        <li key={heading.id} className={heading.depth === 3 ? "pl-3.5" : ""}>
          <a
            href={`#${heading.id}`}
            className="block rounded py-0.5 leading-snug text-muted transition hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (variant === "sidebar") {
    return (
      <aside className="hidden xl:block">
        <nav
          aria-label="Table of contents"
          className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto border-l border-border pl-4"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
            On this page
          </p>
          {list}
        </nav>
      </aside>
    );
  }

  return (
    <details className="mb-8 rounded-lg border border-border bg-surface px-4 py-3 xl:hidden">
      <summary className="cursor-pointer select-none text-xs font-semibold uppercase tracking-wide text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        On this page
      </summary>
      <nav
        aria-label="Table of contents"
        className="mt-3 border-t border-border pt-3"
      >
        {list}
      </nav>
    </details>
  );
}
