/**
 * Single source of truth for anonymous brand, navigation, and newsletter config.
 * Non-secret, build-time values only (NEXT_PUBLIC_* is inlined into the bundle).
 * Never add personal names, employers, emails, or account IDs here.
 */

export const brand = {
  name: "The Cloud Pundit",
  tagline: "Hitchhiker's guide to the Cloud and AI",
  description:
    "Hitchhiker's guide to the Cloud and AI: AWS, Applied AI, AI agents, and backend engineering field notes.",
} as const;

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://thecloudpundit.com";

export type NavLink = { label: string; href: string };

// Only list routes that exist. Never link to /keystatic from public UI.
export const navLinks: readonly NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
];

// Footer-only links (legal pages stay out of the main menu).
export const footerLinks: readonly NavLink[] = [
  { label: "Disclaimer", href: "/disclaimer" },
];

/** Writing: all rights reserved. Code snippets in posts: MIT (reuse with credit). */
export const license = {
  content: { label: "All rights reserved" },
  code: { label: "MIT", href: "https://opensource.org/license/mit" },
} as const;

/**
 * Canonical topics. Post `tags` must be one of these slugs (validated by the
 * Zod schema). Add a topic here only when a post needs it.
 */
export const topics = [
  { slug: "aws", label: "AWS" },
  { slug: "amplify", label: "Amplify" },
  { slug: "serverless", label: "Serverless" },
  { slug: "lambda", label: "Lambda" },
  { slug: "bedrock", label: "Bedrock" },
  { slug: "iac", label: "Infrastructure as Code" },
  { slug: "devops", label: "DevOps" },
  { slug: "git", label: "Git" },
  { slug: "architecture", label: "Architecture" },
  { slug: "backend", label: "Backend" },
  { slug: "nextjs", label: "Next.js" },
  { slug: "python", label: "Python" },
  { slug: "applied-ai", label: "Applied AI" },
  { slug: "ai-agents", label: "AI Agents" },
  { slug: "rag", label: "RAG" },
  { slug: "evals", label: "Evals" },
  { slug: "mcp", label: "MCP" },
] as const;

const topicLabelBySlug: ReadonlyMap<string, string> = new Map(
  topics.map((topic) => [topic.slug, topic.label]),
);

/** Returns the display label for a canonical topic slug, falling back to the slug. */
export function getTopicLabel(slug: string): string {
  return topicLabelBySlug.get(slug) ?? slug;
}

export type NewsletterConfig =
  | {
      mode: "form";
      actionUrl: string;
      emailField: string;
      hiddenFields: Record<string, string>;
      externalUrl?: string;
    }
  | { mode: "external"; externalUrl: string }
  | { mode: "rss-only" };

function parseHiddenFields(raw: string | undefined): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    return Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [key, String(value)]),
    );
  } catch {
    return {};
  }
}

function buildNewsletterConfig(): NewsletterConfig {
  const actionUrl = process.env.NEXT_PUBLIC_NEWSLETTER_ACTION_URL;
  const externalUrl = process.env.NEXT_PUBLIC_NEWSLETTER_EXTERNAL_URL;

  if (actionUrl) {
    return {
      mode: "form",
      actionUrl,
      emailField: process.env.NEXT_PUBLIC_NEWSLETTER_EMAIL_FIELD || "email",
      hiddenFields: parseHiddenFields(
        process.env.NEXT_PUBLIC_NEWSLETTER_HIDDEN_FIELDS,
      ),
      externalUrl: externalUrl || undefined,
    };
  }
  if (externalUrl) return { mode: "external", externalUrl };
  return { mode: "rss-only" };
}

export const newsletter = buildNewsletterConfig();
