# `thecloudpundit.com` — System Architecture & Engineering Handbook

> **Living Document:** Updated as each milestone ships so every layer, security boundary, and Java/AWS mental model stays clear inside the repository.

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Authoring["Authoring Channels (All Free)"]
        MCP["AI Client + GitHub MCP\n(Feature Branch + Draft PR Only)"]
        KS["Browser CMS (/keystatic)\n(Basic-Auth Gated + noindex;\nGitHub App / Keystatic Cloud)"]
    end

    GH[("Private GitHub Repo (SHA-1)\ncontent/blog/*.mdx")]

    subgraph AWS["Dedicated AWS Account — AWS Amplify Gen 3 Basic ($0/mo)"]
        Static["CloudFront CDN (SSG)\n/, /blog, /tags, /search, /rss.xml, OG"]
        SSR["Amplify SSR Runtime\n/keystatic & /api/keystatic/*"]
        Preview["Amplify Preview Env\n(On-Demand CLI Deploy)"]
    end

    subgraph Distribution["Public Distribution (Anonymous & Provider-Agnostic)"]
        Web["thecloudpundit.com\n(HTTPS; Brand Persona Only)"]
        ESP["Any RSS-to-Email Provider\n(Kit / Buttondown / Future AWS SES)"]
    end

    MCP -->|"Draft PR (Never pushes main)"| GH
    KS -->|"GitHub API Commit"| SSR
    SSR --> GH
    GH -.->|"Optional CLI Preview"| Preview
    GH -->|"Owner Merges to main"| Static
    GH -->|"Owner Merges to main"| SSR
    Static --> Web
    Static -->|"/rss.xml"| ESP
    Web -->|"Generic HTML POST Form"| ESP
```

---

## 2. Layer-by-Layer Design (with Java / AWS Mental Models)

### Layer 1 — Public Technical Blog (`src/app/(site)/` + `src/lib/blog/` + `content/blog/`)
- **Tech:** Next.js (App Router, strict TypeScript), Tailwind CSS v4 (`@tailwindcss/typography`), `next-mdx-remote/rsc`, `gray-matter`, `zod`, `remark-gfm`, `rehype-slug`, `rehype-pretty-code` (Shiki), `mermaid`.
- **Java / AWS Mental Model:**
  - **Static Site Generation (SSG):** At build time (`npm run build`), Next.js pre-renders every post, tag page, `/rss.xml`, `/search-index.json`, and `sitemap.xml` into static HTML/JSON served directly off CloudFront CDN — zero runtime database queries and sub-100ms TTFB.
  - **Zod Schema (`src/lib/blog/schema.ts`):** Equivalent to **Jackson + Bean Validation (`@Valid`)** for Markdown YAML frontmatter. Both `npm run check:content` (CI) and `npm run build` fail fast if a human or AI-authored post has invalid dates, missing descriptions, or malformed tags.
  - **Route Groups `(site)` vs. `(cms)`:** Next.js parenthesized folders organize layouts cleanly without changing URLs — keeping public blog navigation, styles, and bundles 100% isolated from Keystatic's React admin bundle.

### Layer 2 — Isolated & Auth-Gated Keystatic CMS (`src/app/(cms)/` + `src/app/api/keystatic/`)
- **Tech:** `@keystatic/core`, `@keystatic/next`, configured via `keystatic.config.ts`.
- **Dual Storage Mode:**
  - **Local development (`NODE_ENV === 'development'`):** `storage: { kind: 'local' }` writes `.mdx` files straight to disk with zero OAuth setup.
  - **Production (Amplify Gen 3):** `storage: { kind: 'github' }` (configured via env vars, never hardcoded personal handles) uses `/api/keystatic/[...params]/route.ts` with **`export const dynamic = 'force-dynamic'`** so Amplify Gen 3 executes it as a dynamic SSR route. *(Optional 1-line switch to free Keystatic Cloud if live editing on dynamic Amplify PR preview URLs is needed later.)*
- **Server-Side HTTP Basic Auth Gate (`src/proxy.ts`):**
  - Because Keystatic's GitHub-mode client bundle includes the repository coordinates and `@keystatic/core` hardcodes `/keystatic` as its base path, production requests to `/keystatic`, `/keystatic/:path*`, and `/api/keystatic/:path*` pass through a server-side HTTP Basic Auth check (`CMS_BASIC_AUTH_USER` / `CMS_BASIC_AUTH_PASS` stored as Amplify `--secret` env vars; fail-closed `503` if unset in production).
  - Next.js 16 renamed the `middleware` file convention to `proxy` (`middleware` is deprecated), so the gate lives in `src/proxy.ts`.
  - Unauthenticated visitors immediately receive `401 Unauthorized` at the `Middleware` compute tier before any HTML/JS chunk is served or the `SSR` tier wakes up. Both routes are also `force-dynamic`, `noindex, nofollow`, and excluded from `robots.ts` and `sitemap.ts`.
  - *Observed browser UX (RFC 7617):* Fresh browser sessions prompt for Basic Auth twice (once for `/keystatic/*` and once for `/api/keystatic/*` because browsers scope cached Basic Auth credentials by path prefix); once cached, the GitHub OAuth callback succeeds seamlessly.

### Layer 3 — Dedicated AWS Amplify Gen 3 Hosting (`$0/mo` Basic Plan)
- **Tech:** AWS Amplify Gen 3 declared via `amplify.jsonc` (`aws amplifygen3 local init`) in its own **dedicated AWS account** (clean blast-radius and billing isolation).
- **Cost & Quotas (`Last verified: 2026-12-03`):** Source: official [AWS Amplify Pricing and Spend Limits docs](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html).
  - **Amplify Basic (`$0/mo`, never billed for Amplify itself, including on AWS Paid-plan accounts):** 1M CDN requests, 5 vCPU-hrs compute (`18,000` vCPU-seconds), 400 GB-hrs compute memory, 100 GB data transfer, 25 apps, 2 environments/app, 2 backends. AWS WAF managed rules (`KnownBadInputs`, `AmazonIpReputationList`, `CommonRuleSet`, `NoUserAgentBlock`) and Shield Standard are included on every plan.
  - **Shared compute pool & deployment triggers:** Builds and server code (`ComputeType: SSR` + `ComputeType: Middleware`) draw from the same 5 vCPU-hrs and 400 GB-hrs pool. To conserve build compute, `production` auto-deploys on `main` pushes only, while `preview` has branch tracking cleared (`--git-branch ""`, CLI-only on-demand deploys via `aws amplifygen3 deploy -e preview`).
  - **Separate Hard-Pause Behavior (Basic):** Compute and Content Delivery allowances are tracked **separately** (no overage option on Basic; resets on the 1st of each month). Exceeding compute (`5 vCPU-hrs` or `400 GB-hrs`) pauses **only** server-side compute (`/keystatic`, `/api/*`) and blocks new builds — **static CDN pages keep serving**. Exceeding Content Delivery (`1M` CDN requests or `100 GB` transfer) stops the entire website from serving until reset or upgrade.
  - **Bot-Compute Early Warning:** Add a free CloudWatch Alarm (`$0/mo` within CloudWatch's 10-alarm free tier) on `AWS/AmplifyGen3` `ComputeDuration` (`ComputeType=Middleware`, `EnvironmentName=production`) once production Keystatic ships so abnormal `/keystatic` bot probing alerts early. Defined as an AWS CDK stack in `infra/` (`OpsAlertsStack`, tested and synthesized in CI; deploy is a manual, owner-run step).
  - **Paid step-up:** Amplify Pro is `$20/mo` flat with no per-seat fee (100 vCPU-hrs, 1,000 GB-hrs, 1M CDN requests, 1 TB transfer) and offers optional capped overages and custom WAF Web ACLs.
  - **Not verified:** Free ACM certificate for custom domains (Confirm during DNS cutover). Note: CloudWatch Logs are billed separately beyond AWS's 5 GB/month free tier.
- **Zero Lock-In:** Standard Next.js App Router + plain `.mdx` files in Git can move to Vercel, Cloudflare Workers, or self-hosted Docker/ECS with zero content migration.

### Layer 4 — Provider-Agnostic Newsletter & Syndication
- **RSS (`/rss.xml`):** Statically generated RSS 2.0 feed containing post summaries (title, permalink, description), publication dates, and topic categories under the anonymous **The Cloud Pundit** brand, with no author element. Full post HTML in the feed is a long-term optional nice-to-have: it needs a second MDX-to-HTML pipeline because `MdxContent` is an async server component with custom components (`Callout`, `Mermaid`, code blocks).
- **Zero-SDK Subscription Component (`NewsletterForm.tsx`):**
  - Mode 1 (`NEXT_PUBLIC_NEWSLETTER_ACTION_URL`): Plain HTML `<form method="post" target="_blank">` (the provider's confirmation page opens in a new tab) with configurable email field name and optional hidden fields — compatible with Kit, Buttondown, Beehiiv, Brevo, or a future self-hosted AWS API Gateway + Lambda + SES endpoint.
  - Mode 2 (`NEXT_PUBLIC_NEWSLETTER_EXTERNAL_URL`): Clean hosted signup button fallback.
  - Mode 3 (neither set): `rss-only`, an "Email updates coming soon" state with the feed link.
  - Always includes a direct `/rss.xml` subscription option (a plain `<a>`, since the feed is a route handler, not a page).
  - **CAN-SPAM Privacy Rule:** Never use a home address in newsletter footer settings; choose a provider offering a free substitute P.O. Box and send from `@thecloudpundit.com`.

---

## 3. Planned Repository File Map (Built Incrementally Across `M1`–`M7`)

```text
tcp/
├── AGENTS.md                                  # Repo-local AI conventions (Antigravity + Kiro)
├── README.md                                  # Project overview & docs index
├── amplify.jsonc                              # AWS Amplify Gen 3 declarative config (M2)
├── keystatic.config.ts                        # Keystatic schema (M3; isolated from public pages)
├── next.config.ts                             # Next.js config (--no-cache-components; M2)
├── .env.example                               # Env var contract (no real secrets)
├── .github/
│   └── workflows/ci.yml                       # verify (content, lint, typecheck, test, build) + infra (synth) jobs
├── docs/
│   ├── roadmap-and-features.md                # Current status, Milestones M0-M7, content backlog
│   ├── changelog.md                           # History of completed slices (moved out of the status box)
│   ├── architecture.md                        # System diagram, layers, ADRs, verification
│   ├── blog-publishing-contract.md            # Frontmatter contract & MCP Draft PR workflow
│   ├── planning-decisions.md                  # Sanitized decision log
│   └── deployment-aws-amplify.md              # Amplify, DNS, Keystatic & MCP runbook (M7)
├── content/
│   └── blog/
│       └── applied-ai-on-aws-for-backend-engineers.mdx  # Pinned Post #1 (M3)
├── public/
│   └── images/blog/                           # Post assets organized by slug
├── scripts/
│   └── check-content.ts                       # Zod frontmatter validation CLI (M3)
├── infra/                                     # Separate AWS CDK project: SNS topic + Middleware compute alarm
└── src/
    ├── site.config.ts                         # Anonymous brand & newsletter config (M3)
    ├── proxy.ts                               # Server-side Basic Auth gate for /keystatic* (M3)
    ├── lib/blog/
    │   ├── schema.ts                          # Zod frontmatter schema (M3)
    │   └── posts.ts                           # Filesystem MDX loader, ToC, reading time (M3)
    ├── components/blog/                       # Header, Footer, PostCard, MdxContent, Callout, Mermaid, NewsletterForm, SearchClient (M4-M6)
    └── app/
        ├── (cms)/                             # Isolated Keystatic UI route group (M3)
        │   └── keystatic/
        │       ├── layout.tsx
        │       ├── keystatic.tsx
        │       └── [[...params]]/page.tsx
        ├── api/
        │   ├── health/route.ts                # Deployment health endpoint (M2)
        │   └── keystatic/[...params]/route.ts # Dynamic Keystatic handler (force-dynamic; M3)
        ├── (site)/                            # Statically prerendered public blog (M4-M6)
        │   ├── layout.tsx
        │   ├── page.tsx
        │   ├── about/page.tsx
        │   ├── newsletter/page.tsx
        │   ├── search/page.tsx
        │   ├── search-index.json/route.ts
        │   ├── rss.xml/route.ts               # force-static, summaries only (M6)
        │   ├── blog/page.tsx
        │   ├── blog/[slug]/page.tsx
        │   ├── blog/[slug]/opengraph-image.tsx
        │   ├── tags/page.tsx
        │   ├── tags/[tag]/page.tsx
        │   └── not-found.tsx                  # notFound() inside the shell (shares NotFoundContent)
        ├── not-found.tsx                      # Root 404 for all unmatched URLs (no site shell; M6)
        ├── robots.ts                          # Disallows /keystatic* & /api/keystatic* (M6)
        └── sitemap.ts                         # Excludes CMS routes (M6)
```

---

## 4. Architecture Decision Records (ADRs)

| ID | Decision | Rationale |
| :--- | :--- | :--- |
| **ADR-001** | Git-Backed MDX + Keystatic (`/keystatic`) over Hashnode / Ghost / WordPress | Eliminates API/MCP paywalls (Hashnode Pro gates write APIs/MCP), avoids running a CMS database, enables free AI publishing via GitHub MCP + free visual editing in the browser, and gives 100% content ownership. |
| **ADR-002** | Next.js App Router (SSG + Selective SSR) over Astro or Hugo | Native Node.js SSR compatibility for Keystatic API routes, clean `(site)` vs `(cms)` route-group isolation, built-in `next/og` OpenGraph image generation, and first-class AWS Amplify Gen 3 support. |
| **ADR-003** | AWS Amplify Gen 3 Basic (`$0/mo`) in a Dedicated AWS Account | Permanent `$0/mo` free tier with pause-instead-of-bill behavior on Basic (even on paid AWS accounts), CloudFront CDN, native PR Previews, declarative `amplify.jsonc`, and clean blast-radius/billing isolation. |
| **ADR-004** | Standard Git `sha1` Object Format | Live testing proved AWS Amplify Gen 3 Git-triggered clones fail on `sha256` repos with `GIT_CLONE_FAILED` (and zero CloudWatch logs), while identical `sha1` repos succeed on the first try. |
| **ADR-005** | Server-Side HTTP Basic Auth Gate on `/keystatic*` & `/api/keystatic*` | Prevents unauthenticated visitors from inspecting Keystatic's GitHub-mode client bundle or discovering repository owner metadata, preserving strict site anonymity. |
| **ADR-006** | Provider-Agnostic Newsletter (`/rss.xml` + Generic HTML `<form>`) | Zero third-party JS SDKs, zero vendor lock-in, works with any RSS-to-email service (Kit, Buttondown, Beehiiv, future AWS SES), and keeps static page performance fast. |
| **ADR-007** | Draft-PR-Only AI Publishing via GitHub MCP | Preserves owner review before publication: AI agents open a feature branch + Draft PR (never pushing to `main`), CI validates Zod frontmatter + build, Amplify generates a live Preview URL, and the owner merges manually. |
| **ADR-008** | **Accepted (2026-12-03):** Hybrid Local + Production Keystatic (`/keystatic` behind `src/proxy.ts`, CLI-only `preview`, CloudWatch `Middleware` alarm) | Live `M2` slice 4 spike on Amplify Gen 3 proved `@keystatic/core@^0.6.10` + `@keystatic/next@^5.0.5` build cleanly on Next.js 16.5 / React 19.3 (`32s` cloud build), `/` stays 100% static/cached (`0` Middleware/SSR invocations), `src/proxy.ts` enforces Basic Auth via `--secret` vars and blocks bots before `SSR` wakes up, GitHub OAuth `redirect_uri` and commits succeed (with a one-time 2nd Basic Auth prompt on fresh sessions due to RFC 7617 path-prefix caching), and official AWS docs confirm compute pause does not take down static CDN pages. Daily authoring uses `storage.kind = 'local'` locally; production `/keystatic` remains available for urgent/occasional browser edits, guarded by built-in AWS WAF + a free CloudWatch alarm on `Middleware ComputeDuration`. `preview` uses CLI-only deploys (`--git-branch ""`) so draft branches never burn redundant build compute. |

---

## 5. Verification Strategy

- **Content Gate (`M3`+):** `npm run check:content` validates every `.mdx` file in `content/blog/` against `src/lib/blog/schema.ts`.
- **Code & Build Gate (`M2`+):** `npm run lint && npm run typecheck && npm run build` passes with zero errors, confirming static generation (`○` / `●`) of all public routes and dynamic SSR (`ƒ`) of `/keystatic` + `/api/keystatic/*`.
- **Privacy & Security Check (`M3`+):** Confirm zero personal PII in public HTML, `/rss.xml`, and `/search-index.json`, and verify `/keystatic` returns `401 Unauthorized` in production mode without Basic Auth credentials.
- **Schema Sync Gate (`M3`+):** Zod (`src/lib/blog/schema.ts`) is the source of truth for frontmatter. `keystatic.config.ts` must mirror it, and `npm run check:content` should also fail when a Keystatic-written sample file violates the Zod schema.
- **Keystatic MDX Limits (`M3`):** Keystatic's `mdx` field statically analyzes content: no `import` statements, no raw HTML tags, and custom components must be registered as content components. Posts edited in Keystatic therefore use Markdown syntax, fenced code blocks, and registered components only.
