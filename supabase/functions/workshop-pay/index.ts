import { createClient } from 'npm:@supabase/supabase-js@2';
const env = (key: string) => Deno.env.get(key)?.trim() || '';
const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));
const site = env('WORKSHOP_SITE_ORIGIN') || 'https://panahpsych.ir';
const callback = env('SUPABASE_URL') + '/functions/v1/workshop-pay/';
const merchant = env('ZIBAL_MERCHANT');
// Only the approved production deployment inherits the merchant configuration.
// Explicit overrides (including a disabled gateway) always take precedence.
const production =
  site === 'https://panahpsych.ir' && env('SUPABASE_URL') === 'https://acacyggmexbcbuggzwba.supabase.co';
function enabled(key: string) {
  const flag = Deno.env.get(key);
  return flag === undefined ? production : flag.trim() === 'true';
}
const digi = (key: string) =>
  env(key)
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .trim()
    .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16));
const digiKeys = ['DIGIPAY_CLIENT_ID', 'DIGIPAY_CLIENT_SECRET', 'DIGIPAY_USERNAME', 'DIGIPAY_PASSWORD'];
const ready = {
  zibal:
    !!merchant &&
    merchant !== 'zibal' &&
    env('ZIBAL_ENABLED') === 'true' &&
    env('ZIBAL_IP_READY') === 'true' &&
    enabled('WORKSHOP_ZIBAL_ENABLED'),
  digipay: digiKeys.every((k) => !!digi(k)) && enabled('WORKSHOP_DIGIPAY_ENABLED'),
};
const headers = {
  'Access-Control-Allow-Origin': site,
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Cache-Control': 'no-store',
};
const json = (data: unknown, status = 200) => Response.json(data, { headers, status });
type Provider = 'zibal' | 'digipay';
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

async function post(url: string, body: BodyInit, headers: Record<string, string>) {
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body,
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw Error('gateway');
  return res.json();
}
async function zibal(path: string, data: object) {
  const relay = env('ZIBAL_RELAY_URL').replace(/\/+$/, '');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (relay) {
    if (!relay.startsWith('https://') || !env('ZIBAL_RELAY_SECRET')) throw Error('relay');
    headers['x-relay-secret'] = env('ZIBAL_RELAY_SECRET');
  }
  return post(
    (relay ? relay + '/zibal/' : 'https://gateway.zibal.ir/v1/') + path,
    JSON.stringify({ merchant, ...data }),
    headers,
  );
}
async function digipay(path: string, body: object) {
  const api = 'https://api.mydigipay.com/digipay/api/';
  const form = new FormData();
  form.set('username', digi('DIGIPAY_USERNAME'));
  form.set('password', digi('DIGIPAY_PASSWORD'));
  form.set('grant_type', 'password');
  const token = await post(api + 'oauth/token', form, {
    Authorization: 'Basic ' + btoa(digi('DIGIPAY_CLIENT_ID') + ':' + digi('DIGIPAY_CLIENT_SECRET')),
  });
  if (!token.access_token) throw Error('auth');
  return post(api + path, JSON.stringify(body), {
    Authorization: 'Bearer ' + token.access_token,
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'Digipay-Version': '2022-02-02',
    Agent: 'WEB',
  });
}
async function requestTicket(provider: Provider, attemptId: string, amount: number, phone: string) {
  const callbackUrl =
    production && provider === 'zibal' ? site + '/workshop-zibal-return' : callback + provider;
  if (provider === 'zibal') {
    const r = await zibal('request', { orderId: attemptId, amount, callbackUrl });
    if (r.result !== 100 || !Number.isSafeInteger(Number(r.trackId)) || !/^[1-9]\d*$/.test(String(r.trackId)))
      throw Error('ticket');
    return { ref: String(r.trackId), destination: 'https://gateway.zibal.ir/start/' + r.trackId };
  }
  const r = await digipay('tickets/business?type=11', {
    providerId: attemptId,
    amount,
    cellNumber: phone,
    basketDetailsDto: {
      basketId: attemptId.replaceAll('-', '').slice(0, 30),
      items: [{ productCode: 'workshop', brand: 'Panah', productType: 3, count: 1 }],
    },
    callbackUrl,
  });
  const dest = new URL(r.redirectUrl);
  if (
    r.result?.status !== 0 ||
    dest.protocol !== 'https:' ||
    !/^([\w-]+\.)*mydigipay\.com$/.test(dest.hostname) ||
    dest.username ||
    dest.password
  )
    throw Error('ticket');
  // DigiPay returns providerId on callbacks, including responses without a ticket field.
  return { ref: String(r.ticket || attemptId), destination: dest.href };
}
async function returned(req: Request, provider: Provider) {
  let wid = 'mine';
  const back = (state: string) => Response.redirect(site + '/workshops/' + wid + '?payment=' + state, 303);
  try {
    const params = new URL(req.url).searchParams;
    if (req.method === 'POST') {
      const fields = req.headers.get('content-type')?.includes('application/json')
        ? await req.json()
        : Object.fromEntries(await req.formData());
      for (const key of ['trackingCode', 'providerId', 'type', 'amount', 'result'])
        if (fields[key] != null) params.set(key, String(fields[key]));
    }
    const z = provider === 'zibal';
    const ref = params.get(z ? 'trackId' : 'providerId') || '';
    if (z ? !/^\d{1,16}$/.test(ref) : !uuid.test(ref)) return back('unknown');
    const { data: o } = await db.rpc('workshop_lookup', { provider, ref });
    if (!o) return back('unknown');
    wid = o.wid;
    if (o.outcome) return back(o.outcome);
    const expectedId = o.attempt_id || o.id;
    let tracking = ref;
    if (z) {
      if (params.get('success') !== '1') {
        await db.rpc('workshop_cancel_attempt', { oid: o.id, provider: 'zibal', ref });
        return back('cancelled');
      }
      const args = { trackId: Number(ref) };
      let r = await zibal('verify', args);
      if (r.result === 201) r = await zibal('inquiry', args);
      if (
        r.result !== 100 ||
        r.status !== 1 ||
        Number(r.amount) !== o.amount ||
        (r.orderId !== expectedId && r.orderId !== o.id)
      )
        return back('unknown');
    } else {
      const result = params.get('result');
      if (result && result !== 'SUCCESS') {
        await db.rpc('workshop_cancel_attempt', { oid: o.id, provider: 'digipay', ref });
        return back('cancelled');
      }
      const type = params.get('type') || '';
      tracking = params.get('trackingCode') || '';
      if (
        !['11', '5', '13', '24'].includes(type) ||
        !/^[a-zA-Z0-9_-]{1,100}$/.test(tracking) ||
        (params.has('amount') && Number(params.get('amount')) !== o.amount)
      )
        return back('unknown');
      const r = await digipay('purchases/verify?type=' + type, {
        providerId: expectedId,
        trackingCode: tracking,
      });
      if (
        r.result?.status !== 0 ||
        Number(r.amount) !== o.amount ||
        r.providerId !== expectedId ||
        String(r.trackingCode) !== tracking
      )
        return back('unknown');
    }
    const { data, error } = await db.rpc('workshop_finish', {
      oid: o.id,
      provider,
      tracking,
      paid: o.amount,
    });
    return back(error ? 'unknown' : data);
  } catch {
    return back('unknown');
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return json({});
  const segment = new URL(req.url).pathname.split('/').pop();
  if (segment === 'zibal' || segment === 'digipay') return returned(req, segment);
  if (req.method !== 'POST') return json({}, 405);
  try {
    const { check, oid, provider, phone, retry } = await req.json();
    if (check === true) return json(ready);
    if (provider !== 'zibal' && provider !== 'digipay') return json({}, 400);
    if (!ready[provider as Provider]) return json({}, 503);
    if (!uuid.test(oid) || (provider === 'digipay' && !/^09\d{9}$/.test(phone))) return json({}, 400);
    const token = req.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
    if (!token) return json({}, 401);
    const {
      data: { user },
    } = await db.auth.getUser(token);
    if (!user) return json({}, 401);
    const { data: o } = await db.rpc('workshop_checkout', {
      oid,
      provider,
      buyer: user.id,
      retry: retry === true,
    });
    if (!o) return json({}, 409);
    if (!o.fresh) return o.url ? json({ redirectUrl: o.url }) : json({}, 409);
    const attemptId = o.attempt_id || oid;
    let ticket;
    try {
      ticket = await requestTicket(provider, attemptId, o.amount, phone);
    } catch {
      await db.rpc('workshop_ticket', {
        oid,
        provider,
        ref: null,
        destination: null,
        attempt_id: attemptId,
      });
      return json({}, 502);
    }
    const { error } = await db.rpc('workshop_ticket', {
      oid,
      provider,
      ...ticket,
      attempt_id: attemptId,
    });
    return error ? json({}, 409) : json({ redirectUrl: ticket.destination });
  } catch {
    return json({}, 500);
  }
});
