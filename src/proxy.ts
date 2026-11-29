import { NextResponse, type NextRequest } from "next/server";

import {
  getPreviewFrameSources,
  parsePreviewAllowedHosts,
} from "@/lib/preview/allowlist";
import { buildContentSecurityPolicy } from "@/lib/security/csp";

// Only the admin area needs a session. Every public page (gallery, project
// detail, class profile, PKL info) is open to anonymous visitors.
const PROTECTED_PATHS = ["/admin"] as const;

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function hasSessionCookie(request: NextRequest): boolean {
  return (
    request.cookies.has("kk_session") ||
    request.cookies.has("__Host-kk_session")
  );
}

const previewOrigins = getPreviewFrameSources(
  parsePreviewAllowedHosts(process.env.PREVIEW_ALLOWED_HOSTS),
);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const contentSecurityPolicy = buildContentSecurityPolicy({
    nonce,
    isDevelopment: process.env.NODE_ENV !== "production",
    frameSources: previewOrigins,
  });

  if (isProtectedPath(pathname) && !hasSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);

    const redirectResponse = NextResponse.redirect(loginUrl);
    redirectResponse.headers.set("Content-Security-Policy", contentSecurityPolicy);

    return redirectResponse;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("x-pathname", `${pathname}${search}`);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set("Content-Security-Policy", contentSecurityPolicy);

  return response;
}

export const config = {
  matcher: [
    {
      source:
        "/((?!api|_next/static|_next/image|seed/|icons/|icon\\.svg|sw\\.js|offline\\.html|opengraph-image|favicon\\.ico|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
