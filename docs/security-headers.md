# jozo-client security headers

## Scope and decisions

- `next.config.ts`: nosniff, anti-framing, referrer and permissions policies on all routes. HSTS only in production and only for `jozo.com.vn` / `www.jozo.com.vn` (HTTPS verified before implementation).
- `src/proxy.ts`: enforced document CSP with a new cryptographically random 128-bit nonce for every request. The request CSP and `x-nonce` are overwritten, not trusted from callers. Next uses the request CSP when rendering its own scripts.
- `src/app/layout.tsx`: force dynamic rendering to avoid pairing prerendered HTML with a fresh CSP nonce. Documents are private/non-cacheable; do not enable shared HTML/CDN caching without redesigning nonce handling. This can reduce static caching and increase server rendering cost. Static assets keep their normal caching.
- `src/app/gioi-thieu/page.tsx`: pass the request nonce to JSON-LD and escape `<` in JSON serialization.
- Production scripts have neither `unsafe-inline` nor `unsafe-eval`. Development alone allows eval and local HTTP/WebSocket connections for Next HMR/local APIs; development never forces HTTPS.
- Inline styles remain enabled for React/Radix/Framer Motion/ticket rendering. Dynamic image, HLS media and fetch origins currently allow HTTPS because the backend supplies variable URLs. This is intentionally not an exact media-origin allowlist and does not prevent all HTTPS exfiltration; tighten after inventorying real media/API origins.
- `frame-src 'self'` preserves html2canvas's same-origin ticket-rendering iframe; third-party frames are not currently used by this client. `frame-ancestors 'none'` and X-Frame-Options DENY prevent other sites from framing Jozo.
- Blob images/media/workers remain available for previews, ticket download and hls.js. Camera/microphone/geolocation are denied; this does not disable the normal image file picker, but a future live camera or location feature will need an explicit policy change.
- Existing external social/contact links are ordinary top-level navigation and are not blocked by `frame-src`.

## Focused checks

```sh
node --test tests/security-headers.test.mjs tests/security-proxy.test.mjs
```

Optional read-only runtime smoke, with a local server running in another terminal:

```sh
npm run dev -- --hostname 127.0.0.1 --port 3303
node tests/security-http-smoke.mjs http://127.0.0.1:3303
```

These check header construction and real Next Request/Response behavior, matcher coverage, nonce freshness and spoof protection, dev/production differences, and HTML nonce propagation across five actual pages plus RSC/prefetch. They do not prove browser hydration, CSP browser enforcement, authenticated booking, ticket generation, or real HLS playback.

The local runtime also logged an existing MongoDB `IndexKeySpecsConflict` (code 86): `ensureIndexes` requests a sparse `email_1` index while the database already has a partial index with that name. HTTP/header checks passed despite that warning. This security change does not modify MongoDB/index initialization or resolve that unrelated issue. The smoke sends only GET requests, but normal application startup still executes its existing index-initialization code.

## Deployment checklist (not executed)

1. Use the existing authorized build/release process. No new secrets or environment variables are required. No dependency or VPS config change was made. Do not deploy merely to run the tests.
2. Verify production browser login, booking, search, avatar/catalog images, event-photo preview, HLS preview and ticket download on desktop/mobile. Inspect browser console for CSP violations. Confirm regular navigation and RSC/prefetch hydrate properly.
3. Ensure the existing reverse proxy forwards the original public Host. HSTS's host condition will not match an internal container host. Do not add a second conflicting CSP at nginx/Cloudflare: multiple policies intersect and can break the app.
4. Check actual public GET responses after release, on both HTTPS hosts and on a 404: enforced CSP with a changing nonce, bootstrap/inline scripts with the same nonce, common security headers and HSTS `max-age=86400`. HTTP should continue redirecting to HTTPS. Check that no CDN reuses nonce-bearing HTML; force-dynamic documents should be private/no-store.
5. Start HSTS at one day, without `includeSubDomains` or `preload`. After a monitored successful rollout, extend its duration in a separate reviewed change if desired. A one-day policy may not earn maximum scanner credit; do not trade safe rollout for a higher score. Do not preload or cover other subdomains without auditing all their HTTPS requirements.
6. Rerun the original security scanner only after the deployed public headers have been verified. No specific score or complete XSS protection is promised.

## Rollback

Redeploy the previous known-good application image using the existing release process (retain its tag before releasing). Do not reset unrelated local work. If the issue is the CSP, roll back its proxy and associated nonce/dynamic changes together; keep a coherent policy/HTML pair. Previously stored HSTS lasts up to one day even after reverting; retain HTTPS throughout. If it must be explicitly cleared, a subsequent authorized production version must serve `Strict-Transport-Security: max-age=0` over valid HTTPS on each affected host. Removing the header alone does not clear browser HSTS state.
