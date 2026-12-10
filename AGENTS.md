# Engineering & AI Agent Conventions (`thecloudpundit.com`)

**Repo-specific conventions only.** Global defaults (Go Slow / `help_level: HIGH`, explicit approval before changes, small atomic PRs of ~50–200 lines & 1–4 files, ELI5 Java/AWS explanations, commit message template, never `git push`, privacy/unlinkability, docs sync, and AWS Agent Toolkit rules) live in `~/.gemini/config/AGENTS.md` (symlinked to `~/.kiro/steering/AGENTS.md`) and always apply; where this file conflicts, this file takes precedence.

## Session Start Protocol
1. Read [`docs/roadmap-and-features.md`](docs/roadmap-and-features.md) (**Current Status & Next Atomic PR** box at the top) before proposing or writing any code.
2. Read [`docs/architecture.md`](docs/architecture.md) and [`docs/planning-decisions.md`](docs/planning-decisions.md) so you preserve existing architectural decisions and constraints.

## Repo Workflow
- **Solo-dev workflow (`main` directly):** Commit routine atomic slices directly on `main` — do **not** create feature branches unless it is a throwaway spike (e.g., `M2` slice 4), an AI-drafted blog post via GitHub MCP (`post/<slug>` Draft PR), or the owner explicitly asks for a branch.

## Stack & Project Structure
- **Site:** `thecloudpundit.com` — **The Cloud Pundit** (*"Hitchhiker's guide to the Cloud and AI"*).
- **Framework & CMS:** **Next.js (App Router, strict TypeScript)** + **Tailwind CSS v4** + **MDX** (`next-mdx-remote/rsc`) + **Keystatic** (`/keystatic`).
- **Hosting:** Dedicated AWS account on **AWS Amplify Gen 3 Basic (`$0/mo`)** configured via `amplify.jsonc` and standard Git `sha1` object format.
- **Content Path:** All published articles and drafts live as `.mdx` files in `content/blog/<kebab-case-slug>.mdx`, validated at build time and in CI against a strict Zod schema (`npm run check:content`). See [`docs/blog-publishing-contract.md`](docs/blog-publishing-contract.md).
- **CMS Isolation:** Keep `keystatic.config.ts` and Keystatic routes strictly inside `src/app/(cms)/` and `src/app/api/keystatic/` (with `export const dynamic = 'force-dynamic'`), gated behind server-side HTTP Basic Auth in production, and excluded from `robots.ts` and `sitemap.ts`. Never link to `/keystatic` in public UI or import `keystatic.config.ts` into `src/app/(site)/`.
- **Provider-Agnostic Newsletter:** Rely solely on `/rss.xml` + env-driven static HTML form configuration (`NEXT_PUBLIC_NEWSLETTER_*`) — never hardcode third-party newsletter SDKs into public bundles.

## Brand & Anonymity Guardrails
- **Anonymous Persona Only:** Public pages, metadata, RSS, and OpenGraph use **The Cloud Pundit** only — zero personal names, company names, product or team names, personal emails, personal social/GitHub handles, or AWS account IDs. An employer category and count (for example "FAANG" or "2x FAANG") is allowed.
- **Domain-Agnostic Content:** Keep all articles, examples, and committed repo docs 100% general and standalone.
- **AI-Assisted Writing Disclosure:** Start every blog post in `content/blog/*.mdx` with a brief disclosure note at the top stating it was written with AI assistance for drafting and editing (e.g., `> **AI-assisted writing:** This post was written with AI assistance for drafting and editing.`). Keep it short.

## Verification Commands
- Docs-only slices: verify all relative Markdown links, Mermaid syntax balance, and zero PII/secret leaks.
- App slices (`M2`+): run `npm run lint && npm run typecheck && npm test && npm run build` (plus `npm run check:content` from `M3` onward) and verify rendered pages locally before committing.
- Infra slices (`infra/`): run `cd infra && npm run typecheck && npm test && npm run synth`. Never `cdk deploy` without owner approval and a verified `--profile`/region.
