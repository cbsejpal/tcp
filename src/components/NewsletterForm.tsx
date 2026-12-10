import Link from "next/link";
import { useId } from "react";
import type { NewsletterConfig } from "@/site.config";

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const primaryButtonClass = `inline-flex items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90 ${focusClass}`;
const secondaryButtonClass = `inline-flex items-center justify-center rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold hover:border-accent hover:text-accent ${focusClass}`;
const inlineLinkClass = `rounded-sm font-medium text-accent underline underline-offset-4 hover:text-highlight ${focusClass}`;
const boxClass = "rounded-xl border border-border bg-surface p-6";

/**
 * Zero-JS subscribe box driven by the `newsletter` config (props, not a
 * global, so it is reusable). Three shapes:
 *  - form: plain HTML POST to the provider, opened in a new tab
 *  - external: a link to the provider's hosted signup page
 *  - rss-only: honest "email not connected yet" state with the feed link
 * /rss.xml is a route handler, not a page, so it uses a plain <a>.
 */
export function NewsletterForm({ config }: { config: NewsletterConfig }) {
  // useId keeps the label/input pair unique when the form is on a page twice.
  const inputId = useId();

  if (config.mode === "rss-only") {
    return (
      <div className={`flex flex-col gap-4 ${boxClass}`}>
        <p>
          <span className="rounded-full bg-highlight-soft px-2.5 py-0.5 text-xs font-semibold text-highlight">
            Email updates coming soon
          </span>
        </p>
        <p className="text-sm leading-6 text-muted">
          Email delivery is not connected yet. You can follow every new post
          right now with the RSS feed.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="/rss.xml" className={primaryButtonClass}>
            Subscribe via RSS
          </a>
          <Link href="/blog" className={secondaryButtonClass}>
            Browse posts
          </Link>
        </div>
      </div>
    );
  }

  if (config.mode === "external") {
    return (
      <div className={`flex flex-col gap-4 ${boxClass}`}>
        <p className="text-sm leading-6 text-muted">
          New posts by email, delivered by the newsletter provider. Unsubscribe
          anytime. Prefer no email? Use the{" "}
          <a href="/rss.xml" className={inlineLinkClass}>
            RSS feed
          </a>
          .
        </p>
        <div>
          <a
            href={config.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryButtonClass}
          >
            Subscribe by email
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      method="post"
      action={config.actionUrl}
      // The provider's confirmation page opens in a new tab so readers stay here.
      target="_blank"
      rel="noopener noreferrer"
      className={`flex flex-col gap-4 ${boxClass}`}
    >
      {Object.entries(config.hiddenFields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="flex flex-col gap-2">
        <label htmlFor={inputId} className="text-sm font-medium">
          Email address
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id={inputId}
            name={config.emailField}
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
          <button type="submit" className={`shrink-0 ${primaryButtonClass}`}>
            Subscribe
          </button>
        </div>
      </div>
      <p className="text-xs leading-5 text-muted">
        New posts by email, delivered by the newsletter provider. Unsubscribe
        anytime. Prefer no email? Use the{" "}
        <a href="/rss.xml" className={inlineLinkClass}>
          RSS feed
        </a>
        .
        {config.externalUrl && (
          <>
            {" "}
            Or{" "}
            <a
              href={config.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={inlineLinkClass}
            >
              use the hosted signup page
            </a>
            .
          </>
        )}
      </p>
    </form>
  );
}
