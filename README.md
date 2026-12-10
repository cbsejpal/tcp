# `thecloudpundit.com` — The Cloud Pundit

> **"Hitchhiker's guide to the Cloud and AI"**

A free, Git-owned, privacy-first Cloud & Applied AI technical blog and provider-agnostic newsletter built incrementally — one small, reviewable PR at a time — with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **MDX**, and **Keystatic (`/keystatic`)**, hosted on **AWS Amplify Gen 3**.

## Quick Commands

```bash
npm install           # Install pinned dependencies
npm run dev           # Start local dev server at http://localhost:3000
npm run lint          # Run ESLint (Next.js Core Web Vitals + TypeScript)
npm run typecheck     # Generate Next.js route types + strict tsc --noEmit
npm test              # Unit tests (node:test) for blog lib and Keystatic auth gate
npm run build         # Production build & static prerender check
npm run verify:smoke  # Smoke-test / (static, 0 compute; set BASE_URL for live deploys)
```

## Documentation Hub (`docs/`)
- [`docs/roadmap-and-features.md`](docs/roadmap-and-features.md) — Current status, next atomic PR, Milestones `M0`–`M7` breakdown, and initial technical content backlog.
- [`docs/changelog.md`](docs/changelog.md) — Full history of completed milestone slices (older entries moved out of the roadmap's status box).
- [`docs/architecture.md`](docs/architecture.md) — System architecture diagram, layer-by-layer design (SSG blog, isolated Basic-Auth-gated Keystatic SSR, provider-agnostic RSS/newsletter), ADRs, and verification criteria.
- [`docs/project-structure-and-commands.md`](docs/project-structure-and-commands.md) — Exact scaffolding & verification commands plus a file-by-file walkthrough of the Next.js codebase (with Java/AWS mental models).
- [`docs/blog-publishing-contract.md`](docs/blog-publishing-contract.md) — Canonical `content/blog/*.mdx` frontmatter contract, anonymization checklist, and GitHub MCP Draft PR publishing workflow.
- [`docs/planning-decisions.md`](docs/planning-decisions.md) — Sanitized, durable record of key technical, hosting, CMS, and privacy decisions.
- [`docs/launch-series-notes.md`](docs/launch-series-notes.md) — PII-free technical field notes and verified live metrics for Launch Series Parts 1–4.

## Shared AI Coding Conventions
- [`AGENTS.md`](AGENTS.md) — Repo-local engineering, anonymity, and verification rules loaded natively by both **Antigravity** and **Kiro** (extending global machine-local conventions).
