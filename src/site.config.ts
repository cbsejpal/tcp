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
export const navLinks: readonly NavLink[] = [];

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
