import test from 'node:test';
import assert from 'node:assert/strict';
import nextConfig from '../next.config.ts';

const originalEnv = process.env.NODE_ENV;
const rules = async (env) => {
  process.env.NODE_ENV = env;
  try {
    assert.equal(typeof nextConfig.headers, 'function', 'security headers must be configured');
    return await nextConfig.headers();
  } finally {
    if (originalEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalEnv;
  }
};

test('all routes receive clickjacking, MIME, referrer and permissions protection', async () => {
  const headers = (await rules('production')).find(rule => rule.source === '/:path*' && !rule.has).headers;
  const values = Object.fromEntries(headers.map(({ key, value }) => [key, value]));
  assert.equal(values['X-Content-Type-Options'], 'nosniff');
  assert.equal(values['X-Frame-Options'], 'DENY');
  assert.equal(values['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(values['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()');
  assert.equal(nextConfig.poweredByHeader, false);
});

test('HSTS is production-only and restricted to verified public hosts without subdomains/preload', async () => {
  const production = await rules('production');
  const hsts = production.find(rule => rule.headers.some(header => header.key === 'Strict-Transport-Security'));
  assert.ok(hsts, 'HSTS is missing');
  const host = hsts.has.find(condition => condition.type === 'host');
  const pattern = new RegExp(`^(?:${host.value})$`);
  assert.ok(pattern.test('jozo.com.vn'));
  assert.ok(pattern.test('www.jozo.com.vn'));
  for (const value of ['localhost', '127.0.0.1', 'admin.jozo.com.vn', 'jozo.com.vn.evil.test']) assert.equal(pattern.test(value), false);
  assert.equal(hsts.headers.find(header => header.key === 'Strict-Transport-Security').value, 'max-age=86400');
  assert.equal((await rules('development')).some(rule => rule.headers.some(header => header.key === 'Strict-Transport-Security')), false);
});
