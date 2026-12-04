# `thecloudpundit.com` — Roadmap, Features & Atomic PR Ladder

> **Brand & Tagline:** **The Cloud Pundit** — *"Hitchhiker's guide to the Cloud and AI"*
>
> A free, Git-owned, anonymous Cloud & Applied AI engineering journal and provider-agnostic newsletter — written from the perspective of an experienced Java & AWS backend engineer learning modern Frontend, Python, and Applied AI in public, one small PR at a time.

## Current Status & Next Atomic PR *(Read First in New Sessions)*
- **Completed:**
  - **Pre-Flight (`Git SHA-1`):** Local repository and private GitHub remote initialized and verified as standard `object-format=sha1` (required for AWS Amplify Gen 3 Git-triggered deployments).
  - **Milestone `M0` (Machine-Local):** Global `AGENTS.md` configured at `~/.gemini/config/AGENTS.md` and symlinked to `~/.kiro/steering/AGENTS.md` (shared by both Antigravity and Kiro with `help_level: HIGH`, Go Slow pacing, small atomic PRs, never-push rule, privacy/unlinkability, and verbatim AWS Agent Toolkit advanced rules).
  - **Milestone `M1` (PR #1):** Foundation docs (`docs/roadmap-and-features.md`, `docs/architecture.md`, `docs/blog-publishing-contract.md`, `docs/planning-decisions.md`), repo-local `AGENTS.md`, `README.md`, `.gitignore`, `.env.example`, and `.github/pull_request_template.md`.
  - **Milestone `M2`, slice 1 (`m2-1-nextjs-scaffold`):** Minimal **Next.js 16.5 (App Router, strict TypeScript, `--no-cache-components`) + Tailwind CSS v4 (`@tailwindcss/turbopack`) + ESLint 10** scaffold at repo root with `dev`, `lint`, `typecheck` (`next typegen && tsc --noEmit`), and `build` scripts, migrated `src/app/icon.png` favicon, and `docs/project-structure-and-commands.md`.
  - **Milestone `M2`, slices 2 & 3 (local + Amplify Gen 3 preview & Git auto-deploy):** Bare placeholder `/` (*"The Cloud Pundit — Hitchhiker's guide to the Cloud and AI"*), updated root metadata, removed the 5 starter SVGs in `public/` and unused `.github/pull_request_template.md`, added dynamic `/api/health` (`force-dynamic`, `no-store`) and `scripts/verify-smoke.mjs` (`npm run verify:smoke`), created Amplify Gen 3 app (`amplify.jsonc` via `aws amplifygen3 create`), verified live `preview` deployment (`/` static `200` + `/api/health` dynamic `200` with advancing SSR timestamps), and connected GitHub auto-deploys (`main` → `production`, other branches/PRs → `preview`).
  - **Milestone `M2`, slice 4 (Keystatic-on-Amplify spike — `ADR-008` decided):** Ran throwaway spike on Amplify Gen 3 `preview` with `@keystatic/core@^0.6.10`, `@keystatic/next@^5.0.5`, and `src/proxy.ts` Basic Auth gate. Verified clean React 19.3 / Next.js 16.5 cloud build (`32s`), `0` Middleware/SSR invocations for static `/`, `--secret` injection + `Authorization` passthrough + `401` short-circuit before `SSR`, end-to-end GitHub App OAuth + branch commit (with RFC 7617 2-prompt behavior on fresh browser sessions), and CloudWatch `AWS/AmplifyGen3` `Compute*` metrics (`Middleware` vs `SSR`, ~7-min warm window, ~`0.5s` vCPU active peak). Accepted **`ADR-008`** (Hybrid Local + Production Keystatic + planned CloudWatch `Middleware ComputeDuration` alarm), disabled automatic push/PR builds on `preview` (`--git-branch ""`, CLI-only deploys; `production` auto-deploys on `main` only), and cleaned up the throwaway spike branch.
- **Up Next (`M3`, slice 1):** `src/site.config.ts` (anonymous brand + provider-agnostic newsletter config). *(Before starting `M3`, confirm whether to take the **Proposed Fast Path to First Post** below!)*

---

## 1. Core Product Pillars

1. **Git-Owned Technical Blog (`content/blog/*.mdx`):**
   - Plain MDX files with YAML frontmatter stored in a private GitHub repository — zero SaaS CMS paywall, zero database required.
   - Supports dual-theme Shiki syntax highlighting with copy buttons, Table of Contents, reading time, `<Callout>` blocks, `<Mermaid>` architecture diagrams, tag archives, client-side instant search, and auto-generated OpenGraph social cards.
2. **Pinned "Start Here" Living Learning Roadmap (`pinned: true`):**
   - A continuously updated pinned guide at the top of `/` and `/blog` (with visible `updatedDate`) introducing *The Cloud Pundit*'s anonymous backend-engineer-learning-AI journey, what to learn and in what order, and clickable links to every deep-dive as it ships.
3. **Free Dual Authoring (AI via MCP + Live Browser CMS `/keystatic`):**
   - **AI Publishing via MCP:** Any MCP-capable AI client using the official GitHub MCP server drafts posts onto a feature branch and opens a **Draft PR** (never committing directly to `main`), with optional on-demand **AWS Amplify Gen 3 `preview` CLI deploys** (`aws amplifygen3 deploy -e preview`) for visual review before merge.
   - **Browser Visual Editor (`/keystatic`):** Keystatic runs locally (`storage.kind = 'local'`) for daily authoring and in GitHub mode in production for urgent/occasional browser edits — isolated in its own `(cms)` route group and protected behind a server-side HTTP Basic Auth gate (`src/proxy.ts`) so unauthenticated visitors never receive CMS bundles.
4. **Provider-Agnostic Newsletter & Full-Content RSS (`/rss.xml`):**
   - Static RSS 2.0 feed with full post HTML/content + a zero-SDK static HTML `<form>` component configured solely via `NEXT_PUBLIC_NEWSLETTER_*` environment variables (compatible with Kit, Buttondown, Beehiiv, Follow.it, or a future AWS SES endpoint).
5. **Strict Anonymity & Privacy by Default:**
   - Brand persona only (`The Cloud Pundit`); zero personal PII, zero links to `/keystatic` in public UI, private GitHub repo, dedicated AWS account, WHOIS privacy, and CAN-SPAM-safe newsletter mailing address (free substitute P.O. Box, never a home address).

---

## 2. Milestones (`M0`–`M7`) & Small Atomic PR Breakdown

> **Small Atomic PR Rule:** Each milestone below is an **epic**, *not* a single PR. Every milestone breaks down into **3–8 tiny, single-concept atomic PRs (~50–200 lines, 1–4 files each)** so every diff is easy to review and learn from (~30–40+ small PRs across `M0`–`M7`). **AI never runs `git push`** — every commit uses the standard `### What` / `### Why` / `### Testing` / `### References` / `### Notes/TODOs` format (`~/.gitmessage`) and waits for owner review/push.

| Milestone | Epic Scope | Atomic PR Slices (1 Concept & ~50–200 Lines Each) |
| :--- | :--- | :--- |
| **`M0`** *(Machine-Local)* | Global `AGENTS.md` (Antigravity + Kiro) & global publishing skill | 1. ✅ Global `~/.gemini/config/AGENTS.md` + `~/.kiro/steering/AGENTS.md` symlink<br>2. *(Deferred until `M3` schema is live)* Machine-local publishing skill with anonymization gate |
| **`M1`** *(PR #1)* | Repo foundation docs, conventions & publishing contract | 1. ✅ *(Delivered as one 9-file, ~464-line docs-only baseline PR at the owner's request; a one-time exception to the size rule. Original plan was 3 slices.)* Repo-local `AGENTS.md`, `README.md`, `.github/pull_request_template.md`, `.gitignore`, `.env.example`, and `docs/` (`roadmap-and-features`, `architecture`, `blog-publishing-contract`, `planning-decisions`) |
| **`M2`** | Bare Next.js App Router scaffold + AWS Amplify Gen 3 smoke deploy | 1. ✅ Scaffold minimal Next.js (TS, App Router, `--no-cache-components`) + Tailwind CSS v4 + ESLint + `typecheck`/`lint`/`build` scripts + migrated `icon.png` + `docs/project-structure-and-commands.md`<br>2. ✅ Bare placeholder `/` ("The Cloud Pundit — Hitchhiker's guide to the Cloud and AI"), remove starter `public/*.svg`, + dynamic `/api/health` route & `verify:smoke` script<br>3. ✅ `aws amplifygen3 create` (`amplify.jsonc`), verified Amplify Gen 3 `preview` smoke deploy (`verify:smoke`), and wired GitHub auto-deploys (`main` → `production`)<br>4. ✅ Throwaway Keystatic-on-Amplify spike (not merged): proved GitHub App OAuth + `src/proxy.ts` Basic Auth + static `/` isolation + CloudWatch `Middleware`/`SSR` compute metrics; accepted `ADR-008` (Hybrid Local + Production Keystatic + CloudWatch alarm) and switched `preview` to CLI-only deploys (`--git-branch ""`) |
| **`M3`** | Content schema, Zod validator, isolated Keystatic `/keystatic` CMS & pinned Post #1 | 1. `src/site.config.ts` (anonymous brand + provider-agnostic newsletter config)<br>2. `src/lib/blog/schema.ts` + `src/lib/blog/posts.ts` (Zod schema incl. `pinned`, `series`, `seriesOrder`, draft filtering, reading time, headings)<br>3. `scripts/check-content.ts` (`npm run check:content`) + Pinned Post #1 (`content/blog/start-here-learning-cloud-and-applied-ai.mdx`)<br>4. `keystatic.config.ts` (`local` in dev, env-configured `github` in prod)<br>5. Isolated `(cms)` route group (`/keystatic/[[...params]]`) + dynamic `/api/keystatic/[...params]` (`force-dynamic`)<br>6. Server-side HTTP Basic Auth gate (`src/proxy.ts` / `middleware.ts`) protecting `/keystatic*` and `/api/keystatic*` in production |
| **`M4`** | Public `(site)` shell, dark/light theme, homepage & `/about` | 1. Move public routes into `(site)` route group + anti-FOUC dark/light theme script & `ThemeToggle.tsx`<br>2. `Header.tsx` & `Footer.tsx` (zero public links to `/keystatic`)<br>3. `PostCard.tsx` ("Start Here" pinned badge, reading time, `updatedDate`, tags)<br>4. Homepage `/` (hero, pinned "Start Here" card, latest posts, topic pills)<br>5. Anonymous brand-only `/about` page |
| **`M5`** | MDX renderer, Shiki code blocks, ToC, Callouts, Mermaid, Series & Tag pages | 1. `MdxContent.tsx` (`next-mdx-remote/rsc` + `remark-gfm` + `rehype-slug` + `rehype-pretty-code` dual-theme Shiki)<br>2. `CopyCodeButton.tsx` + `<Callout>` MDX component<br>3. `<Mermaid>` diagram component for architecture diagrams<br>4. `TableOfContents.tsx` + `SeriesNav.tsx`<br>5. `/blog` archive + `/blog/[slug]` SSG article pages (`generateStaticParams`, Prev/Next nav)<br>6. `/tags` + `/tags/[tag]` SSG pages |
| **`M6`** | Provider-agnostic newsletter, RSS feed, client search & SEO | 1. `NewsletterForm.tsx` (zero-SDK generic `POST` action / external link / RSS fallback driven by `NEXT_PUBLIC_NEWSLETTER_*`) + `/newsletter` page<br>2. Embed `NewsletterForm` on homepage & article footer<br>3. `/rss.xml` static RSS 2.0 feed with full post content<br>4. `/search-index.json` + `/search` (`SearchClient.tsx`)<br>5. `sitemap.ts`, `robots.ts` (disallowing `/keystatic*`), `not-found.tsx`<br>6. Auto-generated OpenGraph social cards (`src/app/(site)/blog/[slug]/opengraph-image.tsx`) |
| **`M7`** | CI safety gate, deployment runbook, MCP wiring & launch series | 1. `.github/workflows/ci.yml` (`check:content` + `typecheck` + `lint` + `build` on every push & Draft PR)<br>2. `docs/deployment-aws-amplify.md` (dedicated AWS profile + `AWS_MCP_PROXY_PROFILES`, Amplify Gen 3 Basic, CLI-only `preview`, free CloudWatch `Middleware ComputeDuration` alarm, `thecloudpundit.com` DNS cutover & Hashnode domain detach, generic Keystatic GitHub App + `CMS_BASIC_AUTH_*`, GitHub MCP PAT, CAN-SPAM-safe newsletter setup)<br>3. Draft & publish the 4-part anonymous launch technical series (1 atomic PR per post)<br>4. *(Post-launch TODO)* **Multi-Platform Content Syndication (Medium, Hashnode, Dev.to, Substack):** Replicate published `.mdx` posts onto external discovery platforms under the anonymous **The Cloud Pundit** persona — always publishing on `thecloudpundit.com` first and setting each external copy's **canonical URL** (`rel="canonical"`) to `https://thecloudpundit.com/blog/<slug>` so SEO credit stays on our own domain (evaluate RSS import / API automation once the launch series is live) |

> **Proposed Fast Path to First Post:** The Amplify field-notes post is time-sensitive (few people have written about Amplify Gen 3). After `M2` and `M3` slices 1-3, ship a minimal `/blog` + `/blog/[slug]` (trimmed `M5` slices 1 and 5) and publish the post first. Theme toggle, tags, search, OpenGraph images, series navigation, and the newsletter then follow in their milestones. Confirm or reject this reorder before `M3` starts.
>
> **Terminology:** "Atomic PR #N" in older notes means the Nth slice of the current milestone, so `M2` slice 1 is the Next.js scaffold.

---

## 3. Initial Content Backlog (100% Anonymous & Domain-Agnostic)

> **Verified Evidence Notebook:** Exact CLI outputs, AWS pricing/pause facts, HTTP headers, and CloudWatch `AWS/AmplifyGen3` numbers for Parts 1–4 are preserved in [`docs/launch-series-notes.md`](launch-series-notes.md).

1. **Pinned Post #1 (`pinned: true` — "Start Here" Living Roadmap):**
   - *Slug:* `start-here-learning-cloud-and-applied-ai`
   - *Scope:* Anonymous intro to *The Cloud Pundit* (an experienced Java & AWS backend engineer learning modern Frontend, Python, and Applied AI in public) + a continuously updated syllabus of *what to learn and how* linking to each post as it ships + newsletter CTA.
2. **Launch Series — Part 1 (Competitive Analysis):**
   - *Topic:* *AWS Amplify Gen 3 vs. Vercel vs. Cloudflare Pages vs. GitHub Pages (Plus Managed Postgres vs. Supabase): A Backend Engineer's Cost & Architecture Comparison* — free-tier vs. flat paid step-up (`$20/mo` vs. per-seat + external DB), hard-pause vs. overage billing, SSR runtime trade-offs for Git-backed CMSs like Keystatic, and zero-lock-in portability.
3. **Launch Series — Part 2 (Hands-On Field Notes):**
   - *Topic:* *Hands-On with AWS Amplify Gen 3: CLI Setup, Free Tier Reality, and Debugging a Silent `GIT_CLONE_FAILED` (Git SHA-256 vs. SHA-1)* — exact `aws amplifygen3` workflow (`create`, `amplify.jsonc`, `deploy`, `app edit --git`, `deployment get`), Amplify Basic `$0/mo` on paid AWS accounts, unexpected initial `0.0` `amplifygen3` Service Quotas (`L-437F4782`, separate from legacy `amplify`) on an existing AWS account with no prior Amplify Gen 3 usage before flipping to `25.0` (exact cause unconfirmed, observed after opening the Amplify Console / waiting a few minutes), and controlled A/B experiment proving SHA-256 clone failure with zero CloudWatch logs.
4. **Launch Series — Part 3 (Amplify Gen 3 SSR Deep-Dive — Hands-On Tested):**
   - *Topic:* *How AWS Amplify Gen 3 Runs Next.js Static vs. Dynamic SSR & Middleware (With Live CloudWatch Metrics)* — how `○ Static` routes serve off CloudFront CDN (`0` compute invocations) while `ƒ Dynamic` (`force-dynamic`, `Cache-Control: no-store`) and Next.js 16 `src/proxy.ts` split into two separate warm container tiers (`ComputeType: SSR` and `ComputeType: Middleware`, ~7-min warm idle window), verifying separate compute-vs-CDN pause behavior on Amplify Basic, and live results from the Keystatic GitHub OAuth + Basic Auth `src/proxy.ts` spike (including the RFC 7617 path-prefix 2-prompt nuance and why we turned off automatic `preview` builds).
5. **Launch Series — Part 4 (AI Coding Agent Guardrails):**
   - *Topic:* *AWS Agent Toolkit & the New AWS Experience: How Auto-Injected `AGENTS.md` Guardrails Work — and Why They Go Stale After You "Activate Advanced Features"* — `aws-starter-rules.md` vs. `aws-agent-rules.md`, MCP proxy profiles (`AWS_MCP_PROXY_PROFILES`), and clean global vs. repo-local `AGENTS.md` hygiene.
6. **Ongoing Applied AI Engineering Topics (Future Posts):**
   - A Java/AWS Engineer's Mental Model for Python (`uv`, FastAPI, Pydantic v2)
   - Hybrid Neuro-Symbolic AI: Why Deterministic Code Should Own Math & Rules While LLMs Own Language
   - Hybrid RAG in PostgreSQL 17 (`pgvector` + BM25 Full-Text Search + Reciprocal Rank Fusion)
   - Enforcing Hard Cost & Abuse Guardrails on Public AWS Lambda + Bedrock Endpoints
   - Tracing & Evaluating AI Agents with LangGraph, Langfuse, and Golden Eval Suites
   - Building Your First MCP Server with `FastMCP`
