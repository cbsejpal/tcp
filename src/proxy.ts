import { NextResponse, type NextRequest } from "next/server";
import { evaluateKeystaticAuth } from "@/lib/keystatic-auth";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
} as const;

export function proxy(request: NextRequest): NextResponse {
  const decision = evaluateKeystaticAuth({
    authorizationHeader: request.headers.get("authorization"),
    expectedUser: process.env.CMS_BASIC_AUTH_USER,
    expectedPass: process.env.CMS_BASIC_AUTH_PASS,
    isDevelopment: process.env.NODE_ENV === "development",
  });

  if (decision.status === "unconfigured") {
    return new NextResponse(
      "Keystatic admin authentication is not configured.",
      {
        status: 503,
        headers: SECURITY_HEADERS,
      },
    );
  }

  if (decision.status === "unauthorized") {
    return new NextResponse("Authentication required.", {
      status: 401,
      headers: {
        ...SECURITY_HEADERS,
        "WWW-Authenticate": 'Basic realm="Keystatic Admin", charset="UTF-8"',
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", SECURITY_HEADERS["Cache-Control"]);
  response.headers.set("X-Robots-Tag", SECURITY_HEADERS["X-Robots-Tag"]);
  return response;
}

export const config = {
  matcher: [
    "/keystatic",
    "/keystatic/:path*",
    "/api/keystatic",
    "/api/keystatic/:path*",
  ],
};
