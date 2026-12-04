# Launch Series — Verified Field Notes & Raw Evidence (`thecloudpundit.com`)

> **Purpose:** Durable, **100% PII-free** technical notebook preserving exact verified CLI results, AWS pricing/quota facts, HTTP headers, and CloudWatch metrics captured during `M1`–`M2` so future sessions (Antigravity or Kiro) can draft Launch Series Parts 1–4 with zero guesswork.
>
> Follow [`docs/blog-publishing-contract.md`](blog-publishing-contract.md) §4 (anonymity checklist) whenever turning these notes into public `.mdx` articles.

---

## Part 1 — Hosting & Pricing Comparison (Amplify Gen 3 vs. Alternatives)

- **Why migrate off Hashnode (`Last verified: 2026-12-02`):** Per [Hashnode's pricing page](https://hashnode.com/pricing), custom domains and agent write access (MCP, CLI, GraphQL API) are gated behind **Hashnode Pro (`$5/mo` per seat)**.
- **AWS Amplify Gen 3 Plans (`Last verified: 2026-12-03`):** Source: official [AWS Amplify Pricing and Spend Limits docs](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html).
  - **Basic (`$0/mo`, including on paid AWS accounts):**
    - Delivery: `1,000,000` CDN requests/mo, `100 GB` transfer/mo (~100k–200k typical static blog pageviews/mo at ~5–10 requests and ~300–800 KB per cold pageview).
    - Compute (shared across builds, SSR, and Middleware): `5 vCPU-hours` (`18,000` vCPU-seconds) + `400 GB-hours` memory/mo.
    - Limits: `25` apps, `2` environments/app, `2` backends (`100` BCU-hrs per backend, `1 GB-month` per branch / `2 GB-months` account DB storage; basic backends pause after 7 days of inactivity).
    - Security included free: Always-on L3/L4 DDoS protection + managed AWS WAF (`AWSManagedRulesKnownBadInputsRuleSet`, `AWSManagedRulesAmazonIpReputationList`, `AWSManagedRulesCommonRuleSet`, `NoUserAgentBlock`).
  - **Separate Hard-Pause Behavior on Basic (no overage option; resets 1st of month):**
    - Exceeding **Compute** (`5 vCPU-hrs` or `400 GB-hrs`) pauses **only** server-side compute (`SSR` / `Middleware`) and blocks new builds — **static CDN pages keep serving normally**.
    - Exceeding **Delivery** (`1M` requests or `100 GB` transfer) stops the entire website from serving until monthly reset or plan upgrade.
  - **Paid Step-Up:** **Pro** is `$20/mo` flat (no per-seat fee; `100 vCPU-hrs`, `1,000 GB-hrs`, `1M` CDN requests, `1 TB` transfer, optional capped overages at `$0.12/vCPU-hr` and `$0.0159/GB-hr`, custom WAF Web ACLs). **Pro Plus** is `$45/mo`.
  - **Separate AWS Costs Not Included in Plan:** CloudWatch Logs beyond AWS's `5 GB/mo` free tier (keep access-log sampling low/off), Route 53 hosted zones if used, and any external AWS resources connected to the app.
- **Stack Portability & Runtime Trade-offs:**
  - **GitHub Pages:** Static HTML only — cannot run server-side Keystatic GitHub OAuth routes.
  - **Cloudflare Workers/Pages:** V8 isolate runtime (`workerd`) rather than Node.js, adding Node-compatibility friction for Keystatic OAuth.
  - **Next.js App Router + plain `.mdx` in Git:** Zero database, zero CMS paywall, portable to Vercel/Cloudflare/Docker/ECS with zero content migration.

---

## Part 2 — Hands-On AWS Amplify Gen 3 CLI Setup & Git SHA-256 Gotcha

- **Declarative Gen 3 Config (`amplify.jsonc`):** Created via `aws amplifygen3 create` (not legacy `amplify.yml`); runs `npm ci` and `npx @aws-amplifygen3/adapter-nextjs` outputting to `.amplify/`.
- **Local Adapter Build Gotcha (ESLint):** Running `npx @aws-amplifygen3/adapter-nextjs` locally writes generated files into `.amplify/`; add `.amplify/**` to both `.gitignore` and ESLint `globalIgnores` so `npm run lint` doesn't fail on adapter output.
- **Monorepo / Subdirectory Support:** When a Next.js app lives in a monorepo subdirectory (e.g., `apps/web/amplify.jsonc`), point Amplify at it with `aws amplifygen3 app edit --root-dir apps/web` before wiring `--git <repo> --git-branch main`.
- **Initial Service Quota Observation (`amplifygen3`, separate from legacy `amplify`):**
  - Observed quota `L-437F4782` starting at `0.0` on an existing AWS account with no prior Amplify Gen 3 usage before flipping to `25.0` (exact cause unconfirmed — observed after opening the Amplify Console and waiting a few minutes).
- **Controlled A/B Experiment — Git `sha256` vs. `sha1` (`2026-12-02`):**
  - GitHub and Keystatic GitHub App OAuth accept `sha256` repos, **but AWS Amplify Gen 3 Git-triggered deployments fail on `sha256` repos with `GIT_CLONE_FAILED` ("Request encountered an internal error") and zero CloudWatch build logs** (fails during `git clone` before the build container starts).
  - An identical Next.js app in a `sha1` control repo (`git init --object-format=sha1`) deployed cleanly (`HTTP 200`) on the first attempt.
- **Next.js 16.5 Scaffold & Build Gotchas (`2026-12-03`):**
  - Scaffold with `--no-cache-components`: Next.js 16's default `cacheComponents: true` and blocked `127.0.0.1` dev origins caused `/keystatic` to render blank in earlier tests.
  - `tsc --noEmit` fails on fresh checkouts (`Cannot find name 'LayoutProps'`) because Next.js 16 generates route types into `.next/types/` — run `next typegen && tsc --noEmit` in `npm run typecheck`.
  - Passing `--no-turbopack` to `create-next-app` had no visible effect in Next.js 16.5 (it still generates a `turbopack` block in `next.config.ts` and builds with Turbopack).
  - `create-next-app` leaves `font-family: Arial, Helvetica, sans-serif;` on `body` in `globals.css`, silently overriding the loaded `Geist` font unless removed.
- **Amplify Gen 3 `amplify.jsonc` & Runtime Notes:**
  - Any non-empty setting in `amplify.jsonc` overrides values stored via `aws amplifygen3 app edit`.
  - Keep `package.json`'s `build` script as plain `next build` — `@aws-amplifygen3/adapter-nextjs` runs `next build` internally (never point `output_directory` at `.next`).
  - `aws amplifygen3 deploy` uploads local working-tree files directly and never exercises Git clone; only a push to a connected Git repository tests clone compatibility.
  - Amplify Gen 3 cloud builds run on **Node 24** — verify builds on cloud even if your local dev machine runs a newer Node (e.g., Node 26).

---

## Part 3 — Static vs. Dynamic SSR, `src/proxy.ts` Middleware & Keystatic Live Spike (`2026-12-03`)

### Stack & Build Baseline (Throwaway Spike on Amplify Gen 3 `preview`)
- **Packages tested:** `next@16.5.0` (Turbopack, `--no-cache-components`), `react@19.3.1`, `@keystatic/core@^0.6.10`, `@keystatic/next@^5.0.5`.
- **Dependency check:** Installed cleanly with **0 React 19 peer dependency conflicts** and **0 vulnerabilities** (added `186` packages).
- **Cloud build speed (`aws amplifygen3 deploy -e preview`):** Upload `0.8s`, cloud build (`npm ci` + `@aws-amplifygen3/adapter-nextjs`) **`32s`**, deploy **`7.8s`**, total **`42s`**.
- **Next.js route table confirmed at build time:**
  - `○ /` (Static)
  - `ƒ /api/health` (Dynamic, `force-dynamic`, `Cache-Control: no-store`)
  - `ƒ /keystatic/[[...params]]` (Dynamic, `force-dynamic`)
  - `ƒ /api/keystatic/[...params]` (Dynamic, `force-dynamic`)
  - `ƒ Proxy (Middleware)` (`src/proxy.ts`, Next.js 16 replacement for deprecated `middleware.ts`)

### Live HTTP & Proxy Findings
- **Static `/` stayed cached at CloudFront:** `200`, `cache-control: public, max-age=3600`, `age: 82`.
- **Dynamic `/api/health` executed live on every request:** `200`, `cache-control: no-store`, `age: 0`, advancing ISO timestamps across consecutive calls.
- **`src/proxy.ts` + Amplify `--secret` env vars + `Authorization` passthrough:**
  - Amplify injected `--secret` vars (`CMS_BASIC_AUTH_USER`, `CMS_BASIC_AUTH_PASS`) into `src/proxy.ts` and forwarded `Authorization: Basic ...` untouched through CloudFront.
  - Unauthenticated and wrong-credential requests to `/keystatic`, `/api/keystatic/github/login`, and `/api/keystatic/github/oauth/callback` all returned **`401 Unauthorized`** with `WWW-Authenticate: Basic`, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`, and plain-text body `"Authentication required."` (zero Keystatic HTML/JS leaked).
  - Unset production secrets fail closed (`503 Service Unavailable`) so `/keystatic` can never accidentally load unauthenticated.
- **GitHub App OAuth & Keystatic source-code insights:**
  - `@keystatic/core` constructs `redirect_uri` from `new URL(req.url).origin`. Amplify Gen 3 preserved the public HTTPS `preview` origin cleanly, so GitHub OAuth `redirect_uri` validation passed with zero proxy header workarounds.
  - `@keystatic/core` hardcodes `basePath: '/keystatic'` and `redirect('/keystatic')` — you cannot simply rename `/keystatic` to an arbitrary secret URL.
  - **RFC 7617 2-Prompt Browser Nuance:** Browsers cache HTTP Basic Auth credentials by **path prefix** (protection space). Prompt #1 cached credentials for `/keystatic/*`; clicking *"Sign in with GitHub"* navigated to sibling prefix `/api/keystatic/github/login`, triggering Prompt #2. Once both prefixes were cached, the cross-site redirect back to `/api/keystatic/github/oauth/callback` reused them seamlessly and branch creation + `.mdx` commit succeeded on GitHub.

### Live CloudWatch `AWS/AmplifyGen3` Metrics (`Period=60s`)
- **Zero-compute proof for static `/` and `401`-blocked bots:**
  - In the `22:54` verification minute: `16` `WebRequests` produced only **`4` `Middleware` invocations** (matching the 4 `/keystatic*` test requests) and **`3` `SSR` invocations** (matching the 3 `/api/health` test requests) — **`0`** compute invocations for `/` and **`0`** `SSR` invocations for `401`-blocked `/keystatic*` requests.
- **Two separate warm container tiers:**
  - Amplify Gen 3 runs `ComputeType: Middleware` (`src/proxy.ts`) and `ComputeType: SSR` (Node.js server routes) as distinct container tiers.
  - Observed warm idle window: **~7 minutes** (`60,000 ms/min` `ComputeDuration` with `0` invocations) before scaling to zero.
- **Active CMS login peak (`22:57`):**
  - `ComputeDuration`: `240,000 ms` total (`120,000 ms` SSR + `120,000 ms` Middleware)
  - `ComputeMaxMemoryUsed`: **`228 MB`** SSR / **`166 MB`** Middleware
  - `ComputeCpuTime`: **`529 ms`** total (`323 ms` SSR + `206 ms` Middleware ≈ `0.5s` vCPU — `<0.003%` of the monthly `18,000s` Basic pool).
- **Preview Auto-Deploy Multiplier (Key Cost Optimization):**
  - Default `preview` branch tracking (`*, !main` with both `Deploy on push` and `Deploy on PR` enabled) triggered **2 automatic builds** in 2 minutes when Keystatic created a branch and committed 1 note — AND auto-promoted over the active preview deployment.
  - Fix applied: `aws amplifygen3 env edit --git-branch "" --env preview` clears branch tracking and disables push/PR/fork-PR triggers on `preview`, switching `preview` to on-demand CLI deploys (`aws amplifygen3 deploy -e preview`) while `production` stays auto-deployed on `main` pushes only.
- **Bot Defense at `$0/mo`:** Built-in AWS WAF managed rules + zero public links to `/keystatic` + `Middleware` `401` short-circuit + separate Compute-vs-CDN pause isolation + planned free CloudWatch Alarm (`$0/mo` within 10-alarm free tier) on `AWS/AmplifyGen3` `ComputeDuration` (`ComputeType=Middleware`, `EnvironmentName=production`).

---

## Part 4 — AI Coding Agent Guardrails (`AGENTS.md` + AWS Agent Toolkit)

- **Single machine-local source of truth:** Global `~/.gemini/config/AGENTS.md` symlinked to `~/.kiro/steering/AGENTS.md`, overridden cleanly by repo-local [`AGENTS.md`](../AGENTS.md).
- **AWS Agent Toolkit drift:** Auto-injected `aws-starter-rules.md` vs. `aws-agent-rules.md` after activating advanced features — verify rules don't go stale across tools.
- **Multi-account AWS isolation:** Keep separate AWS CLI profiles (`--profile <name>`) and list them in space-separated `AWS_MCP_PROXY_PROFILES` across both Antigravity and Kiro MCP configs so separate AWS accounts never cross-contaminate.
- **Third-party tool-injected `AGENTS.md` (Next.js 16.5):** Running `next dev` silently generates (and recreates on every run) a 17-line third-party `AGENTS.md` instructing coding agents to read `node_modules/next/dist/docs/` and follow CLI upgrade reminders. Disable it explicitly in `next.config.ts` with `agentRules: false` and `experimental: { agentUpgrade: false }` so tool-generated instructions never collide with owner-authored `AGENTS.md`.
