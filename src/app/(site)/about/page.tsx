import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/blog/posts";
import { brand } from "@/site.config";

export const metadata: Metadata = {
  title: "About",
  description: `About ${brand.name} — ${brand.tagline}.`,
};

const inlineLinkClass =
  "rounded-sm text-accent underline underline-offset-4 hover:text-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export default function AboutPage() {
  const pinned = getAllPosts().find((post) => post.frontmatter.pinned);

  return (
    <div>
      <section className="border-b border-border bg-gradient-to-b from-accent-soft to-background">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <p className="text-sm font-semibold uppercase tracking-wide text-highlight">
            {brand.tagline}
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">About</h1>
          <p className="mt-3 max-w-xl text-muted">
            An independent, ad-free Cloud and Applied AI engineering journal.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-8 px-6 py-10 leading-7">
        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            What this site is
          </h2>
          <p>
            <strong>{brand.name}</strong> is a collection of hands-on field
            notes for experienced engineers who already know how to run
            production systems and want to see how modern cloud and Applied AI
            components hold up outside toy demos — with real deployments, cost
            ceilings, failure modes, and CloudWatch measurements rather than
            launch slides.
          </p>
          <p className="mt-3">
            New here? Start with{" "}
            {pinned ? (
              <Link href={`/blog/${pinned.slug}`} className={inlineLinkClass}>
                {pinned.frontmatter.title}
              </Link>
            ) : (
              <Link href="/blog" className={inlineLinkClass}>
                the blog
              </Link>
            )}
            , or browse{" "}
            <Link href="/blog" className={inlineLinkClass}>
              all posts
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            Background
          </h2>
          <p>
            Written under the <strong>{brand.name}</strong> persona: 12 years
            building on AWS, 10+ years at FAANG designing and operating
            high-traffic, low-latency distributed systems, and an AWS Certified
            Solutions Architect – Associate.
          </p>
          <p className="mt-3">
            The guiding motto here is <strong>proactive, not reactive</strong> —
            designing for cost ceilings, observability, evals, and guardrails
            before anything catches fire in production. Building in public here
            also doubles as hands-on preparation for the AWS Certified
            Generative AI Developer – Professional (<code>AIP-C01</code>) exam.
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            How it is built
          </h2>
          <p>
            This site is intentionally simple and portable: plain Git-owned MDX
            files rendered with Next.js App Router and Tailwind CSS, served as
            static pages off AWS Amplify Gen 3 on the <code>$0/mo</code> Basic
            tier. There are no ads, no third-party tracking scripts, and no
            vendor lock-in.
          </p>
        </section>

        <section>
          <h2 className="mb-2 border-l-4 border-highlight pl-3 text-xl font-semibold">
            Scope, AI disclosure &amp; licensing
          </h2>
          <p>
            Everything here reflects personal engineering views, posts are
            written with AI assistance for drafting and editing, and code
            snippets are MIT-licensed while prose is all rights reserved. See
            the{" "}
            <Link href="/disclaimer" className={inlineLinkClass}>
              Disclaimer
            </Link>{" "}
            page for full details.
          </p>
        </section>
      </div>
    </div>
  );
}
