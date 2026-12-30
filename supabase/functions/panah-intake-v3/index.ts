const env = (k: string) => Deno.env.get(k) || '';
const clean = (v: unknown) =>
  String(v ?? '')
    .replace(/[۰-۹٠-٩]/g, (c) => String(c.charCodeAt(0) & 15))
    .replace(/[ -]/g, '');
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

const url = env('SUPABASE_URL');
const key = env('SUPABASE_SERVICE_ROLE_KEY');
const respond = (o: unknown) => Response.json(o, { headers });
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

    if (b.action === 'advance' || b.action === 'check') {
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
      // A stage ticket only binds the submitted fields. Approval belongs to the owner.
      const saved = await rpc('checked', {
        identity: f,
        attempt: start.attempt,
        result: { stage, review: 'manual_pending' },
      });
      return respond(saved);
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
