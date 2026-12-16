import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const require = createRequire(import.meta.url);
function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
    jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } }).outputText;
  const module = { exports: {} };
  const resolvedRequire = (name) => name === '@/data/site-policies' ? policies : require(name);
  new Function('require', 'module', 'exports', compiled)(resolvedRequire, module, module.exports);
  return module.exports;
}
const policies = load('../src/data/site-policies.ts');
const slugs = ['dat-box-doi-huy', 'thanh-toan', 'bao-ve-du-lieu', 'dieu-khoan-su-dung', 'lien-he-phan-anh'];
const textOf = slug => policies.getSitePolicy(slug)?.sections.flatMap(s => [s.title, ...s.paragraphs]).join('\n') || '';

test('five complete policies are discoverable without duplicating membership', () => {
  assert.deepEqual(policies.sitePolicies.map(p => p.slug), slugs);
  for (const policy of policies.sitePolicies) {
    assert.ok(policy.title && policy.summary);
    assert.ok(policy.sections.length >= 3);
    assert.ok(policy.sections.every(s => s.title && s.paragraphs.length && s.paragraphs.every(p => p.trim())));
    assert.equal(policies.getSitePolicy(policy.slug), policy);
  }
  assert.equal(policies.getSitePolicy('membership'), undefined);
  assert.equal(policies.getSitePolicy('toString'), undefined);
});

test('booking/payment copy reflects no deposit and existing late-arrival rule, without invented fees/deadlines', () => {
  assert.match(textOf('dat-box-doi-huy'), /15 phút/);
  assert.match(textOf('dat-box-doi-huy'), /Tra cứu đặt box/);
  assert.match(textOf('dat-box-doi-huy'), /tình trạng trống/);
  assert.match(textOf('thanh-toan'), /không nhận cọc/);
  assert.match(textOf('thanh-toan'), /thanh toán thừa/);
  const all = JSON.stringify(policies.sitePolicies);
  assert.doesNotMatch(all, /hoàn (?:tiền|cọc) trong \d|phí huỷ \d|tự động xoá sau \d|tự động xóa sau \d/i);
});

test('privacy explains browser storage, customer requests and limits of unsaved photo preview', () => {
  const text = textOf('bao-ve-du-lieu');
  assert.match(text, /cookie/i);
  assert.match(text, /localStorage/);
  assert.match(text, /chỉnh sửa/);
  assert.match(text, /xoá/);
  assert.match(text, /xem trước/);
  assert.match(text, /không đồng nghĩa/);
  assert.match(text, /lưu giữ/);
});

test('footer exposes policy hub, each policy and existing membership page', () => {
  const Footer = load('../src/components/ui/footer.tsx').default;
  const html = renderToStaticMarkup(React.createElement(Footer));
  assert.match(html, /href="\/chinh-sach"/);
  for (const slug of slugs) assert.ok(html.includes(`href="/chinh-sach/${slug}"`), slug);
  assert.match(html, /href="\/membership"/);
});

test('policy hub renders every policy and membership as real links', () => {
  const Hub = load('../src/app/chinh-sach/page.tsx');
  const html = renderToStaticMarkup(React.createElement(Hub.default));
  for (const slug of slugs) assert.ok(html.includes(`href="/chinh-sach/${slug}"`));
  assert.match(html, /href="\/membership"/);
  assert.equal(Hub.metadata.alternates.canonical, '/chinh-sach');
});

test('each policy page renders its actual sections and its own SEO canonical', async () => {
  const Page = load('../src/app/chinh-sach/[slug]/page.tsx');
  for (const policy of policies.sitePolicies) {
    const props = { params: Promise.resolve({ slug: policy.slug }) };
    const html = renderToStaticMarkup(await Page.default(props));
    assert.ok(html.includes(policy.title.replaceAll('&', '&amp;')));
    for (const section of policy.sections) assert.ok(html.includes(section.title.replaceAll('&', '&amp;')));
    assert.match(html, /href="tel:0359660934"/);
    assert.match(html, /href="mailto:jozostudiollc@gmail.com"/);
    assert.match(html, /href="\/booking-search"/);
    const metadata = await Page.generateMetadata(props);
    assert.equal(metadata.alternates.canonical, `/chinh-sach/${policy.slug}`);
    assert.equal(metadata.description, policy.summary);
  }
});

test('unknown policy rejects with Next notFound instead of rendering arbitrary content', async () => {
  const Page = load('../src/app/chinh-sach/[slug]/page.tsx');
  const props = { params: Promise.resolve({ slug: 'toString' }) };
  const isNotFound = error => error.digest === 'NEXT_HTTP_ERROR_FALLBACK;404';
  await assert.rejects(() => Page.default(props), isNotFound);
  await assert.rejects(() => Page.generateMetadata(props), isNotFound);
});
