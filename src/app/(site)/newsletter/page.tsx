import type { Metadata } from "next";
import { NewsletterForm } from "@/components/NewsletterForm";
import { brand, newsletter } from "@/site.config";

export const metadata: Metadata = {
  title: "Newsletter",
  description: `Follow new ${brand.name} posts by email or RSS.`,
};

const inlineLinkClass =
  "rounded-sm font-medium text-accent underline underline-offset-4 hover:text-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export default function NewsletterPage() {
  return (
    <div>
      <section className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <p className="text-sm font-semibold uppercase tracking-wide text-highlight">
            {brand.tagline}
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Newsletter
          </h1>
          <p className="mt-3 max-w-xl text-muted">
            New posts, delivered when they publish. No account needed to read
            anything here.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-3xl space-y-8 px-6 py-10 leading-7">
        <NewsletterForm config={newsletter} />
        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            Privacy &amp; RSS
          </h2>
          <p>
            Your email address goes to the email provider that sends the
            newsletter. It is not stored on this site. If you use a feed reader
            such as NetNewsWire, Feedly, or Inoreader, add{" "}
            <a href="/rss.xml" className={inlineLinkClass}>
              /rss.xml
            </a>{" "}
            for updates with no email at all.
          </p>
        </section>
      </div>
    </div>
  );
}
