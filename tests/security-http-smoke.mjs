// Manual, read-only HTTP smoke check against a locally running Next server.
// Usage: node tests/security-http-smoke.mjs http://127.0.0.1:3303
import assert from 'node:assert/strict';
const base = new URL(process.argv[2] || 'http://127.0.0.1:3303');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname), 'Only loopback servers are allowed');
const nonces = new Set();
for (const path of ['/', '/login', '/booking-search', '/gioi-thieu', '/__security_missing_page__']) {
  const response = await fetch(new URL(path, base), {
    signal: AbortSignal.timeout(90000),
    headers: { 'x-nonce': 'attacker', 'content-security-policy': "script-src 'unsafe-inline'" },
  });
  assert.equal(response.status, path.startsWith('/__') ? 404 : 200, path);
  const csp = response.headers.get('content-security-policy');
  const nonce = csp?.match(/'nonce-([^']+)'/)?.[1];
  assert.ok(nonce && nonce !== 'attacker', `${path}: fresh nonce required`);
  assert.ok(!nonces.has(nonce), `${path}: nonce must not be reused`);
  nonces.add(nonce);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  const html = await response.text();
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 0, `${path}: expected Next framework scripts`);
  for (const [, attributes] of scripts) assert.ok(attributes.includes(`nonce="${nonce}"`), `${path}: missing nonce on ${attributes}`);
  if (path === '/gioi-thieu') {
    const jsonLd = scripts.find(([, attributes]) => attributes.includes('application/ld+json'));
    assert.ok(jsonLd, 'JSON-LD must still be rendered');
    JSON.parse(jsonLd[2]);
  }
  console.log(`PASS ${path}: HTTP ${response.status}, ${scripts.length} scripts with matching nonce, nosniff + DENY`);
}
const rsc = await fetch(new URL('/gioi-thieu?_rsc=security-smoke', base), {
  signal: AbortSignal.timeout(90000), headers: { RSC: '1', 'next-router-prefetch': '1' },
});
assert.equal(rsc.status, 200);
assert.match(rsc.headers.get('content-type'), /text\/x-component/);
assert.ok(rsc.headers.get('content-security-policy')?.includes("'strict-dynamic'"));
console.log('PASS RSC/prefetch: Flight response retains CSP');
