# Blog Publishing Contract & MCP Workflow (`thecloudpundit.com`)

> **Purpose:** Canonical specification for humans, Keystatic (`/keystatic`), and AI agents (local or via GitHub MCP) authoring posts for **The Cloud Pundit** (`thecloudpundit.com`).

---

## 1. File Location & Naming

- **Directory:** `content/blog/`
- **Filename:** `<kebab-case-slug>.mdx` (lowercase letters, digits, and hyphens only; e.g., `aws-amplify-gen-3-hands-on-git-sha256-gotcha.mdx`).
- **URL Mapping:** `content/blog/<slug>.mdx` renders at `https://thecloudpundit.com/blog/<slug>`.
- **Images:** Store post-specific images in `public/images/blog/<slug>/<filename>` and reference them as `/images/blog/<slug>/<filename>`.

---

## 2. YAML Frontmatter Schema (Enforced by Zod & Keystatic)

Every `.mdx` file in `content/blog/` **must** match `src/lib/blog/schema.ts` and `keystatic.config.ts`:

```yaml
---
title: "Hands-On with AWS Amplify Gen 3: CLI Setup and the Git SHA-256 Gotcha"
description: "Field notes from deploying Next.js on AWS Amplify Gen 3 via CLI, verifying Basic free-tier billing, and isolating a silent GIT_CLONE_FAILED error."
pubDate: "2026-12-03"
updatedDate: "2026-12-03"         # Optional (YYYY-MM-DD); shown prominently on living/pinned guides
draft: false                      # Optional (default: false); true hides post in production builds
pinned: false                     # Optional (default: false); true pins "Start Here" card to top
featured: false                   # Optional (default: false)
tags:
  - aws
  - amplify
  - nextjs
  - git
series: "AWS Amplify Gen 3 Field Notes"   # Optional; groups multi-part series via <SeriesNav>
seriesOrder: 2                            # Optional positive integer; orders posts within a series
coverImage: "/images/blog/example/cover.png"  # Optional
coverAlt: "Architecture diagram"              # Optional (required if coverImage is set)
---
```

> **Canonical URLs:** There is no `canonicalUrl` field. Every post is the original, so its `<link rel="canonical">` is always its own `https://thecloudpundit.com/blog/<slug>` (set in `generateMetadata`). When you syndicate to Dev.to, Medium, or similar, set the canonical URL **on the external copy** to that same address. The schema is `.strict()`, so a stray `canonicalUrl` in frontmatter fails `check:content`.

### Field Rules
- **`title`** *(required, string, 10–120 chars)*: Clear, specific technical title (avoid clickbait).
- **`description`** *(required, string, 40–200 chars)*: Used in post cards, SEO `<meta description>`, OpenGraph cards, and RSS summaries.
- **`pubDate`** *(required, ISO date `YYYY-MM-DD`)*: Original publication date.
- **`updatedDate`** *(optional, ISO date `YYYY-MM-DD`)*: Updated whenever a living guide (such as the pinned "Start Here" roadmap) or technical post is revised.
- **`tags`** *(required, 1–6 lowercase kebab-case strings)*: Each tag must be a slug in the canonical `topics` list in `src/site.config.ts` (currently `aws`, `amplify`, `serverless`, `lambda`, `bedrock`, `iac`, `devops`, `git`, `architecture`, `backend`, `nextjs`, `python`, `applied-ai`, `ai-agents`, `rag`, `evals`, `mcp`). Unknown tags fail validation; add a topic to the list in the same PR as the post that needs it.
- **`draft`** *(boolean, default `false`)*: Draft posts are omitted from production `/blog`, `/tags`, `/rss.xml`, `/search-index.json`, and `sitemap.xml`, while remaining visible in local dev previews.
- **`pinned`** *(boolean, default `false`)*: Pins evergreen anchor guides (e.g., `applied-ai-on-aws-for-backend-engineers.mdx`) at the top of `/` and `/blog`.

---

## 3. Supported MDX Components & Formatting

- Standard GitHub Flavored Markdown (tables, task lists, footnotes, fenced code blocks with language tags for dual-theme Shiki highlighting).
- Headings: Use `##` (`H2`) and `###` (`H3`) for body sections so the auto-generated Table of Contents stays clean (never duplicate `#` `H1` inside the body — the layout renders `title` as `H1`).
- Custom MDX components (added in `M5`):
  - `<Callout type="note" | "tip" | "warning" | "tradeoff" title="...">...</Callout>` — highlights Java/AWS mental models, trade-offs, and cost/security guardrails.
  - Fenced ```` ```mermaid ```` blocks — render architecture and sequence diagrams. Use fenced blocks, not a `<Mermaid chart={`...`} />` prop, because Keystatic's MDX field may not round-trip template-literal props (verify in `M3` before adding any prop-based component).
- **Keystatic compatibility (posts edited in `/keystatic`):** No `import` statements and no raw HTML tags in `.mdx` bodies; use Markdown syntax and only components registered as Keystatic content components (`<Callout>`).

---

## 4. Mandatory Anonymity & Privacy Checklist (Before Opening Any PR)

Every article drafted by a human or AI agent **must** pass these checks:
1. **Zero Personal PII:** No real names, company names, product or team names, home locations, personal emails, or personal social/GitHub handles. An employer category and count (for example "FAANG" or "2x FAANG") is allowed.
2. **Zero Infrastructure Identifiers:** No real AWS account IDs, ARNs, private bucket names, internal secrets, or real session tokens (always replace with placeholders like `<account-id>`, `<profile>`, or `<your-app>`).
3. **General & Domain-Agnostic:** Frame every architecture lesson, benchmark, and code sample as a standalone engineering guide — never reference unrelated personal sites, domains, or private projects.
4. **Verified Facts Only:** Label unverified estimates clearly, include `"Last verified: YYYY-MM-DD"` on pricing/quota tables, and prefer exact observed CLI output over speculation.
5. **AI-Assisted Writing Disclosure:** Start every post with a brief disclosure note at the top stating it was written with AI assistance for drafting and editing (e.g., `> **AI-assisted writing:** This post was written with AI assistance for drafting and editing.`). Keep it short.

---

## 5. AI Publishing Workflow via GitHub MCP (Draft PR Only)

AI agents writing via the **official GitHub MCP server** (configured with a Fine-Grained PAT scoped strictly to this repository's `Contents: Read & Write` and `Pull Requests: Read & Write`) follow this exact review-first workflow:

1. **Create a feature branch** from `main` named `post/<slug>` (never commit directly to `main`).
2. **Write `content/blog/<slug>.mdx`** adhering strictly to Sections 1–4 above (plus any images in `public/images/blog/<slug>/`).
3. **Open a Draft Pull Request** targeting `main` using the standard commit/PR format (`### What`, `### Why`, `### Testing`, `### References`, `### Notes/TODOs`).
4. **Automated Gate & Optional Preview:**
   - GitHub Actions CI runs `npm run check:content`, `npm run typecheck`, `npm run lint`, and `npm run build`.
   - When visual browser verification is needed before merge, the owner runs an on-demand **AWS Amplify Gen 3 CLI preview deploy** (`aws amplifygen3 deploy -e preview`) instead of auto-building every branch/PR push (conserving the Basic shared compute pool).
5. **Owner Review & Publish:**
   - The owner optionally polishes prose in `/keystatic` (on the PR branch) or locally, then manually merges the PR into `main`.
   - Merging to `main` triggers Amplify Gen 3 production deployment, updates `/rss.xml`, and lets the connected RSS-to-email newsletter provider draft or deliver the issue.
