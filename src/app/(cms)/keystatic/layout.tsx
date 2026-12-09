import type { Metadata } from "next";
import config, { isValidGithubRepo } from "../../../../keystatic.config";
import KeystaticApp from "./keystatic";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Keystatic CMS",
  robots: {
    index: false,
    follow: false,
  },
};

function isCmsConfigured(): boolean {
  if (config.storage.kind === "local") {
    return process.env.NODE_ENV !== "production";
  }

  if (config.storage.kind === "github") {
    return (
      isValidGithubRepo(
        process.env.NEXT_PUBLIC_KEYSTATIC_REPO_OWNER,
        process.env.NEXT_PUBLIC_KEYSTATIC_REPO_NAME,
      ) &&
      Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID?.trim()) &&
      Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_SECRET?.trim()) &&
      Boolean(process.env.KEYSTATIC_SECRET?.trim())
    );
  }

  return true;
}

export default function KeystaticLayout() {
  if (!isCmsConfigured()) {
    return (
      <main className="mx-auto max-w-xl px-6 py-16 text-sm text-muted">
        Keystatic CMS is not configured in this environment.
      </main>
    );
  }

  return <KeystaticApp />;
}
