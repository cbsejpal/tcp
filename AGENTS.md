# Engineering & AI Agent Conventions (`thecloudpundit.com`)

**Repo-local rules for both Antigravity and Kiro.** Universal personal defaults (Go Slow / `help_level: HIGH`, explicit approval before coding, small atomic PRs of ~50–200 lines & 1–4 files, never `git push`, commit/PR template, ELI5 Java/AWS mental models, privacy/unlinkability, and AWS Agent Toolkit rules) are inherited from the machine-local global `AGENTS.md`. Where this file conflicts with global rules, this file takes precedence.

## Session Start Protocol
1. Read [`docs/roadmap-and-features.md`](docs/roadmap-and-features.md) (**Current Status & Next Atomic PR** box at the top) before proposing or writing any code.
2. Read [`docs/architecture.md`](docs/architecture.md) and [`docs/planning-decisions.md`](docs/planning-decisions.md) so you preserve existing architectural decisions and constraints.
3. Always work on **one small, single-concept atomic PR at a time** — pause for explicit owner approval before creating, editing, or deleting workspace files or AWS resources.

## Core Working Rules (Repeated Here So This Repo Works Without the Global File)
- Go slow: one small step at a time, explain what and why before running anything, and pause for review (`help_level: HIGH`).
- Ask before creating, editing, or deleting files, Git history, or AWS resources.
- Keep slices small (~50-200 lines, 1-4 files, 1 concept). Documented exception: the `M1` baseline docs commit.
- **Solo-dev workflow (`main` directly):** Commit routine atomic slices directly on `main` — do **not** create feature branches unless it is a throwaway spike (e.g., `M2` slice 4), an AI-drafted blog post via GitHub MCP (`post/<slug>` Draft PR), or the owner explicitly asks for a branch.
- Never run `git push`; commit locally only when approved.
- Never commit PII, AWS account IDs, or cross-references to other personal sites or repos.

## Stack & Project Structure
- **Site:** `thecloudpundit.com` — **The Cloud Pundit** (*"Hitchhiker's guide to the Cloud and AI"*).
- **Framework & CMS:** **Next.js (App Router, strict TypeScript)** + **Tailwind CSS v4** + **MDX** (`next-mdx-remote/rsc`) + **Keystatic** (`/keystatic`).
- **Hosting:** Dedicated AWS account on **AWS Amplify Gen 3 Basic (`$0/mo`)** configured via `amplify.jsonc` and standard Git `sha1` object format.
- **Content Path:** All published articles and drafts live as `.mdx` files in `content/blog/<kebab-case-slug>.mdx`, validated at build time and in CI against a strict Zod schema (`npm run check:content`). See [`docs/blog-publishing-contract.md`](docs/blog-publishing-contract.md).
- **CMS Isolation:** Keep `keystatic.config.ts` and Keystatic routes strictly inside `src/app/(cms)/` and `src/app/api/keystatic/` (with `export const dynamic = 'force-dynamic'`), gated behind server-side HTTP Basic Auth in production, and excluded from `robots.ts` and `sitemap.ts`. Never link to `/keystatic` in public UI or import `keystatic.config.ts` into `src/app/(site)/`.
- **Provider-Agnostic Newsletter:** Rely solely on `/rss.xml` + env-driven static HTML form configuration (`NEXT_PUBLIC_NEWSLETTER_*`) — never hardcode third-party newsletter SDKs into public bundles.

## Brand, Anonymity & Privacy Guardrails
- **Anonymous Persona Only:** Public pages, metadata, RSS, and OpenGraph use **The Cloud Pundit** only — zero personal names, employers, personal emails, personal social/GitHub handles, or AWS account IDs.
- **Standalone & Unlinkable:** Keep all articles, examples, and committed repo docs 100% general and domain-agnostic. Never reference unrelated personal projects, domains, or repositories.

## Verification Before Done
- Docs-only PRs: verify all relative Markdown links, Mermaid syntax balance, and zero PII/secret leaks.
- App PRs (`M2`+): run `npm run lint && npm run typecheck && npm run build` (plus `npm run check:content` from `M3` onward) and verify rendered pages locally before committing.
- **Never run `git push`:** Stage and commit locally only after explicit owner approval; the owner reviews and pushes manually.
