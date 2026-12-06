import type { Metadata } from "next";
import { brand, license } from "@/site.config";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: `Disclaimer, licensing, and scope for ${brand.name}.`,
};

const LAST_UPDATED = "2026-12-05";

export default function DisclaimerPage() {
  return (
    <div className="flex-1">
      <section className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <p className="text-sm font-semibold uppercase tracking-wide text-highlight">
            Scope &amp; licensing
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Disclaimer</h1>
          <p className="mt-3 text-sm text-muted">Last updated {LAST_UPDATED}</p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-8 px-6 py-10 leading-7">
        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            Personal views
          </h2>
          <p>
            Everything here is my personal opinion and experience. It does not
            represent the views of any current or past employer, and nothing
            here is shared on behalf of any company.
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            AI-assisted writing
          </h2>
          <p>
            Posts on {brand.name} are written with AI assistance for drafting
            and editing, and each post carries a brief note at the top.
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            Code and commands are provided as-is
          </h2>
          <p>
            Examples, commands, and configuration are for learning. Review them
            before running anything. You are responsible for the cost, security,
            and data in your own cloud accounts, and there is no warranty of any
            kind.
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            Prices and limits change
          </h2>
          <p>
            Cloud pricing, free tiers, and service quotas change often. Posts
            note when a number was last verified. Always check the provider&apos;s
            current documentation and pricing before relying on it.
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            No affiliation or endorsement
          </h2>
          <p>
            Product and company names are trademarks of their owners. Mentioning
            a product is not an endorsement, sponsorship, or affiliate
            relationship. This site is independent and ad-free.
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            Not professional advice
          </h2>
          <p>
            This is general engineering education, not consulting, security,
            legal, or financial advice for your situation.
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            Licensing
          </h2>
          <p>
            <strong>Writing:</strong> © {brand.name}. {license.content.label}.
            Please don&apos;t copy or republish posts without permission. Linking
            to a post, or quoting a short excerpt with credit and a link back,
            is welcome.
          </p>
          <p className="mt-3">
            <strong>Code:</strong> code snippets and commands inside posts are
            available under the{" "}
            <a href={license.code.href} className="text-accent underline underline-offset-4" rel="license">
              {license.code.label} license
            </a>
            . Use them in your own projects, including commercially, with credit.
          </p>
        </section>
      </div>
    </div>
  );
}
