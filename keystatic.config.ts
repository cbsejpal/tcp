import { collection, config, fields } from "@keystatic/core";
import { wrapper } from "@keystatic/core/content-components";
import { brand, topics } from "./src/site.config.ts";

const PLACEHOLDER_OWNER = "placeholder-owner";
const PLACEHOLDER_REPO = "placeholder-repo";
const GITHUB_SEGMENT_PATTERN = /^[A-Za-z0-9_.-]+$/;

export function isValidGithubRepo(
  owner: string | undefined,
  name: string | undefined,
): boolean {
  const o = owner?.trim() ?? "";
  const n = name?.trim() ?? "";
  return (
    Boolean(o) &&
    Boolean(n) &&
    o !== PLACEHOLDER_OWNER &&
    n !== PLACEHOLDER_REPO &&
    GITHUB_SEGMENT_PATTERN.test(o) &&
    GITHUB_SEGMENT_PATTERN.test(n)
  );
}

// Local dev writes .mdx straight to disk unless explicitly switched to github
// mode; production (including `next build` / CI) always uses github storage.
const isLocalStorage =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE_MODE !== "github";

const configuredOwner = process.env.NEXT_PUBLIC_KEYSTATIC_REPO_OWNER?.trim();
const configuredName = process.env.NEXT_PUBLIC_KEYSTATIC_REPO_NAME?.trim();

// Read repo coordinates from env vars so no personal handles are hardcoded.
// Placeholder values keep local/CI `next build` secret-free; the production
// `/api/keystatic` handler rejects placeholders and fails closed (503).
const githubRepo = isValidGithubRepo(configuredOwner, configuredName)
  ? { owner: configuredOwner!, name: configuredName! }
  : { owner: PLACEHOLDER_OWNER, name: PLACEHOLDER_REPO };

const topicOptions = topics.map((topic) => ({
  label: topic.label,
  value: topic.slug,
}));

const topicLabelBySlug: Record<string, string> = Object.fromEntries(
  topics.map((topic) => [topic.slug, topic.label]),
);

export default config({
  storage: isLocalStorage
    ? { kind: "local" }
    : {
        kind: "github",
        repo: githubRepo,
      },
  ui: {
    brand: {
      name: `${brand.name} CMS`,
    },
  },
  collections: {
    posts: collection({
      label: "Blog Posts",
      slugField: "title",
      path: "content/blog/*",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["pubDate", "pinned", "draft", "series"],
      schema: {
        title: fields.slug({
          name: {
            label: "Title",
            description: "10–120 characters for SEO and /blog cards.",
            validation: {
              isRequired: true,
              length: { min: 10, max: 120 },
            },
          },
          slug: {
            label: "URL Slug",
            description:
              "Lowercase kebab-case filename (e.g. applied-ai-on-aws-for-backend-engineers).",
            validation: {
              length: { min: 1 },
              pattern: {
                regex: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                message: "Use lowercase letters, digits, and hyphens only.",
              },
            },
          },
        }),
        description: fields.text({
          label: "Description",
          description: "40–200 characters for post cards, SEO, and RSS.",
          multiline: true,
          validation: {
            isRequired: true,
            length: { min: 40, max: 200 },
          },
        }),
        pubDate: fields.date({
          label: "Published Date",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        updatedDate: fields.date({
          label: "Updated Date (optional)",
          description: "Must not be before Published Date.",
        }),
        draft: fields.checkbox({
          label: "Draft (visible locally only; hidden in production)",
          defaultValue: false,
        }),
        pinned: fields.checkbox({
          label: "Pinned (Start Here guide at top of / and /blog)",
          defaultValue: false,
        }),
        featured: fields.checkbox({
          label: "Featured",
          defaultValue: false,
        }),
        tags: fields.array(
          fields.select({
            label: "Topic",
            options: topicOptions,
            defaultValue: topics[0].slug,
          }),
          {
            label: "Tags (1–6)",
            description: "Canonical topics synced with src/site.config.ts.",
            itemLabel: (props) => topicLabelBySlug[props.value] ?? props.value,
            validation: {
              length: { min: 1, max: 6 },
            },
          },
        ),
        series: fields.text({
          label: "Series (optional)",
          description: "Groups multi-part posts under a shared series title.",
        }),
        seriesOrder: fields.integer({
          label: "Series Order (optional)",
          description: "Positive integer; requires Series to be set.",
          validation: { min: 1 },
        }),
        coverImage: fields.image({
          label: "Cover Image (optional)",
          directory: "public/images/blog",
          publicPath: "/images/blog/",
        }),
        coverAlt: fields.text({
          label: "Cover Image Alt Text",
          description: "Required whenever Cover Image is set.",
        }),
        canonicalUrl: fields.url({
          label: "Canonical URL (optional)",
          description: "Set only when syndicating from another original URL.",
        }),
        content: fields.mdx({
          label: "Content",
          extension: "mdx",
          options: {
            heading: [2, 3, 4],
            image: {
              directory: "public/images/blog",
              publicPath: "/images/blog/",
            },
          },
          components: {
            Callout: wrapper({
              label: "Callout",
              description: "Highlight a note, tip, warning, or trade-off.",
              schema: {
                type: fields.select({
                  label: "Type",
                  options: [
                    { label: "Note", value: "note" },
                    { label: "Tip", value: "tip" },
                    { label: "Warning", value: "warning" },
                    { label: "Trade-off", value: "tradeoff" },
                  ],
                  defaultValue: "note",
                }),
                title: fields.text({
                  label: "Title (optional)",
                }),
              },
            }),
          },
        }),
      },
    }),
  },
});
