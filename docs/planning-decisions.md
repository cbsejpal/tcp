# Early Planning & Architecture Decision Log (`thecloudpundit.com`)

> **Purpose:** Durable, **PII-free** record of key platform, CMS, hosting, Git, and privacy decisions made during Milestone `M1` planning — so future sessions (Antigravity and Kiro) understand *why* each choice was made without relying on ephemeral chat logs.

---

## 1. Platform & CMS Decisions

1. **Migrating Off Hashnode to Git-Owned MDX + Keystatic (`/keystatic`):**
   - **Why leave Hashnode:** Per [Hashnode's pricing page](https://hashnode.com/pricing) (checked 2026-12-02), custom domains and agent write access (MCP, CLI, GraphQL API) are **Hashnode Pro** features at `$5/mo` per seat. The earlier claim of free custom domains in 2022-2023 and a June 2026 Pro launch date came from an unverified search summary and is not relied on.
   - **Solution:** Store all posts as plain `.mdx` files in a private GitHub repository. AI agents write for free via the official **GitHub MCP server** (opening Draft PRs), while human visual editing works for free via **Keystatic** at `/keystatic`.
2. **Next.js App Router over Astro / Hugo:**
   - Evaluated **Astro + Keystatic**, **Hugo**, and **Next.js App Router + Keystatic**.
   - Selected **Next.js App Router (TypeScript) + Tailwind CSS v4 + MDX (`next-mdx-remote/rsc`) + Keystatic** for:
     - First-class Node.js SSR support for Keystatic's `/api/keystatic/[...params]` route handler on AWS Amplify Gen 3.
     - Clean Route Group isolation (`(site)` SSG public pages vs. `(cms)` dynamic Keystatic UI).
     - Built-in `next/og` dynamic OpenGraph social card generation.
     - Portable, modern TypeScript stack with zero CMS database to maintain.
   - **Next.js 16 Compatibility Note (Observed Dec 2026):** During Keystatic + Next.js 16 testing, Next.js 16's default `cacheComponents: true` and blocked `127.0.0.1` dev origin (`allowedDevOrigins`) caused `/keystatic` to render blank in the browser. Scaffold Next.js with `--no-cache-components` and configure `allowedDevOrigins` cleanly if testing via `127.0.0.1`.

---

## 2. Hosting, AWS & Git Decisions

1. **Dedicated AWS Account + AWS Amplify Gen 3 Basic (`$0/mo`):**
   - **Hosting Choice:** Selected **AWS Amplify Gen 3** (announced Nov 2026; see the [AWS announcement](https://aws.amazon.com/about-aws/whats-new/2026/11/reintroducing-aws-amplify-for-web-apps/)) over Vercel Hobby, Cloudflare Workers/Pages, and GitHub Pages:
     - **GitHub Pages** cannot host live Keystatic GitHub-mode SSR routes (static HTML only).
     - **Cloudflare Workers/Pages** runs V8 isolates (`workerd`) rather than Node.js, adding Node-compatibility and session/KV complexity for Keystatic OAuth.
     - **AWS Amplify Gen 3 Basic** is permanently **`$0/mo`** (even inside an AWS Paid-plan account!) with 1M CDN requests, 5 vCPU-hrs compute, 400 GB-hrs compute memory, 100 GB transfer, CloudFront CDN, declarative `amplify.jsonc`, and **separate pause-instead-of-bill behavior** (verified against official AWS Amplify pricing docs on 2026-12-03: compute pause stops only SSR/Middleware and new builds while static CDN pages keep serving; CDN delivery pause stops the whole site until reset or upgrade). Builds, SSR, and Middleware share the compute pool, so `production` auto-deploys on `main` only while `preview` uses CLI-only deploys (`--git-branch ""`) to prevent redundant branch/PR builds. Paid step-up is `$20/mo` flat (no per-seat fee).
   - **Dedicated AWS Account:** Hosted in its own separate AWS account for clean blast-radius isolation, independent Amplify Basic free-tier quota, and strict domain unlinkability.
   - **Declarative Config (`amplify.jsonc`):** Amplify Gen 3 uses `aws amplifygen3 local init` → `amplify.jsonc` (and `/.amplify/` in `.gitignore`), not legacy `amplify.yml`.
   - **Multi-Profile AWS MCP:** Once this site's AWS CLI profile is created via `aws login --profile <name>`, add it to the space-separated `AWS_MCP_PROXY_PROFILES` list in both Antigravity and Kiro MCP configs so profiles never overwrite each other.
2. **Git Object Format — Standard `sha1` Required for Amplify Gen 3 Git Integration:**
   - **Empirical Finding (Dec 2, 2026):** Live A/B testing proved that while GitHub and Keystatic (GitHub App OAuth) accept `sha256` repos, **AWS Amplify Gen 3 Git-triggered deployments fail on `sha256` repos with `GIT_CLONE_FAILED` ("Request encountered an internal error") and produce zero CloudWatch build logs** (because the failure occurs during `git clone` before the build container starts). An identical Next.js app in a `sha1` control repo deployed cleanly on the first attempt (`HTTP 200`).
   - **Decision:** Both the local repository and the private GitHub remote were initialized and verified as **`object-format=sha1`** before Commit #1.

---

## 3. Privacy, Anonymity & Newsletter Decisions

1. **Strict Anonymity & Zero Cross-Site Correlation:**
   - All public UI, RSS feeds, OpenGraph cards, and committed repository files use the anonymous brand persona **`The Cloud Pundit`** only — zero personal PII, zero AWS account IDs, and zero references to unrelated sites or projects.
   - The GitHub repository stays **Private** (Amplify Gen 3, Keystatic, and GitHub MCP all work free on private repos).
2. **Server-Side HTTP Basic Auth Gate on `/keystatic`:**
   - Because Keystatic's GitHub-mode client bundle references the configured repo coordinates and `@keystatic/core` hardcodes `/keystatic` as its base path, production `/keystatic`, `/keystatic/:path*`, and `/api/keystatic/:path*` routes are gated server-side via HTTP Basic Auth (`CMS_BASIC_AUTH_USER` / `CMS_BASIC_AUTH_PASS` as Amplify `--secret` vars; fail-closed `503` if unset) so unauthenticated visitors receive `401 Unauthorized` at the `Middleware` tier before any HTML/JS bundle is served or `SSR` wakes up.
   - Name the production Keystatic GitHub App generically (e.g., `thecloudpundit-cms`), scoped exclusively to this single repository.
   - Add a free CloudWatch Alarm on `AWS/AmplifyGen3` `ComputeDuration` (`ComputeType=Middleware`, `EnvironmentName=production`) once production Keystatic ships to alert early if bot traffic ever keeps `Middleware` warm.
3. **Provider-Agnostic Newsletter & CAN-SPAM Privacy (`Last verified: 2026-12-05`):**
   - Keep `NewsletterForm.tsx` and the RSS builder (`src/lib/blog/rss.ts`) 100% **site-agnostic and provider-agnostic** (zero vendor SDKs, zero hardcoded brand strings; driven by props + `NEXT_PUBLIC_NEWSLETTER_*` env vars + static `force-static` `/rss.xml` served off CloudFront at `0` SSR compute) so independent sites can reuse the exact same modules while keeping strictly separate ESP accounts and custom sending domains (`@thecloudpundit.com`) for unlinkability.
   - **Provider comparison (plain HTML `POST`, no lock-in — CSV export + 2-env-var swap anytime):**
     - **Kit (formerly ConvertKit):** Free up to `10,000` subscribers with unlimited manual broadcasts, offers a free substitute creator mailing address for CAN-SPAM compliance, and supports plain HTML `POST` (`action="https://app.convertkit.com/forms/<id>/subscriptions"`, field `email_address`). Native RSS-to-email is paid.
     - **Buttondown:** Free up to `100` subscribers (`$9/mo` after), provides an official substitute compliance address, supports plain HTML `POST` (`email` + hidden `embed=1`), and exposes a free API (allowing a GitHub Action to bridge `/rss.xml` → draft/send). Native RSS-to-email is a paid add-on.
     - **Beehiiv:** Free up to `2,500` subscribers, but expects your own P.O. Box/address and gates native RSS ingestion to higher tiers.
     - **Future AWS-native option:** Swap `NEXT_PUBLIC_NEWSLETTER_ACTION_URL` to a self-hosted API Gateway + Lambda + SES endpoint with zero frontend changes.
   - **Physical Mailing Address Guardrail:** Never use a personal home address in newsletter footers — use a provider offering a free substitute compliance address (Kit or Buttondown) and send from `@thecloudpundit.com`.
   - Confirm **WHOIS privacy** is enabled on `thecloudpundit.com`, and detach the custom domain from Hashnode once Amplify DNS cutover completes.
4. **Privacy-First Web Analytics — Umami Cloud Default behind `<Analytics />` (`Last verified: 2026-12-09`):**
   - Keep `<Analytics />` (`M6` slice 7) 100% **site-agnostic and provider-agnostic** (env-var-driven `<Script>` wrapper rendered only in `(site)/layout.tsx` in production, omitted in `(cms)` and `next dev`, `0` SSR compute, zero vendor npm SDK) so swapping providers takes only an env-var change.
   - **Initial default — Umami Cloud (Free Hobby):** `$0/mo`, `100K` events/mo, `1` website (clean per-site isolation), `6`-month unsampled retention, cookieless (no GDPR banner), `~2 KB` script, UTM campaign tracking (useful for `M7` syndication & newsletter attribution), pauses cleanly on overage, and open-source self-hostable later (`$20/mo` Pro adds `1M` events, `2`-yr retention, API).
   - **Verified alternatives:**
     - **Cloudflare Web Analytics:** `$0/mo` unlimited pageviews, cookieless, up to `10` non-proxied sites, Core Web Vitals + GraphQL API, `6`-month retention (~7d raw, ~10% sampled after); omits custom events and UTMs. Easy swap behind `<Analytics />`.
     - **PostHog:** `$0/mo` up to `1M` events/mo (`1` project, `1`-year retention, free Query API at `2,400 req/hr`, hard stop on Free), but adds `~45–55 KB` gzipped `posthog-js` and must **never** be proxied through Next.js rewrites on Amplify Basic (would burn the `5` vCPU-hr compute pool).
     - **CloudWatch RUM:** `$1.00 / 100K` events, DevOps-focused — skipped for blog stats.
   - **Views vs. Likes on Amplify Basic:** Never store per-pageview counters in Amplify Gen 3 Managed Postgres Basic (`100` BCU-hrs/mo) — every reader/bot hit would wake Postgres. Optional **public Likes** (`public.post_likes` + `SECURITY DEFINER` `post_like_count()` RPC) are deferred as a nice-to-have in `M6b` because they piggyback on the same lazy `IntersectionObserver` fetch as `<Comments />` and only write on authenticated user clicks.
5. **Static Search (`/search-index.json` vs. Pagefind), Related Posts & 301 Redirects:**
   - **Search (`M6` slice 4):** Keep a pure TypeScript `force-static` `/search-index.json` route reading `posts.ts` (works natively in `next dev`, zero postbuild CLI/WASM pipeline on Amplify Gen 3, ~10–30 KB gzipped for hundreds of posts). Defer **Pagefind** unless the site grows past ~500–1,000 posts.
   - **Related Posts (`M5` slice 5):** Compute top 3 related posts purely at build time from shared `tags` count (ties: newest `pubDate`, then slug; `0` DB/runtime cost). Series are not scored because `SeriesNav` already links them.
   - **301 Redirects:** Whenever a published post slug is renamed, add a permanent `301` rule in `next.config.ts` `redirects()` to preserve SEO equity.

---

## 4. Open Risks & Undecided Items (Recorded 2026-12-02)

1. **Brand-name collision (accepted risk — resolved 2026-12-03):** `thecloudpundits.com` (plural) is a live cloud/AI/FinOps news site run by a registered company. Owner decided to accept this risk and keep **The Cloud Pundit** (`thecloudpundit.com`).
2. **Production Keystatic (`ADR-008` — resolved 2026-12-03):** Accepted **Hybrid Local + Production Keystatic** based on the `M2` slice 4 live spike on Amplify Gen 3. Daily authoring runs locally (`storage.kind = 'local'`); production `/keystatic` stays available behind `src/proxy.ts` Basic Auth for urgent/occasional browser edits, backed by built-in AWS WAF, separate compute-vs-CDN pause isolation, CLI-only `preview` deploys (`--git-branch ""`), and a planned free CloudWatch `Middleware ComputeDuration` alarm. Note: fresh browser sessions show 2 Basic Auth prompts (`/keystatic/*` then `/api/keystatic/*`) due to RFC 7617 path-prefix caching, after which OAuth and commits succeed cleanly.
3. **Domain state:** `thecloudpundit.com` currently serves an empty Hashnode publication ("We haven't published yet"), so there is no content or URL set to migrate. Keep it until the Amplify DNS cutover.
4. **Public positioning (resolved 2026-12-05):** The author already works in Python and frontend, so neither is presented as a learning topic. The site tagline stays broad (*Hitchhiker's guide to the Cloud and AI*), while the pinned Start Here post targets *Applied AI on AWS for Backend Engineers* (`applied-ai-on-aws-for-backend-engineers`) for stronger SEO and direct alignment with the author's AWS stack; Python and Next.js appear only as tools inside posts.
