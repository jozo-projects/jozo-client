import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { zodResolver } from '@hookform/resolvers/zod';
import { ObjectId, BSON, MongoClient } from 'mongodb';

const root = fileURLToPath(new URL('../', import.meta.url));
const cache = new Map();
function load(path, overrides = {}) {
  if (cache.has(path)) return cache.get(path).exports;
  const loadedModule = { exports: {} };
  cache.set(path, loadedModule);
  const nativeRequire = createRequire(path);
  const localRequire = specifier => {
    if (Object.hasOwn(overrides, specifier)) return overrides[specifier];
    if (specifier.startsWith('@/')) return load(resolve(root, 'src', specifier.slice(2)) + '.ts');
    if (specifier.startsWith('.')) return load(resolve(dirname(path), specifier) + '.ts');
    return nativeRequire(specifier);
  };
  const code = ts.transpileModule(readFileSync(path, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  new Function('require', 'module', 'exports', code)(localRequire, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}
const schema = (name, exported) => load(resolve(root, `src/schemas/${name}.schema.ts`))[exported];
const resolveForm = (s, value) => zodResolver(s)(value, {}, { criteriaMode: 'all', shouldUseNativeValidation: false, fields: {} });
const year = new Date().getFullYear();

const cases = [
  ['login', 'loginSchema', { username: '0912345678', password: '123456' }, { username: '', password: '123' }, 'username'],
  ['forgot-password', 'forgotPasswordSchema', { email: 'guest@example.com' }, { email: 'invalid' }, 'email'],
  ['reset-password', 'resetPasswordSchema', { password: '123456', confirm_password: '123456' }, { password: '123456', confirm_password: 'different' }, 'confirm_password'],
  ['change-password', 'changePasswordSchema', { old_password: '123456', password: '654321', confirm_password: '654321' }, { old_password: '123456', password: '654321', confirm_password: 'different' }, 'confirm_password'],
  ['register', 'registerSchema', { full_name: 'Khách Jozo', email: 'guest@example.com', phone_number: '0912345678', password: '123456', confirm_password: '123456', date_of_birth: new Date(year - 20, 0, 1) }, { full_name: 'Khách Jozo', email: 'guest@example.com', phone_number: 'invalid', password: '123456', confirm_password: '123456', date_of_birth: new Date(year - 20, 0, 1) }, 'phone_number'],
  ['booking', 'bookingSchema', { peopleCount: 4, customerName: 'Khách Jozo', customerPhone: '0912345678', roomType: 'board_game', activityType: 'board-game', startTime: '10:00', endTime: '11:00' }, { peopleCount: 4, customerName: 'Khách Jozo', customerPhone: '0912345678', roomType: 'invalid', activityType: 'board-game', startTime: '10:00', endTime: '11:00' }, 'roomType'],
  ['recruitment', 'recruitmentSchema', { fullName: 'Khách Jozo', birthDate: `01/01/${year - 20}`, gender: 'male', phone: '0912345678', email: '', socialMedia: 'contact', currentStatus: 'student', position: ['staff'], workShifts: ['shift_19_1'], note: null }, { fullName: 'Khách Jozo', birthDate: `01/01/${year - 20}`, gender: 'male', phone: '0912345678', email: '', socialMedia: 'contact', currentStatus: 'other', position: ['staff'], workShifts: ['shift_19_1'] }, 'otherStatus'],
];
for (const [name, exported, valid, invalid, errorField] of cases) {
  test(`${name}: real schema and RHF resolver retain valid output and field errors`, async () => {
    const s = schema(name, exported);
    const good = await resolveForm(s, valid);
    assert.deepEqual(good.errors, {});
    assert.deepEqual(good.values, s.parse(valid));
    const bad = await resolveForm(s, invalid);
    assert.ok(bad.errors[errorField]?.message, `${name}: field error missing`);
    assert.deepEqual(bad.values, {});
    if (name === 'recruitment') assert.equal(good.values.note, '');
  });
}

const registerFixture = cases.find(([name]) => name === 'register')[2];
for (const [email, expected] of [
  [undefined, 'Email không được để trống'],
  ['', 'Email không được để trống'],
  ['   ', 'Email không được để trống'],
  ['abc', 'Email không đúng định dạng (VD: user@email.com)'],
  ['a@', 'Email không đúng định dạng (VD: user@email.com)'],
  ['@example.com', 'Email không đúng định dạng (VD: user@email.com)'],
  ['a@domain', 'Email không đúng định dạng (VD: user@email.com)'],
  ['a b@example.com', 'Email không đúng định dạng (VD: user@email.com)'],
  ['a@example..com', 'Email không đúng định dạng (VD: user@email.com)'],
  ['a@@example.com', 'Email không đúng định dạng (VD: user@email.com)'],
]) {
  test(`register email: rejects ${JSON.stringify(email)} with a Vietnamese field error`, async () => {
    const result = await resolveForm(schema('register', 'registerSchema'), { ...registerFixture, email });
    assert.equal(result.errors.email?.message, expected);
    assert.deepEqual(result.values, {});
  });
}
for (const email of ['guest@example.com', ' guest+jozo@example.com ', 'Guest.Name@sub.example.com']) {
  test(`register email: accepts and trims ${JSON.stringify(email)}`, async () => {
    const result = await resolveForm(schema('register', 'registerSchema'), { ...registerFixture, email });
    assert.deepEqual(result.errors, {});
    assert.equal(result.values.email, email.trim());
  });
}

test('required field messages remain Vietnamese after resolver/schema upgrade', async () => {
  for (const [name, exported, field, expected] of [
    ['login', 'loginSchema', 'username', 'Vui lòng nhập số điện thoại, email hoặc username'],
    ['forgot-password', 'forgotPasswordSchema', 'email', 'Vui lòng nhập email'],
    ['change-password', 'changePasswordSchema', 'old_password', 'Vui lòng nhập mật khẩu hiện tại'],
  ]) {
    const result = await resolveForm(schema(name, exported), {});
    assert.equal(result.errors[field]?.message, expected);
  }
});

test('booking enum errors retain Vietnamese copy', async () => {
  const s = schema('booking', 'bookingSchema');
  const valid = cases.find(([name]) => name === 'booking')[2];
  for (const [field, expected] of [['roomType', 'Vui lòng chọn loại phòng hợp lệ'], ['activityType', 'Vui lòng chọn dịch vụ']]) {
    const result = await resolveForm(s, { ...valid, [field]: 'invalid' });
    assert.equal(result.errors[field]?.message, expected);
  }
});

test('recruitment invalid POST returns structured field details without DB access', async () => {
  let dbCalls = 0;
  const route = load(resolve(root, 'src/app/api/recruitment/route.ts'), {
    '@/lib/mongodb': { default: Promise.resolve({ db() { dbCalls++; throw new Error('Unexpected DB access'); } }) },
  });
  const response = await route.POST(new Request('http://127.0.0.1/api/recruitment', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
  }));
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.error, 'Dữ liệu không hợp lệ');
  assert.ok(Array.isArray(body.details));
  assert.ok(body.details.some(issue => issue.path[0] === 'fullName'));
  assert.equal(dbCalls, 0);
});

test('MongoDB BSON preserves ObjectIds, dates and documents without a live DB', async () => {
  const document = { _id: new ObjectId(), created_at: new Date('2026-01-01T00:00:00Z'), count: 4 };
  const restored = BSON.deserialize(BSON.serialize(document));
  assert.equal(restored._id.toHexString(), document._id.toHexString());
  assert.equal(restored.created_at.toISOString(), document.created_at.toISOString());
  assert.equal(restored.count, 4);
  assert.equal(ObjectId.isValid('invalid-id'), false);
  const client = new MongoClient('mongodb://127.0.0.1:1/compatibility', { serverSelectionTimeoutMS: 50 });
  assert.equal(client.db('compatibility').collection('bookings').collectionName, 'bookings');
  await client.close();
});
