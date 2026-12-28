// Synced with deployed panah-intake-v3 (v10) + md/abroad license file preservation + IP rate limiting + Turnstile siteverify.
const env = (k: string) => Deno.env.get(k) || '';
const clean = (v: unknown) =>
  String(v ?? '')
    .replace(/[۰-۹٠-٩]/g, (c) => String(c.charCodeAt(0) & 15))
    .replace(/[ -]/g, '');
const base = 'https://napi.jibit.ir/ide/v1/';
const headers = {
  'access-control-allow-origin': 'https://panahpsych.ir',
  'access-control-allow-headers':
    'authorization,apikey,content-type,x-client-info,x-supabase-client-platform,x-supabase-client-platform-version,x-supabase-client-runtime,x-supabase-client-runtime-version',
  'cache-control': 'no-store',
};
const reply = (status: string, n = 200) => Response.json({ status }, { status: n, headers });

async function sha256Hex(input: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function extractClientIp(req: Request): string {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  const xff = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return xff || '';
}

async function verifyTurnstile(token: unknown, remoteIp: string): Promise<boolean> {
  const secret = env('TURNSTILE_SECRET_KEY').trim();
  if (!secret) return true; // Enforced automatically once TURNSTILE_SECRET_KEY secret is configured
  if (typeof token !== 'string' || !token.trim() || token.length > 2048) return false;
  try {
    const form = new URLSearchParams({ secret, response: token.trim() });
    if (remoteIp) form.set('remoteip', remoteIp);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    if (!data?.success) return false;
    if (data.action && data.action !== 'intake') return false;
    const allowedHosts = new Set(['panahpsych.ir', 'www.panahpsych.ir']);
    if (typeof data.hostname === 'string' && data.hostname && !allowedHosts.has(data.hostname.toLowerCase())) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function jibitFetchOnce(path: string, init: RequestInit, timeoutMs: number, rawProxyUrl?: string) {
  let client: Deno.HttpClient | undefined;
  try {
    if (rawProxyUrl) {
      const u = new URL(rawProxyUrl);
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
    const res = await fetch(base + path, {
      ...init,
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
      ...(client ? { client } : {}),
    });
    if (!res.ok) console.warn('jibit_http', path.split('?')[0], res.status);
    return res;
  } finally {
    client?.close();
  }
}

async function jibitFetch(path: string, init: RequestInit, timeoutMs: number) {
  const relayUrl = (env('JIBIT_RELAY_URL') || env('ZIBAL_RELAY_URL')).replace(/\/+$/, '');
  const relaySecret = env('JIBIT_RELAY_SECRET') || env('ZIBAL_RELAY_SECRET');
  if (/^https?:\/\//i.test(relayUrl) && relaySecret) {
    const relayHeaders = new Headers(init.headers);
    relayHeaders.set('x-relay-secret', relaySecret);
    const res = await fetch(`${relayUrl}/jibit/${path}`, {
      ...init,
      headers: relayHeaders,
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) console.warn('jibit_relay_http', path.split('?')[0], res.status);
    return res;
  }
  const proxies = [
    ...new Set(
      [env('JIBIT_PROXY_URL'), env('JIBIT_PROXY_BACKUP_URL')]
        .map((p) => p.replace(/[\[\]\s]/g, ''))
        .filter((p) => /^https?:\/\//i.test(p)),
    ),
  ];
  if (proxies.length === 0) return await jibitFetchOnce(path, init, timeoutMs);
  let lastRes: Response | undefined;
  let lastErr: unknown;
  for (const proxyUrl of proxies) {
    try {
      const res = await jibitFetchOnce(path, init, timeoutMs, proxyUrl);
      if (res.status !== 403) return res;
      lastRes = res;
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastRes) return lastRes;
  throw lastErr;
}

async function registry(f: Record<string, string>) {
  const read = async (path: string) => {
    const res = await fetch('https://my.pcoiran.ir' + path, {
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
    });
    if (!res.ok) throw Error();
    return (await res.text()).replace(/<!--[\s\S]*?-->/g, '');
  };
  const norm = (s: string) =>
    s
      .trim()
      .replace(/^دکتر\s+/, '')
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/[\s\u200c]/g, '');
  const list = await read('/member/?mem_id=' + f.member + '&submit=1');
  if (!list.includes('name="mem_id"')) throw Error();
  const paths = new Set(
    [...list.matchAll(/href="(\/member\/(\d+)\/[a-f0-9-]+\/)"/gi)]
      .filter((m) => m[2] === f.member)
      .map((m) => m[1]),
  );
  if (paths.size !== 1) return { عضویت: 'عضویت یکتا پیدا نشد' };
  const html = await read([...paths][0]);
  const name = html.match(/<title>\s*([^<|]+)\s*\|\s*PCOIRAN\s*<\/title>/i)?.[1];
  if (!name) throw Error();
  if (norm(name) !== norm(f.name)) return { عضویت: 'نام متقاضی با عضو مطابقت ندارد' };
  const tables = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)].map((t) => {
    const fields: Record<string, string> = {};
    for (const row of t[1].matchAll(/<th\b[^>]*>([^<]+)<\/th>\s*<td\b[^>]*>([\s\S]*?)<\/td>/gi)) {
      const k = row[1].trim();
      fields[k] = k in fields ? '' : row[2].replace(/<[^>]+>/g, '').trim();
    }
    return fields;
  });
  const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const today = ['year', 'month', 'day'].map((k) => parts.find((p) => p.type === k)?.value).join('/');
  function status(rows: Record<string, string>[], kind: string, id: string) {
    const matches = rows.filter((t) => clean(t['شماره ' + kind]) === id);
    if (matches.length !== 1) return 'شماره در پرونده متقاضی تأیید نشد';
    const row = matches[0];
    const state = row['وضعیت ' + kind];
    const date = clean(row['تاریخ اعتبار']);
    if (state !== 'فعال') {
      return state?.includes('منقضی')
        ? 'منقضی شده'
        : /باطل|ابطال|لغو/.test(state || '')
          ? 'باطل شده'
          : 'وضعیت فعال تأیید نشد';
    }
    if (!/^1[34]\d{2}\/(0[1-9]|1[012])\/(0[1-9]|[12]\d|3[01])$/.test(date)) return 'تاریخ اعتبار نامشخص';
    return date < today ? 'منقضی شده' : ok;
  }
  return { عضویت: status(tables, 'عضویت', f.member), پروانه: status(tables, 'پروانه', f.license) };
}

const url = env('SUPABASE_URL');
const key = env('SUPABASE_SERVICE_ROLE_KEY');
const respond = (o: unknown) => Response.json(o, { headers });
const pending = 'پاسخ سرویس دریافت نشد';
const ok = 'مطابق';
const bad = 'عدم تطابق';

async function verify(f: Record<string, string>, stage: number) {
  const result: Record<string, string> = {};
  if (f.role === 'abroad') return { بررسی: 'دستی' };
  if (stage === 3) {
    if (f.role === 'md') return { پروانه: 'بررسی دستی' };
    try {
      return await registry(f);
    } catch {
      return { نظام: 'پاسخ سامانه نظام دریافت نشد. دوباره تلاش کنید.' };
    }
  }
  const labels = stage === 1 ? ['هویت', 'موبایل'] : ['کارت', 'شبا'];
  for (const k of labels) result[k] = pending;
  if (stage === 1) result['هویت'] = 'پس از تأیید موبایل بررسی می‌شود';
  function failure(code: string, msg: string) {
    console.warn('intake-provider', code);
    for (const k of labels) if (result[k] === pending) result[k] = msg;
    return result;
  }
  let phase = 'token';
  try {
    const apiKey = env('JIBIT_API_KEY');
    const secretKey = env('JIBIT_SECRET_KEY');
    if (!apiKey || !secretKey) return failure('config', 'تنظیمات استعلام پناه تکمیل نشده است');
    const token = await jibitFetch(
      'tokens/generate',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ apiKey, secretKey }),
      },
      15000,
    );
    if (!token.ok) return failure('token_' + token.status, 'دریافت مجوز استعلام از جیبیت انجام نشد');
    phase = 'token_body';
    const { accessToken } = await token.json();
    if (!accessToken) return failure('token_format', 'پاسخ مجوز جیبیت قابل بررسی نبود');
    phase = 'matching';
    const nationalCode = f.national;
    const birthDate = f.birth.replaceAll('/', '');
    async function call(label: string, params: Record<string, string>, identity = false) {
      result[label] = pending;
      const r = await jibitFetch(
        'services/' + (identity ? 'identity/similarity' : 'matching') + '?' + new URLSearchParams(params),
        { headers: { authorization: 'Bearer ' + accessToken } },
        12000,
      );
      if (!r.ok) {
        console.warn('intake-provider', label, r.status);
        result[label] =
          r.status === 429
            ? 'سقف درخواست سرویس پر شده است'
            : r.status === 401 || r.status === 403
              ? 'سرویس اجازه استعلام نداد'
              : r.status === 422
                ? 'سرویس ورودی استعلام را نپذیرفت، شماره و کد ملی را بررسی کنید'
                : 'سرویس استعلام با خطا پاسخ داد';
        return;
      }
      phase = 'matching_body';
      const x = await r.json();
      result[label] = 'پاسخ سرویس قابل تشخیص نبود';
      if (identity) {
        if (typeof x.fullNameSimilarityPercentage === 'number') {
          result[label] = x.fullNameSimilarityPercentage === 100 ? ok : bad;
        }
      } else if (typeof x.matched === 'boolean') {
        result[label] = x.matched ? ok : bad;
      }
    }
    if (stage === 1) {
      await call('موبایل', { nationalCode, mobileNumber: f.mobile });
      if (result['موبایل'] === ok) await call('هویت', { nationalCode, birthDate, fullName: f.name }, true);
    } else {
      await Promise.allSettled([
        call('کارت', { nationalCode, birthDate, cardNumber: f.card }),
        call('شبا', { nationalCode, birthDate, iban: f.iban }),
      ]);
    }
  } catch (err) {
    const timeout = err instanceof Error && ['TimeoutError', 'AbortError'].includes(err.name);
    const tokenPhase = phase.startsWith('token');
    return failure(
      phase + (timeout ? '_timeout' : '_error'),
      timeout
        ? tokenPhase
          ? 'مهلت اتصال پناه برای دریافت مجوز جیبیت تمام شد'
          : 'زمان پاسخ استعلام جیبیت تمام شد'
        : tokenPhase
          ? 'ارتباط پناه برای دریافت مجوز جیبیت ناموفق بود'
          : 'پاسخ استعلام جیبیت دریافت نشد',
    );
  }
  return result;
}

function pick(x: Record<string, string>, stage: number, requireEmail = false) {
  const { role } = x;
  const email = String(x.email || '').trim().toLowerCase();
  if (requireEmail && (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) {
    return null;
  }
  const f = {
    role,
    email,
    name: [x.first, x.last].map((v) => String(v || '').trim()).join(' '),
    birth: clean(x.birth),
    national: clean(x.national),
    mobile: clean(x.mobile),
    whatsapp: clean(x.whatsapp),
    iban: stage >= 2 ? clean(x.iban).toUpperCase() : '',
    card: stage >= 2 ? clean(x.card) : '',
    ...(stage >= 3 && role === 'ir' ? { license: clean(x.license) } : {}),
    member: stage >= 3 && role === 'ir' ? clean(x.member) : '',
  };
  if (
    !['ir', 'md', 'abroad'].includes(role) ||
    !x.first?.trim() ||
    !x.last?.trim() ||
    !/^\p{L}[\p{L}\p{M} ‌.-]{2,89}$/u.test(f.name) ||
    !/^13\d\d\/(0[1-9]|1[012])\/(0[1-9]|[12]\d|3[01])$/.test(f.birth)
  ) {
    return null;
  }
  const [y, m, d] = f.birth.split('/').map(Number);
  const dt = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const start = new Date(Date.UTC(y + 621, 2, 18));
  while (start.getUTCMonth() === 2 && dt.format(start).split(' ')[0] !== '1/1/' + y) {
    start.setUTCDate(start.getUTCDate() + 1);
  }
  start.setUTCDate(start.getUTCDate() + Math.min(m - 1, 6) * 31 + Math.max(m - 7, 0) * 30 + d - 1);
  if (dt.format(start).split(' ')[0] !== m + '/' + d + '/' + y) return null;
  if (role === 'abroad') {
    return /^\+[1-9]\d{6,14}$/.test(f.whatsapp) ? { ...f, mobile: f.whatsapp, national: '', iban: '', card: '' } : null;
  }
  if (
    !/^09\d{9}$/.test(f.mobile) ||
    !/^\d{10}$/.test(f.national) ||
    (stage >= 2 &&
      (!/^IR\d{24}$/.test(f.iban) ||
        !/^\d{16}$/.test(f.card) ||
        BigInt(f.iban.slice(4) + '1827' + f.iban.slice(2, 4)) % 97n !== 1n)) ||
    (stage === 3 && role === 'ir' && (!/^\d{1,10}$/.test(f.member) || !/^\d{1,16}$/.test(f.license || '')))
  ) {
    return null;
  }
  return { ...f, whatsapp: '' };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  if (req.method !== 'POST') return reply('denied', 403);
  if (Number(req.headers.get('content-length')) > 9500000) return reply('large', 413);
  try {
    let accountId: string | null = null;
    const authHeader = req.headers.get('authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      const auth = await fetch(url + '/auth/v1/user', {
        headers: { authorization: authHeader, apikey: env('SUPABASE_ANON_KEY') },
        redirect: 'error',
      });
      if (auth.ok) {
        const user = await auth.json();
        if (user?.id && user?.email_confirmed_at && !user?.is_anonymous) accountId = user.id;
      }
    }
    const clientIp = extractClientIp(req);
    const ipHash = clientIp ? await sha256Hex('panah-intake:' + clientIp) : '';

    async function rpc(action_name: string, request_body: unknown = {}) {
      const r = await fetch(url + '/rest/v1/rpc/panah_intake_v3', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + key, apikey: key, 'content-type': 'application/json' },
        body: JSON.stringify({ account_id: accountId, action_name, request_body }),
        redirect: 'error',
      });
      if (!r.ok) throw Error('rpc');
      return r.json();
    }
    const b = await req.json();
    if (b.action === 'status') return respond(accountId ? await rpc('status') : {});

    const stage = b.action === 'submit' ? 3 : b.stage;
    if (![1, 2, 3].includes(stage)) return respond({ invalid: true });
    const f = pick(b.identity || {}, stage, !accountId);
    if (!f) return respond({ invalid: true });

    if (b.action === 'check') {
      if (!accountId && stage === 1) {
        const captchaOk = await verifyTurnstile(b.turnstileToken, clientIp);
        if (!captchaOk) return respond({ captcha: true });
      }
      const start = await rpc('begin', {
        identity: f,
        previous: pick(b.identity, stage - 1, !accountId),
        stage,
        ticket: b.ticket,
        ip_hash: ipHash,
      });
      if (!start.attempt) return respond(start);
      const result = await verify(f, stage);
      if (Object.values(result).some((v) => ![ok, 'دستی', 'بررسی دستی'].includes(v as string))) {
        return respond({ result });
      }
      const saved = await rpc('checked', {
        identity: f,
        attempt: start.attempt,
        result: { ...start.prior, stage, ...result },
      });
      return respond({ ...saved, result });
    }
    if (
      !['city', 'subject', 'years', 'university', 'specialty', 'mode', 'fee', 'region'].every(
        (k) => typeof b.details?.[k] === 'string' && b.details[k].trim() && b.details[k].length <= 300,
      ) ||
      !/^\d{1,2}$/.test(b.details.years) ||
      (f.role === 'md') !== (b.details.degree === 'تخصص روان‌پزشکی')
    ) {
      return respond({ invalid: true });
    }
    if (
      !['کارشناسی ارشد', 'دکتری', 'پسادکتری', 'تخصص روان‌پزشکی'].includes(b.details?.degree) ||
      !b.details?.region?.trim() ||
      b.details.region.length > 90 ||
      b.consent !== true
    ) {
      return respond({ invalid: true });
    }
    if (b.action === 'submit' && typeof b.ticket === 'string') {
      const requiredFiles =
        f.role === 'abroad'
          ? ['آپلود رزومه', 'آپلود پروانه فعالیت']
          : f.role === 'md'
            ? ['آپلود رزومه', 'آپلود پروانه فعالیت', 'تصویر کارت ملی']
            : ['آپلود رزومه', 'تصویر کارت ملی'];
      for (const name of requiredFiles) {
        const v = b.files?.[name];
        if (
          typeof v !== 'string' ||
          v.length > 2850000 ||
          !/^data:(application\/pdf;base64,JVBER|image\/png;base64,iVBOR|image\/jpeg;base64,\/9j\/)/.test(v) ||
          !/^[a-zA-Z0-9+/]+={0,2}$/.test(v.split(',')[1]) ||
          v.split(',').length !== 2
        ) {
          return respond({ fileError: true });
        }
      }
      return respond(await rpc('submit', { identity: f, details: b.details, files: b.files, ticket: b.ticket }));
    }
    return reply('invalid', 400);
  } catch {
    return reply('unavailable', 503);
  }
});
