import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const isDevelopment = process.env.NODE_ENV !== "production";
  const nonce = randomBytes(16).toString("base64");
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDevelopment ? " 'unsafe-eval'" : ""}`,
    "script-src-attr 'none'",
    // React, Radix, Framer Motion and ticket rendering use inline styles.
    "style-src 'self' 'unsafe-inline'",
    // Avatars/catalog images and HLS URLs come from the backend. Keep HTTPS
    // here until all dynamic media origins have a stable explicit allowlist.
    "img-src 'self' https: data: blob:",
    "font-src 'self' data:",
    `connect-src 'self' https:${isDevelopment ? " http: ws: wss:" : ""}`,
    "media-src 'self' https: blob:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    // html2canvas renders booking tickets through a same-origin iframe.
    "frame-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDevelopment ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  // Overwrite caller-supplied values. Next reads the request CSP to attach
  // this nonce to its framework/bootstrap scripts during dynamic rendering.
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  // Never reuse a document with a different request's nonce via shared caches.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // Include prefetch/RSC navigation so its request headers cannot bypass CSP.
  matcher: ["/((?!api(?:/|$)|_next/(?:static|image)(?:/|$)|(?:favicon[.]ico|robots[.]txt|sitemap[.]xml)$|(?:images|fonts)/).*)"],
};
