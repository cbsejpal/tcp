# `thecloudpundit.com` — The Cloud Pundit

> **"Hitchhiker's guide to the Cloud and AI"**

A free, Git-owned, privacy-first Cloud & Applied AI technical blog and provider-agnostic newsletter built incrementally — one small, reviewable PR at a time — with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **MDX**, and **Keystatic (`/keystatic`)**, hosted on **AWS Amplify Gen 3**.

## Documentation Hub (`docs/`)
- [`docs/roadmap-and-features.md`](docs/roadmap-and-features.md) — Current status, next atomic PR, Milestones `M0`–`M7` breakdown, and initial technical content backlog.
- [`docs/architecture.md`](docs/architecture.md) — System architecture diagram, layer-by-layer design (SSG blog, isolated Basic-Auth-gated Keystatic SSR, provider-agnostic RSS/newsletter), ADRs, and verification criteria.
- [`docs/blog-publishing-contract.md`](docs/blog-publishing-contract.md) — Canonical `content/blog/*.mdx` frontmatter contract, anonymization checklist, and GitHub MCP Draft PR publishing workflow.
- [`docs/planning-decisions.md`](docs/planning-decisions.md) — Sanitized, durable record of key technical, hosting, CMS, and privacy decisions.

## Shared AI Coding Conventions
- [`AGENTS.md`](AGENTS.md) — Repo-local engineering, anonymity, and verification rules loaded natively by both **Antigravity** and **Kiro** (extending global machine-local conventions).
