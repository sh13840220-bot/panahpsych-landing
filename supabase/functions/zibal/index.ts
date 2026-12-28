import { createClient } from 'npm:@supabase/supabase-js@2';
const env = (key: string) => Deno.env.get(key)?.trim() || '';
const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));
const merchant = env('ZIBAL_MERCHANT');
const configured = !!merchant && merchant !== 'zibal';
const ready = configured && env('ZIBAL_ENABLED') === 'true' && env('ZIBAL_IP_READY') === 'true';
const headers = {
  'Access-Control-Allow-Origin': 'https://panahpsych.ir',
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Cache-Control': 'no-store',
};
const json = (data: unknown, status = 200) => Response.json(data, {headers, status});
const start = (track: string) => json({redirectUrl:'https://gateway.zibal.ir/start/' + track});
async function postOnce(path: string, fields: object, rawProxyUrl?: string) {
  let client: Deno.HttpClient | undefined;
  try {
    if (rawProxyUrl) {
      const u = new URL(rawProxyUrl.replace(/[\[\]\s]/g, ''));
      const proxy: { url: string; basicAuth?: { username: string; password: string } } = {
        url: `${u.protocol}//${u.hostname}:${u.port || '80'}`,
      };
      if (u.username || u.password) {
        proxy.basicAuth = {
          username: decodeURIComponent(u.username),
          password: decodeURIComponent(u.password),
        };
      }
      client = Deno.createHttpClient({ proxy });
    }
    const res = await fetch('https://gateway.zibal.ir/v1/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ merchant, ...fields }),
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
      ...(client ? { client } : {}),
    });
    if (!res.ok) throw Error('gateway');
    return await res.json();
  } finally {
    client?.close();
  }
}

async function post(path: string, fields: object) {
  const relayUrl = env('ZIBAL_RELAY_URL').replace(/\/+$/, '');
  const relaySecret = env('ZIBAL_RELAY_SECRET');
  if (/^https?:\/\//i.test(relayUrl) && relaySecret) {
    const res = await fetch(`${relayUrl}/zibal/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-relay-secret': relaySecret,
      },
      body: JSON.stringify({ merchant, ...fields }),
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw Error('gateway');
    return await res.json();
  }
  const proxies = [env('ZARINPAL_PROXY_URL'), env('ZARINPAL_PROXY_BACKUP_URL')]
    .map((p) => p.replace(/[\[\]\s]/g, ''))
    .filter((p) => /^https?:\/\//i.test(p));
  if (proxies.length === 0) return postOnce(path, fields);
  let lastErr: unknown;
  for (const proxyUrl of proxies) {
    try {
      return await postOnce(path, fields, proxyUrl);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr instanceof Error ? lastErr : Error('gateway');
}

async function callback(q: URLSearchParams, survey: boolean) {
  const back = (state: string, id = '') => Response.redirect(
    survey ? 'https://panahpsych.ir/surveys/' + (id || 'mine') + '?payment=' + state
      : 'https://panahpsych.ir/booking?zibal=' + state + '&booking=' + id, 303);
  const track = q.get('trackId') || '';
  if (!merchant || !/^\d{1,16}$/.test(track)) return back('unknown');
  const {data:a} = await db.from(survey ? 'survey_attempts' : 'zibal_attempts').select('*').eq('track',track).single();
  if (!a) return back('unknown');
  if (a.outcome) return back(a.outcome,a.payment_id);
  if (q.get('success') !== '1') return back('cancelled',a.payment_id);
  const args = {trackId:Number(track)};
  let r;
  try {
    r = await post('verify',args);
    if (r.result === 201) r = await post('inquiry',args);
  } catch { return back('unknown',a.payment_id); }
  if (r.result !== 100 || r.status !== 1 || Number(r.amount) !== a.amount ||
      String(r.orderId) !== a.token) return back('unknown',a.payment_id);
  const {data,error} = await db.rpc(survey ? 'finish_survey_zibal' : 'finish_zibal',{ticket:track,paid:a.amount});
  return back(error ? 'unknown' : data,a.payment_id);
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return json({});
  const u = new URL(req.url);
  // Readiness only. Never call the gateway or echo any credentials here.
  if (req.method === 'GET' && u.pathname.endsWith('/health')) return json({configured,ready});
  const surveyCallback = u.pathname.endsWith('/survey-callback');
  if (req.method === 'GET' && (surveyCallback || u.pathname.endsWith('/callback'))) {
    try { return await callback(u.searchParams, surveyCallback); } catch {
      return Response.redirect('https://panahpsych.ir/' + (surveyCallback ? 'surveys/mine?payment=unknown' : 'booking?zibal=unknown'),303);
    }
  }
  if (req.method !== 'POST') return json({},405);
  try {
    const {check,paymentId,surveyId} = await req.json();
    if (check === true) return json({ready});
    if (!ready) return json({},503);
    const jwt = req.headers.get('Authorization')?.replace(/^Bearer /i,'');
    if (!jwt) return json({},401);
    const {data:{user}} = await db.auth.getUser(jwt);
    if (!user) return json({},401);
    const survey = typeof surveyId === 'string';
    const attempts = () => db.from(survey ? 'survey_attempts' : 'zibal_attempts');
    const {data:b} = survey
      ? await db.from('student_surveys').select('id,fee_toman').eq('id',surveyId)
          .eq('owner_id',user.id).is('published_at',null).single()
      : await db.from('booking_payments').select('id,fee_toman')
      .eq('id',paymentId).eq('client_id',user.id).eq('status','waiting')
      .gt('expires_at',new Date(Date.now()+60000).toISOString()).single();
    if (!b) return json({},409);
    const amount = b.fee_toman * 10;
    const {data:a,error} = await attempts().insert({payment_id:b.id,amount}).select().single();
    if (error?.code === '23505') {
      const {data:old} = await attempts().select('*').eq('payment_id',b.id).single();
      return old?.track && !old.verified_at && old.amount === amount ? start(old.track) : json({},409);
    }
    if (!a) return json({},500);
    // Only release this reservation if no redirect has been issued.
    try {
      const callbackUrl = 'https://panahpsych.ir/' + (survey ? 'survey-return' : 'zibal-return');
      const r = await post('request',{amount,orderId:a.token,callbackUrl});
      if (r.result !== 100 || !Number.isSafeInteger(Number(r.trackId)) ||
          !/^[1-9]\d*$/.test(String(r.trackId))) throw Error('ticket');
      const track = String(r.trackId);
      const saved = await attempts().update({track}).eq('token',a.token).select('track').single();
      if (!saved.data) throw Error('save');
      return start(track);
    } catch {
      await attempts().delete().eq('token',a.token).is('track',null);
      return json({},502);
    }
  } catch { return json({},500); }
});
