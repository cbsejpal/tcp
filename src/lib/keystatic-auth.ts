import { createHash, timingSafeEqual } from "node:crypto";

export type KeystaticAuthDecision =
  | { readonly status: "allow" }
  | { readonly status: "unauthorized" }
  | { readonly status: "unconfigured" };

export interface KeystaticAuthInput {
  readonly authorizationHeader: string | null;
  readonly expectedUser: string | undefined;
  readonly expectedPass: string | undefined;
  readonly isDevelopment: boolean;
}

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function parseBasicCredentials(
  header: string | null,
): { user: string; pass: string } | null {
  if (!header) {
    return null;
  }

  const spaceIndex = header.indexOf(" ");
  if (spaceIndex === -1) {
    return null;
  }

  const scheme = header.slice(0, spaceIndex);
  if (scheme.toLowerCase() !== "basic") {
    return null;
  }

  const encoded = header.slice(spaceIndex + 1).trim();
  if (!encoded) {
    return null;
  }

  let decoded: string;
  try {
    decoded = Buffer.from(encoded, "base64").toString("utf8");
  } catch {
    return null;
  }

  const colonIndex = decoded.indexOf(":");
  if (colonIndex === -1) {
    return null;
  }

  return {
    user: decoded.slice(0, colonIndex),
    pass: decoded.slice(colonIndex + 1),
  };
}

export function evaluateKeystaticAuth(
  input: KeystaticAuthInput,
): KeystaticAuthDecision {
  const user = input.expectedUser?.trim() ?? "";
  const pass = input.expectedPass ?? "";

  if (!user || !pass) {
    // Allow frictionless local writing in `next dev` when no local credentials
    // are configured; always fail closed (503) in production.
    if (input.isDevelopment && !user && !pass) {
      return { status: "allow" };
    }
    return { status: "unconfigured" };
  }

  const supplied = parseBasicCredentials(input.authorizationHeader);
  if (!supplied) {
    return { status: "unauthorized" };
  }

  const userMatches = safeEqual(supplied.user, user);
  const passMatches = safeEqual(supplied.pass, pass);

  return userMatches && passMatches
    ? { status: "allow" }
    : { status: "unauthorized" };
}
