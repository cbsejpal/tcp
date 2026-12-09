import { makeRouteHandler } from "@keystatic/next/route-handler";
import config, { isValidGithubRepo } from "../../../../../keystatic.config";

export const dynamic = "force-dynamic";

let cachedHandler: ReturnType<typeof makeRouteHandler> | null = null;

function isProductionStorageReady(): boolean {
  if (config.storage.kind === "local") {
    // Local storage writes to disk, which is read-only in production SSR/Lambda.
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

function getHandler(): ReturnType<typeof makeRouteHandler> | null {
  if (!isProductionStorageReady()) {
    return null;
  }

  cachedHandler ??= makeRouteHandler({ config });
  return cachedHandler;
}

function unconfiguredResponse(): Response {
  return new Response("Keystatic CMS is not configured in this environment.", {
    status: 503,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export async function GET(request: Request): Promise<Response> {
  const handler = getHandler();
  return handler ? handler.GET(request) : unconfiguredResponse();
}

export async function POST(request: Request): Promise<Response> {
  const handler = getHandler();
  return handler ? handler.POST(request) : unconfiguredResponse();
}
