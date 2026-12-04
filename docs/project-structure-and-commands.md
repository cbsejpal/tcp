# Project Structure & Commands Guide (`thecloudpundit.com`)

> **Living Learning Reference (Java / AWS Mental Models):** Explains every command we run and every file in the Next.js scaffold so you can always look up *what* a file does and *why* it exists without digging through chat history.

---

## 1. Everyday Local Commands

| Command | What It Does | Java / AWS Mental Model |
| :--- | :--- | :--- |
| `npm install` | Installs exact pinned dependencies from `package-lock.json` into `node_modules/`. | `mvn dependency:resolve` / Gradle dependency sync. |
| `npm run dev` | Starts the local Next.js dev server (Turbopack, hot reload) at `http://localhost:3000`. | `mvn spring-boot:run` with live reload. |
| `npm run lint` | Runs ESLint 10 (`eslint-config-next/core-web-vitals` + `typescript`) across the repo. | Checkstyle / SpotBugs / SonarLint static analysis. |
| `npm run typecheck` | Runs `next typegen && tsc --noEmit` to generate route types and verify strict TypeScript with zero JS output. | Generating protobuf/OpenAPI stubs + strict `javac` compile check. |
| `npm run build` | Compiles the production bundle and prerenders static pages into `.next/`. | `mvn package` producing the deployable production artifact. |
| `npm run start` | Serves the production build from `.next/` locally (run after `npm run build`). | Running `java -jar target/app.jar` locally. |

> **Why `next typegen` runs before `tsc --noEmit`:** Next.js 16 generates typed route helpers (such as `LayoutProps<"/">` in `src/app/layout.tsx`) into `.next/types/`. Running `next typegen` first guarantees `npm run typecheck` passes even on a clean checkout or CI runner where `.next/` does not exist yet.

---

## 2. How `M2` Slice 1 Was Scaffolded (Exact Commands & Flags)

Because the repository root already contained `README.md`, `.gitignore`, `AGENTS.md`, and `docs/`, we scaffolded Next.js in `/tmp/` first and copied only the new Next.js files into the repo root (preserving our existing `README.md` and `.gitignore`):

```bash
# 1. Create the atomic feature branch
git checkout -b m2-1-nextjs-scaffold

# 2. Scaffold Next.js 16 + Tailwind CSS v4 + ESLint into a temporary folder
npx create-next-app@latest /tmp/tcp-next-scaffold \
  --ts \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-cache-components \
  --no-react-compiler \
  --no-agents-md \
  --no-agent-feedback \
  --use-npm \
  --disable-git \
  --skip-install \
  --yes

# 3. Copy scaffold files into repo root (without overwriting README.md or .gitignore)
cp /tmp/tcp-next-scaffold/package.json \
   /tmp/tcp-next-scaffold/tsconfig.json \
   /tmp/tcp-next-scaffold/next.config.ts \
   /tmp/tcp-next-scaffold/eslint.config.mjs .
cp -R /tmp/tcp-next-scaffold/src /tmp/tcp-next-scaffold/public .
rm -rf /tmp/tcp-next-scaffold

# 4. Install dependencies and verify locally
npm install
npm run lint
npm run typecheck
npm run build
```

### Why Each `create-next-app` Flag Was Passed
- `--ts`: Strict TypeScript instead of plain JavaScript.
- `--tailwind`: Installs Tailwind CSS v4 (`@tailwindcss/turbopack`).
- `--eslint`: Installs ESLint 10 flat config with Next.js Core Web Vitals + TypeScript rules.
- `--app`: Uses the modern **App Router** (`src/app/`) instead of the legacy Pages Router.
- `--src-dir`: Keeps application code neatly under `src/` (just like `src/main/` in Java) separate from root config/docs.
- `--import-alias "@/*"`: Allows clean absolute imports like `@/lib/blog/posts` instead of `../../../lib/blog/posts`.
- `--no-cache-components`: Explicitly disables Next.js 16's `cacheComponents` flag, which causes blank renders with Keystatic (see [`docs/planning-decisions.md`](planning-decisions.md)).
- `--no-react-compiler`: Keeps the build minimal and predictable (no experimental compiler transforms yet).
- `--no-agents-md` / `--no-agent-feedback`: Prevents overwriting our custom repo-local [`AGENTS.md`](../AGENTS.md).
- `--use-npm --disable-git --skip-install --yes`: Uses `npm`, avoids creating a nested `.git` folder in `/tmp/`, and defers `npm install` until files are in the repo root so `node_modules/` and `package-lock.json` are generated once in the right place.

---

## 3. File-by-File Guide (What Everything Is For)

### Root Configuration Files
| File | Purpose | Java / AWS Mental Model |
| :--- | :--- | :--- |
| [`package.json`](../package.json) | Project metadata (`thecloudpundit`), npm scripts (`dev`, `build`, `start`, `lint`, `typecheck`), runtime `dependencies` (`next`, `react`, `react-dom`), and build-time `devDependencies`. | `pom.xml` / `build.gradle`. |
| `package-lock.json` | Exact resolved dependency tree and integrity hashes so local machines, GitHub Actions, and AWS Amplify install identical packages. | Maven/Gradle dependency lockfile. |
| [`next.config.ts`](../next.config.ts) | Next.js framework & bundler configuration. Wires Tailwind CSS v4 directly into Turbopack (`@tailwindcss/turbopack`), removing the need for a separate `postcss.config.mjs`, and sets `agentRules: false` + `experimental.agentUpgrade: false` so `next dev` never mutates our custom `AGENTS.md`. | `application.yml` / Spring Boot framework config. |
| [`tsconfig.json`](../tsconfig.json) | TypeScript compiler settings (`"strict": true`, `"noEmit": true`, `@/*` → `./src/*` path alias, and Next.js plugin). | `javac` compiler flags + IDE classpath config. |
| [`eslint.config.mjs`](../eslint.config.mjs) | ESLint 10 flat configuration combining Next.js Core Web Vitals + TypeScript lint rules, ignoring `.next/`, `out/`, `build/`, and `next-env.d.ts`. | `checkstyle.xml` / lint rule config. |

### Application Source (`src/app/`)
Next.js App Router uses **file-system routing**: folder paths map to URLs, and reserved filenames (`layout.tsx`, `page.tsx`, `route.ts`, `icon.png`) have special meaning.

| File | Purpose | Java / AWS Mental Model |
| :--- | :--- | :--- |
| [`src/app/layout.tsx`](../src/app/layout.tsx) | Root HTML shell (`<html>`, `<body>`) wrapping every route, loading `Geist` and `Geist_Mono` fonts via `next/font/google`, and defining default `<title>` / `<meta>` metadata. | Base Thymeleaf/JSP layout template. |
| [`src/app/globals.css`](../src/app/globals.css) | Global stylesheet importing Tailwind CSS v4 (`@import "tailwindcss";`) and defining CSS custom properties for light/dark background & foreground colors. | Global base CSS stylesheet. |
| [`src/app/page.tsx`](../src/app/page.tsx) | Route component rendered at `/`. Currently the default `create-next-app` starter page; will be replaced in `M2` Slice 2 with *The Cloud Pundit* placeholder. | `@GetMapping("/")` controller + view. |
| `src/app/icon.png` | **The Cloud Pundit** 512×512 PNG favicon (migrated from the existing `thecloudpundit.com` site). Next.js automatically injects the `<link rel="icon">` HTML tag via file convention. | Spring Boot static `favicon` auto-configuration. |

### Static Assets (`public/`)
| Path | Purpose | Java / AWS Mental Model |
| :--- | :--- | :--- |
| `public/*.svg` | Default `create-next-app` starter SVGs (`next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg`). Anything in `public/` is served verbatim at `/<filename>`. All 5 starter SVGs will be deleted in `M2` Slice 2 when we replace the starter `page.tsx`. | `src/main/resources/static/` or S3 static prefix. |

### Gitignored Auto-Generated Directories & Files (Never Committed)
| Path | Purpose | Java / AWS Mental Model |
| :--- | :--- | :--- |
| `node_modules/` | Installed npm packages (recreated via `npm install`). | `~/.m2/repository` (local to the project). |
| `.next/` | Next.js build cache, compiled bundles, generated route types (`.next/types/`), and prerendered static HTML. | `target/` or `build/` output directory. |
| `next-env.d.ts` | Auto-generated TypeScript ambient type declarations maintained by Next.js. | Generated source stub file. |
