import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ALLOWED_IMAGE_HOST_LIST } from "@/shared/config/constants";

const allowedImgOrigins = ALLOWED_IMAGE_HOST_LIST.map((host) => `https://${host}`).join(" ");
const isDev = process.env.NODE_ENV !== "production";

function buildCspHeader(nonce: string): string {
  const directives = [
    "default-src 'self'",
    isDev
      ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
      : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    // Keep 'unsafe-inline' without a style nonce so MUI inline style="" transforms and SSR CSS vars work
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: ${allowedImgOrigins}`,
    "font-src 'self'",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (!isDev) {
    directives.push("upgrade-insecure-requests");
  }
  return directives.join("; ");
}

export function proxy(request: NextRequest) {
  const nonce = randomBytes(16).toString("base64");
  const cspHeader = buildCspHeader(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("Content-Security-Policy", cspHeader);

  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon\\.ico|assets/|audio/).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
