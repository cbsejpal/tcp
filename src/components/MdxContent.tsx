import {
  isValidElement,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode, {
  type Options as RehypePrettyCodeOptions,
} from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { Callout } from "@/components/Callout";
import { CopyCodeButton } from "@/components/CopyCodeButton";
import { Mermaid } from "@/components/Mermaid";

/**
 * Server-side MDX renderer (build-time SSG).
 * - remark-gfm: tables, task lists, strikethrough.
 * - rehype-slug: heading ids matching extractHeadings() in src/lib/blog/posts.ts.
 * - rehype-pretty-code: build-time dual-theme Shiki highlighting + CopyCodeButton.
 * - Callout: server-rendered note/tip/warning/tradeoff blocks.
 * - Mermaid: lazy client-side SVG rendering for fenced ```mermaid blocks.
 */
export const prettyCodeOptions: RehypePrettyCodeOptions = {
  theme: {
    light: "github-light",
    dark: "github-dark",
  },
  // Use our --surface / --border palette instead of Shiki's built-in backgrounds.
  keepBackground: false,
  // Keep inline `code` styled by our pill component instead of Shiki tokens.
  bypassInlineCode: true,
  // Ensure untagged ``` blocks (e.g. ASCII diagrams) share the same figure markup.
  defaultLang: { block: "plaintext" },
  onVisitLine(node) {
    // Prevent empty lines from collapsing inside Shiki's CSS Grid code layout.
    if (node.children.length === 0) {
      node.children = [{ type: "text", value: " " }];
    }
  },
  transformers: [
    {
      // Preserve the exact pre-highlighted source for CopyCodeButton (stripped before DOM).
      pre(node) {
        node.properties["data-raw"] = this.source;
      },
    },
  ],
};

function extractPlainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return "";
}
const linkClass =
  "text-accent underline underline-offset-4 hover:text-highlight";

function MdxLink({ href, children, ...rest }: ComponentPropsWithoutRef<"a">) {
  // Internal routes and in-page anchors use client-side navigation.
  if (href?.startsWith("/") || href?.startsWith("#")) {
    return (
      <Link href={href} className={linkClass} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClass}
      {...rest}
    >
      {children}
    </a>
  );
}

const components = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2 className="mt-12 mb-4 scroll-mt-24 border-l-4 border-highlight pl-3 text-2xl font-semibold tracking-tight" {...props} />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3 className="mt-8 mb-2 scroll-mt-24 text-xl font-semibold text-accent" {...props} />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p className="my-4 leading-7" {...props} />
  ),
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul className="my-4 list-disc space-y-2 pl-6 marker:text-highlight" {...props} />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol className="my-4 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-highlight" {...props} />
  ),
  a: MdxLink,
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  code: ({ className, ...props }: ComponentPropsWithoutRef<"code">) => {
    // Fenced Shiki blocks carry data-theme; leave their token layout untouched.
    if ("data-theme" in props) {
      return <code className={className} {...props} />;
    }
    const inlineClass = "rounded bg-accent-soft px-1 py-0.5 font-mono text-sm";
    return (
      <code
        className={className ? `${inlineClass} ${className}` : inlineClass}
        {...props}
      />
    );
  },
  pre: ({
    className,
    children,
    "data-raw": dataRaw,
    ...props
  }: ComponentPropsWithoutRef<"pre"> & {
    "data-raw"?: string;
    "data-language"?: string;
  }) => {
    const rawCode =
      typeof dataRaw === "string" ? dataRaw : extractPlainText(children);
    // Route fenced ```mermaid blocks to the lazy client Mermaid renderer.
    // Shiki tokens are discarded on the server; optional title captions remain intact.
    if (props["data-language"] === "mermaid") {
      return <Mermaid chart={rawCode} />;
    }
    const isShiki = "data-theme" in props;
    // Shiki <pre> lives inside <figure data-rehype-pretty-code-figure>, which
    // owns vertical margin; horizontal padding lives on [data-line] so line
    // highlights span edge-to-edge. Wrapping in [data-code-block] keeps
    // CopyCodeButton pinned when <pre> scrolls horizontally.
    const baseClass = isShiki
      ? "overflow-x-auto rounded-lg border border-border bg-surface py-4 font-mono text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      : "overflow-x-auto rounded-lg border border-border bg-surface py-4 pr-20 pl-4 font-mono text-sm leading-relaxed [&>code]:bg-transparent [&>code]:p-0";
    return (
      <div
        data-code-block=""
        className={isShiki ? "group relative" : "group relative my-6"}
      >
        <pre
          className={className ? `${baseClass} ${className}` : baseClass}
          {...props}
        >
          {children}
        </pre>
        {rawCode.trim().length > 0 && <CopyCodeButton text={rawCode} />}
      </div>
    );
  },
  Callout,
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className="my-6 border-l-4 border-brand bg-accent-soft py-2 pr-4 pl-4 text-muted"
      {...props}
    />
  ),
  hr: (props: ComponentPropsWithoutRef<"hr">) => (
    <hr className="my-8 border-border" {...props} />
  ),
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className="my-6 overflow-x-auto rounded-lg border border-border">
      <table className="w-full border-collapse text-left text-sm" {...props} />
    </div>
  ),
  thead: (props: ComponentPropsWithoutRef<"thead">) => (
    <thead className="border-b border-border bg-surface" {...props} />
  ),
  tbody: (props: ComponentPropsWithoutRef<"tbody">) => (
    <tbody className="divide-y divide-border" {...props} />
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th className="px-4 py-2.5 font-semibold whitespace-nowrap" {...props} />
  ),
  td: (props: ComponentPropsWithoutRef<"td">) => (
    <td className="px-4 py-2.5 align-top" {...props} />
  ),
};

export function MdxContent({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={components}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCodeOptions]],
        },
      }}
    />
  );
}
