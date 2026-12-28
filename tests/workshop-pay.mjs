import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { workshops, roles } from './workshop-db.mjs';

const src = readFileSync('supabase/functions/workshop-pay/index.ts', 'utf8').replace(/^import .*$/m, '');
const init = new Function('Deno', 'createClient', 'fetch', stripTypeScriptTypes(src));
const { teacher, student } = roles;
const { db, call, create, event } = await workshops();
let serve,
  user = student,
  response,
  request,
  verifications = 0,
  invalidDestination = false;
const keys = ['ZIBAL_ENABLED', 'ZIBAL_IP_READY', 'WORKSHOP_ZIBAL_ENABLED', 'WORKSHOP_DIGIPAY_ENABLED'];
const settings = {
  SUPABASE_URL: 'https://test.invalid',
  ZIBAL_MERCHANT: 'test',
  DIGIPAY_USERNAME: 'demo',
  DIGIPAY_PASSWORD: 'demo',
  DIGIPAY_CLIENT_ID: 'demo',
  DIGIPAY_CLIENT_SECRET: 'demo',
};
const runtime = { serve: (f) => (serve = f), env: { get: (k) => settings[k] } };
const client = {
  auth: { getUser: async () => ({ data: { user: { id: user } } }) },
  async rpc(fn, args) {
    try {
      const names = {
        workshop_lookup: ['provider', 'ref'],
        workshop_checkout: ['oid', 'buyer', 'provider'],
        workshop_ticket: ['oid', 'provider', 'ref', 'destination'],
        workshop_finish: ['oid', 'provider', 'tracking', 'paid'],
      }[fn];
      return { data: await call('service', fn, ...names.map((k) => args[k])) };
    } catch (error) {
      return { error };
    }
  },
};
const mock = async (url, options) => {
  if (url.endsWith('/oauth/token')) return Response.json({ access_token: 'test' });
  if (url.includes('tickets/business') || url.endsWith('/request')) {
    request = JSON.parse(options.body);
    return Response.json(
      url.endsWith('/request')
        ? { result: 100, trackId: 56789 }
        : {
            result: { status: 0 },
            redirectUrl: invalidDestination ? 'https://example.net' : 'https://app.mydigipay.com/test',
          },
    );
  }
  verifications++;
  return Response.json(response);
};
const root = 'https://test.invalid/functions/v1/workshop-pay';
const post = (body, authenticated = true) =>
  serve(
    new Request(root, {
      method: 'POST',
      headers: authenticated ? { Authorization: 'Bearer demo' } : {},
      body: JSON.stringify(body),
    }),
  );
init(runtime, () => client, mock);
assert.deepEqual(await (await post({ check: true })).json(), { digipay: false, zibal: false });
settings.SUPABASE_URL = 'https://acacyggmexbcbuggzwba.supabase.co';
settings.ZIBAL_ENABLED = settings.ZIBAL_IP_READY = 'true';
init(runtime, () => client, mock);
assert.deepEqual(await (await post({ check: true })).json(), { zibal: true, digipay: true });
settings.WORKSHOP_ZIBAL_ENABLED = settings.WORKSHOP_DIGIPAY_ENABLED = 'false';
init(runtime, () => client, mock);
assert.deepEqual(await (await post({ check: true })).json(), { zibal: false, digipay: false });
settings.SUPABASE_URL = 'https://test.invalid';
for (const k of keys) settings[k] = 'true';
init(runtime, () => client, mock);
assert.deepEqual(await (await post({ check: true })).json(), { digipay: true, zibal: true });
for (const provider of ['zibal', 'digipay']) {
  const wid = await create(teacher, { method: 'paid' }, 200000);
  const oid = (await event(teacher, wid)).order.id;
  const body = { oid, provider, amount: 1, phone: '09000000000' };
  assert.equal((await post(body, false)).status, 401);
  user = student;
  assert.equal((await post(body)).status, 409);
  user = teacher;
  const z = provider === 'zibal';
  if (!z) {
    assert.equal((await post({ ...body, phone: 'no' })).status, 400);
    invalidDestination = true;
    assert.equal((await post(body)).status, 502);
    invalidDestination = false;
  }
  const redirect = (await (await post(body)).json()).redirectUrl;
  assert.equal(redirect, z ? 'https://gateway.zibal.ir/start/56789' : 'https://app.mydigipay.com/test');
  assert.equal(request.amount, 2000000);
  assert.equal(request.callbackUrl, root + '/' + provider);
  assert.equal(request[z ? 'orderId' : 'providerId'], oid);
  assert.equal((await (await post(body)).json()).redirectUrl, redirect);
  const returned = async () => {
    const req = z
      ? new Request(root + '/zibal?trackId=56789&success=1')
      : new Request(root + '/digipay', {
          method: 'POST',
          body: new URLSearchParams({ providerId: oid, trackingCode: 'ABC', type: '11' }),
        });
    return (await serve(req)).headers.get('location');
  };
  response = z
    ? { status: 1, result: 100, amount: 1, orderId: oid }
    : { result: { status: 0 }, amount: 1, providerId: oid, trackingCode: 'ABC' };
  assert.match(await returned(), /unknown/);
  response.amount = 2000000;
  const key = z ? 'orderId' : 'providerId';
  response[key] = crypto.randomUUID();
  assert.match(await returned(), /unknown/);
  assert.equal(await event(null, wid), undefined);
  response[key] = oid;
  if (!z) {
    response.trackingCode = 'other';
    assert.match(await returned(), /unknown/);
    response.trackingCode = 'ABC';
  }
  assert.match(await returned(), /confirmed/);
  assert.equal((await event(null, wid)).published, true);
  const before = verifications;
  assert.match(await returned(), /confirmed/);
  assert.equal(verifications, before);
  assert.equal((await post(body)).status, 409);
}
await db.close();
console.log('Workshop gateway simulations passed');
