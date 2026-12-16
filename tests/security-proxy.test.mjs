import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const { NextRequest } = require('next/server');
const { unstable_doesMiddlewareMatch: unstable_doesProxyMatch } = require('next/experimental/testing/server');
// Execute the actual proxy with Next's actual Request/Response implementations.
const compiled = ts.transpileModule(readFileSync(new URL('../src/proxy.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const module = { exports: {} };
new Function('require', 'module', 'exports', compiled)(require, module, module.exports);
const { proxy, config } = module.exports;
const request = () => new NextRequest('https://jozo.com.vn/gioi-thieu', {
  headers: { 'x-nonce': 'attacker', 'content-security-policy': "script-src 'unsafe-inline'", cookie: 'fixture=preserved' },
});
const directives = value => Object.fromEntries(value.split(';').map(part => part.trim().split(/\s+/)).filter(([key]) => key).map(([key, ...values]) => [key, values]));
function run(env) {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = env;
  try { return proxy(request()); }
  finally { if (previous === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previous; }
}

test('production CSP uses a fresh unguessable nonce, overriding untrusted request headers', () => {
  const response = run('production');
  const csp = response.headers.get('Content-Security-Policy');
  assert.ok(csp, 'enforced CSP must be present');
  const policy = directives(csp);
  const nonce = response.headers.get('x-middleware-request-x-nonce');
  assert.match(nonce, /^[A-Za-z0-9+/]{22,}={0,2}$/);
  assert.ok(Buffer.from(nonce, 'base64').length >= 16);
  assert.ok(policy['script-src'].includes(`'nonce-${nonce}'`));
  assert.ok(policy['script-src'].includes("'strict-dynamic'"));
  assert.ok(!policy['script-src'].includes("'unsafe-inline'"));
  assert.ok(!policy['script-src'].includes("'unsafe-eval'"));
  assert.deepEqual(policy['script-src-attr'], ["'none'"]);
  assert.deepEqual(policy['object-src'], ["'none'"]);
  assert.deepEqual(policy['base-uri'], ["'self'"]);
  assert.deepEqual(policy['frame-ancestors'], ["'none'"]);
  assert.deepEqual(policy['form-action'], ["'self'"]);
  assert.deepEqual(policy['frame-src'], ["'self'"]);
  assert.ok('upgrade-insecure-requests' in policy);
  assert.equal(response.headers.get('x-middleware-request-content-security-policy'), csp);
  assert.equal(response.headers.get('x-middleware-request-cookie'), 'fixture=preserved');
  assert.match(response.headers.get('Cache-Control'), /no-store/);
  assert.notEqual(run('production').headers.get('x-middleware-request-x-nonce'), nonce);
});

test('dynamic HTTPS images, HLS and blob workers remain allowed without arbitrary script hosts', () => {
  const csp = run('production').headers.get('Content-Security-Policy');
  assert.ok(csp, 'enforced CSP must be present');
  const policy = directives(csp);
  for (const source of ['https:', 'data:', 'blob:']) assert.ok(policy['img-src'].includes(source));
  for (const source of ['https:', 'blob:']) assert.ok(policy['media-src'].includes(source));
  assert.ok(policy['connect-src'].includes('https:'));
  assert.deepEqual(policy['worker-src'], ["'self'", 'blob:']);
  assert.ok(!policy['script-src'].includes('https:'));
  assert.ok(!policy['connect-src'].includes('http:'));
});

test('development permits Next HMR and local APIs but never forces local HTTPS', () => {
  const csp = run('development').headers.get('Content-Security-Policy');
  assert.ok(csp, 'development CSP must be present');
  const policy = directives(csp);
  assert.ok(policy['script-src'].includes("'unsafe-eval'"));
  assert.ok(policy['connect-src'].includes('http:'));
  assert.ok(policy['connect-src'].includes('ws:'));
  assert.ok(!('upgrade-insecure-requests' in policy));
});

test('proxy covers documents, RSC navigation, prefetch and 404s, not API/assets', () => {
  for (const url of ['/', '/gioi-thieu', '/login', '/profile', '/booking-search', '/missing', '/robotsXtxt', '/favicon.ico-extra', '/music-box?_rsc=test']) {
    assert.equal(unstable_doesProxyMatch({ config, url }), true, url);
  }
  assert.equal(unstable_doesProxyMatch({ config, url: '/', headers: { 'next-router-prefetch': '1' } }), true);
  for (const url of ['/api/auth/me', '/_next/static/chunk.js', '/_next/image?url=test', '/favicon.ico', '/images/logo.png', '/robots.txt', '/sitemap.xml']) {
    assert.equal(unstable_doesProxyMatch({ config, url }), false, url);
  }
});
