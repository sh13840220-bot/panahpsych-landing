import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Mail } from 'lucide-react';
import { clearDraft, loadFiles, readDraft, saveDraft, saveFiles } from '../draft';
import { hasStoredSupabaseSession } from '../context/AuthContext';

type ReceiptView = {
  heading: string;
  summary: string;
  trackingCode?: string;
  email?: string;
  show24hNotice: boolean;
  showSpamNotice: boolean;
};

async function getIntakeClient() {
  const { supabase } = await import('../lib/supabase');
  return supabase;
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    const timer = window.setTimeout(() => resolve(fallback), ms);
    promise.then(
      (val) => {
        window.clearTimeout(timer);
        resolve(val);
      },
      () => {
        window.clearTimeout(timer);
        resolve(fallback);
      },
    );
  });
}
const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() || '';

const readDoc = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error('file_read_error'));
    reader.readAsDataURL(file);
  });

const roles = {
  ir: 'روان‌شناس مقیم ایران',
  abroad: 'روان‌شناس مقیم خارج از ایران',
  md: 'روان‌پزشک مقیم ایران',
} as const;

const months = 'فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const digits = (s: string) => s.replace(/[۰-۹٠-٩]/g, (c) => String(c.charCodeAt(0) & 15));
const fmt = new Intl.DateTimeFormat('en-US-u-ca-persian', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function isValidNationalId(raw: string): boolean {
  const n = digits(raw).replace(/[\s-]/g, '');
  if (!/^\d{10}$/.test(n) || /^(\d)\1{9}$/.test(n)) return false;
  const check = Number(n[9]);
  const sum = n
    .slice(0, 9)
    .split('')
    .reduce((acc, ch, i) => acc + Number(ch) * (10 - i), 0);
  const rem = sum % 11;
  return check === (rem < 2 ? rem : 11 - rem);
}

function isValidCardNumber(raw: string): boolean {
  const n = digits(raw).replace(/[\s-]/g, '');
  if (!/^\d{16}$/.test(n) || /^(\d)\1{15}$/.test(n)) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let v = Number(n[i]) * (i % 2 === 0 ? 2 : 1);
    if (v > 9) v -= 9;
    sum += v;
  }
  return sum % 10 === 0;
}

function isValidIban(raw: string): boolean {
  const s = digits(raw).replace(/[\s-]/g, '').toUpperCase();
  if (!/^IR\d{24}$/.test(s)) return false;
  try {
    return BigInt(s.slice(4) + '1827' + s.slice(2, 4)) % 97n === 1n;
  } catch {
    return false;
  }
}

function TurnstileBox({
  siteKey,
  onToken,
  resetSignal,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  resetSignal: number;
}) {
  const boxRef = React.useRef<HTMLDivElement | null>(null);
  const widgetIdRef = React.useRef<string | null>(null);
  const onTokenRef = React.useRef(onToken);
  onTokenRef.current = onToken;

  React.useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    const renderWidget = () => {
      const ts = (window as unknown as { turnstile?: { render: Function; remove: Function; reset: Function } })
        .turnstile;
      if (cancelled || !ts || !boxRef.current) return;
      if (widgetIdRef.current) {
        try {
          ts.remove(widgetIdRef.current);
        } catch {}
        widgetIdRef.current = null;
      }
      widgetIdRef.current = ts.render(boxRef.current, {
        sitekey: siteKey,
        action: 'intake',
        language: 'fa',
        callback: (token: string) => onTokenRef.current(token),
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => onTokenRef.current(''),
      });
    };
    const w = window as unknown as { turnstile?: unknown };
    if (w.turnstile) {
      renderWidget();
    } else {
      let script = document.querySelector<HTMLScriptElement>('script[data-panah-turnstile]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.panahTurnstile = '1';
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderWidget, { once: true });
    }
    return () => {
      cancelled = true;
      const ts = (window as unknown as { turnstile?: { remove: Function } }).turnstile;
      if (ts && widgetIdRef.current) {
        try {
          ts.remove(widgetIdRef.current);
        } catch {}
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  React.useEffect(() => {
    if (!resetSignal || !widgetIdRef.current) return;
    const ts = (window as unknown as { turnstile?: { reset: Function } }).turnstile;
    try {
      ts?.reset(widgetIdRef.current);
    } catch {}
    onTokenRef.current('');
  }, [resetSignal]);

  if (!siteKey) return null;
  return <div ref={boxRef} className="my-2" />;
}

function Calendar({ choose }: { choose: (s: string) => void }) {
  const [year, Y] = React.useState(1370);
  const [month, M] = React.useState(1);
  const start = new Date(Date.UTC(year + 621, 2, 18));
  while (start.getUTCMonth() === 2 && fmt.format(start).split(' ')[0] !== '1/1/' + year) {
    start.setUTCDate(start.getUTCDate() + 1);
  }
  start.setUTCDate(start.getUTCDate() + Math.min(month - 1, 6) * 31 + Math.max(month - 7, 0) * 30);
  return (
    <div className="p-3.5 border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] rounded-[var(--pnh-radius-md)] space-y-3">
      <div className="flex gap-2">
        <select
          aria-label="سال"
          className="flex-1 p-2 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-[var(--pnh-text)]"
          value={year}
          onChange={(e) => Y(+e.target.value)}
        >
          {Array.from({ length: 100 }, (_, i) => (
            <option key={i} value={1399 - i}>
              {1399 - i}
            </option>
          ))}
        </select>
        <select
          aria-label="ماه"
          className="flex-1 p-2 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-[var(--pnh-text)]"
          value={month}
          onChange={(e) => M(+e.target.value)}
        >
          {months.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {weekDays.map((x) => (
          <b key={x} className="text-[var(--pnh-text-muted)] py-1">
            {x}
          </b>
        ))}
        {Array.from({ length: (start.getUTCDay() + 1) % 7 }, (_, i) => (
          <span key={'s' + i} />
        ))}
        {Array.from(
          { length: 31 },
          (_, i) =>
            fmt.format(new Date(+start + i * 86400000)).startsWith(month + '/') && (
              <button
                type="button"
                className="p-2 rounded-lg text-[var(--pnh-text)] hover:bg-[var(--pnh-surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--pnh-primary-strong)] cursor-pointer"
                key={i}
                onClick={() =>
                  choose([year, month, i + 1].map((n) => String(n).padStart(2, '0')).join('/'))
                }
              >
                {i + 1}
              </button>
            ),
        )}
      </div>
    </div>
  );
}

const banks =
  '012:610433:ملت|017:603799:ملی|015:589210:سپه|019:603769:صادرات|018:627353:تجارت|056:621986:سامان|057:502229:پاسارگاد|054:622106:پارسیان|016:603770:کشاورزی|014:628023:مسکن|055:627412:اقتصاد نوین|060:606373:مهر ایران|053:627488:کارآفرین|059:639346:سینا|013:589463:رفاه|022:627760:توسعه تعاون|021:627648:پست بانک|070:504172:رسالت|066:502938:دی|069:505785:ایران زمین|020:627961:توسعه صادرات|064:505416:گردشگری'
    .split('|')
    .map((v) => v.split(':'));

export default function TherapistIntake() {
  const navigate = useNavigate();
  const [s, S] = React.useState(-1);
  const [f, F] = React.useState<Record<string, string>>({});
  const [files, A] = React.useState<Record<string, File>>({});
  const [busy, B] = React.useState(false);
  const [err, E] = React.useState('');
  const [ticket, T] = React.useState('');
  const [open, O] = React.useState(false);
  const [receiptView, setReceiptView] = React.useState<ReceiptView | null>(null);
  const [turnstileToken, setTurnstileToken] = React.useState('');
  const [turnstileReset, setTurnstileReset] = React.useState(0);
  const uid = React.useRef('');
  const accountEmail = React.useRef('');
  const draftKey = React.useRef('');
  const [hint, hintSet] = React.useState('');
  const [ready, readySet] = React.useState(false);
  const keyFor = (id: string) => 'intake-v1.' + (id || 'guest');
  const warn = () => hintSet('ذخیره موقت کامل نشد. این صفحه را باز نگه دارید.');

  async function resolveConfirmedUserId(): Promise<string> {
    if (!hasStoredSupabaseSession()) return '';
    try {
      const intakeClient = await getIntakeClient();
      const sessionRes = await withTimeout(intakeClient.auth.getSession(), 3000, {
        data: { session: null },
        error: null,
      } as Awaited<ReturnType<typeof intakeClient.auth.getSession>>);
      const session = sessionRes.data?.session;
      if (!session?.user?.email_confirmed_at || session.user.is_anonymous) return '';
      const verified = await withTimeout(
        intakeClient.auth.getUser().then(({ data }) => data.user),
        3500,
        session.user,
      );
      if (verified?.id && verified.email_confirmed_at && !verified.is_anonymous) {
        accountEmail.current = (verified.email || session.user.email || '').trim();
        return verified.id;
      }
    } catch {
      // Stale/expired session or network blip falls back cleanly to guest intake
    }
    accountEmail.current = '';
    return '';
  }

  React.useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;
    const role = new URLSearchParams(location.search).get('role');
    async function restore() {
      const confirmedId = await resolveConfirmedUserId();
      if (!active) return;
      uid.current = confirmedId;
      const key = keyFor(uid.current);
      draftKey.current = key;
      const d = readDraft(key);
      if (d && d.s >= 1 && d.s <= 4 && Object.hasOwn(roles, d.f?.role) && (!role || role === d.f.role)) {
        let restoredDocs: Record<string, File> = {};
        try {
          restoredDocs = await loadFiles(key);
        } catch {}
        if (!active) return;
        const missing = (Array.isArray(d.labels) ? d.labels : []).filter((k: string) => !restoredDocs[k]);
        F(d.f);
        A(restoredDocs);
        T(d.ticket || '');
        S(d.s);
        hintSet(
          missing.length
            ? 'اطلاعات برگشت. فایل‌های زیر را دوباره انتخاب کنید: ' + missing.join('، ')
            : 'پیش‌نویس این تب بازیابی شد.',
        );
      } else if (role && Object.hasOwn(roles, role)) {
        await start(role);
      }
      if (active) readySet(true);

      if (hasStoredSupabaseSession()) {
        const intakeClient = await getIntakeClient();
        if (!active) return;
        const {
          data: { subscription },
        } = intakeClient.auth.onAuthStateChange((event, session) => {
          if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') return;
          const nextId =
            session?.user?.email_confirmed_at && !session.user.is_anonymous ? session.user.id : '';
          if (draftKey.current && uid.current !== nextId) {
            clearDraft(draftKey.current);
            draftKey.current = '';
            location.reload();
          }
        });
        unsubscribe = () => subscription.unsubscribe();
      }
    }
    void restore().catch(() => {
      if (active) {
        readySet(true);
        warn();
      }
    });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  React.useLayoutEffect(() => {
    if (!ready || s < 1 || s > 4 || !draftKey.current) return;
    try {
      saveDraft(draftKey.current, { s, f, ticket, labels: Object.keys(files) });
    } catch {
      warn();
    }
  }, [ready, s, f, ticket, files]);

  React.useEffect(() => {
    let active = true;
    if (ready && draftKey.current && (Object.keys(files).length || f.role)) {
      void saveFiles(draftKey.current, files, () => active).catch(() => {
        if (active) warn();
      });
    }
    return () => {
      active = false;
    };
  }, [ready, files]);

  const abroad = f.role === 'abroad';
  const md = f.role === 'md';
  const action =
    'rounded-[var(--pnh-radius-pill)] bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] font-semibold px-6 py-3 inline-block cursor-pointer disabled:opacity-50 transition-opacity hover:opacity-90';
  const box =
    'min-w-0 max-w-full w-full p-3 border border-[var(--pnh-border)] rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-elevated)] text-[var(--pnh-text)] placeholder:text-[var(--pnh-text-muted)] focus:outline-none focus:border-[var(--pnh-primary-strong)]';
  const docs = abroad
    ? ['آپلود رزومه', 'آپلود پروانه فعالیت']
    : md
      ? ['آپلود رزومه', 'آپلود پروانه فعالیت', 'تصویر کارت ملی']
      : ['آپلود رزومه', 'تصویر کارت ملی'];
  const stage3Docs = docs.filter((k) => k !== 'تصویر کارت ملی');

  function set(k: string, v: string) {
    F((prev) => ({ ...prev, [k]: v }));
    E('');
  }
  function move(i: number) {
    S(i);
    E('');
    O(false);
    window.scrollTo(0, 0);
  }
  async function call(body: Record<string, unknown>, timeoutMs = 20000) {
    const intakeClient = await getIntakeClient();
    const invokePromise = intakeClient.functions.invoke('panah-intake-v3', { body });
    const result = await withTimeout(invokePromise, timeoutMs, {
      data: null,
      error: new Error('intake_timeout'),
    } as Awaited<typeof invokePromise>);
    if (result.error || !result.data) throw Error('intake_call_failed');
    return result.data;
  }
  function dismissReceipt() {
    setReceiptView(null);
    S(-1);
    E('');
    window.scrollTo(0, 0);
    navigate('/collaboration', { replace: true });
  }
  function receipt(d: Record<string, unknown>, isFreshSubmit = false) {
    const registeredEmail = (f.email || accountEmail.current || '').trim();
    if (d.existing) {
      clearDraft(draftKey.current);
      draftKey.current = '';
      A({});
      F({});
      T('');
      setReceiptView({
        heading: 'درخواست همکاری شما قبلاً ثبت شده است',
        summary: 'با این نشانی ایمیل قبلاً درخواست همکاری ثبت شده است.',
        email: registeredEmail || undefined,
        show24hNotice: true,
        showSpamNotice: true,
      });
      move(5);
      return true;
    }
    if (typeof d.receipt !== 'string' || !d.receipt) return false;
    clearDraft(draftKey.current);
    draftKey.current = '';
    A({});
    F({});
    T('');
    const trackingCode = d.receipt.slice(0, 8).toUpperCase();
    if (isFreshSubmit) {
      setReceiptView({
        heading: 'درخواست همکاری شما با موفقیت ثبت شد',
        summary: 'اطلاعات و مدارک شما دریافت شد و در صف بررسی مدیریت پناه قرار گرفت.',
        trackingCode,
        email: registeredEmail || undefined,
        show24hNotice: true,
        showSpamNotice: true,
      });
      move(5);
      return true;
    }
    const isPendingReview =
      !d.approved &&
      !d.signed &&
      d.phase !== 'signed' &&
      d.phase !== 'rejected' &&
      d.phase !== 'correction' &&
      !d.sent;
    const statusLabel = d.approved
      ? 'درخواست و قرارداد همکاری شما تأیید نهایی شده است.'
      : d.signed || d.phase === 'signed'
        ? 'قرارداد ثبت شد و در انتظار تأیید نهایی مدیریت پناه است.'
        : d.phase === 'rejected'
          ? 'درخواست همکاری شما پذیرفته نشد. جزئیات از طریق ایمیل ثبت‌شده ارسال شده است.'
          : d.phase === 'correction'
            ? 'درخواست شما نیاز به اصلاح مدارک دارد. لطفاً ایمیل ثبت‌شده خود را بررسی کنید.'
            : d.sent
              ? 'دعوت‌نامه قرارداد به ایمیل ثبت‌شده شما ارسال شده است.'
              : 'درخواست شما در انتظار بررسی مدارک توسط مدیریت پناه است.';
    setReceiptView({
      heading: isPendingReview ? 'درخواست همکاری شما در حال بررسی است' : 'وضعیت درخواست همکاری',
      summary: statusLabel,
      trackingCode,
      email: registeredEmail || undefined,
      show24hNotice: isPendingReview,
      showSpamNotice: !d.approved,
    });
    move(5);
    return true;
  }
  async function start(role: string) {
    clearDraft(draftKey.current);
    hintSet('');
    F({ role });
    A({});
    T('');
    E('');
    B(true);
    try {
      const confirmedId = await resolveConfirmedUserId();
      uid.current = confirmedId;
      draftKey.current = keyFor(uid.current);
      if (confirmedId) {
        try {
          if (!receipt(await call({ action: 'status' }, 6000))) move(1);
          return;
        } catch {
          uid.current = '';
          accountEmail.current = '';
          draftKey.current = keyFor('');
        }
      }
      move(1);
    } catch {
      E('ارتباط برقرار نشد. دوباره تلاش کنید.');
    } finally {
      B(false);
    }
  }

  const bank = (k: string) =>
    banks.find((row) => (k === 'card' ? f.card?.startsWith(row[1]) : f.iban?.slice(4, 7) === row[0]))?.[2];
  function field(k: string, label: string, pattern?: string, opts?: string[]) {
    const maxLen = k === 'region' ? 90 : 300;
    return (
      <label className="block space-y-1.5 text-sm text-[var(--pnh-text)]">
        <span className="font-medium">{label}</span>
        {opts ? (
          <select
            required
            className={box}
            value={f[k] || ''}
            onChange={(e) => set(k, e.target.value)}
          >
            <option value="">انتخاب کنید</option>
            {opts.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        ) : (
          <input
            required
            className={box}
            dir={pattern ? 'ltr' : 'auto'}
            maxLength={maxLen}
            pattern={pattern}
            title={label}
            value={f[k] || ''}
            onChange={(e) =>
              set(
                k,
                pattern
                  ? digits(e.target.value)
                      .replace(/[\s-]/g, '')
                      .toUpperCase()
                  : e.target.value,
              )
            }
          />
        )}
        {['card', 'iban'].includes(k) && f[k] && (
          <small className="block text-xs text-[var(--pnh-text-muted)]">
            {bank(k) ? 'بانک ' + bank(k) : 'بانک از روی پیش‌شماره تشخیص داده نشد'}
          </small>
        )}
      </label>
    );
  }
  function shortFileName(name: string) {
    const chars = Array.from(name.replace(/[\u202a-\u202e\u2066-\u2069]/g, ''));
    return chars.length <= 18 ? chars.join('') : chars.slice(0, 9).join('') + '…' + chars.slice(-7).join('');
  }
  function upload(k: string) {
    const selected = files[k];
    return (
      <label
        key={k}
        style={{
          display: 'block',
          position: 'relative',
          contain: 'inline-size',
          minWidth: 0,
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
        className="block min-w-0 w-full max-w-full cursor-pointer rounded-[var(--pnh-radius-md)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] p-3.5 focus-within:ring-2 focus-within:ring-[var(--pnh-primary-strong)]"
      >
        <span className="block font-medium text-[var(--pnh-text)]">{k}</span>
        <span className="block text-xs leading-6 text-[var(--pnh-text-muted)]">
          JPG، PNG یا PDF تا ۲ مگابایت
        </span>
        <input
          type="file"
          accept="image/png,image/jpeg,application/pdf"
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            minWidth: 0,
            padding: 0,
            border: 0,
            opacity: 0,
            clipPath: 'inset(50%)',
          }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            e.target.value = '';
            if (
              !file.size ||
              file.size > 2097152 ||
              !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)
            ) {
              A((prev) => Object.fromEntries(Object.entries(prev).filter(([name]) => name !== k)));
              E(k + ' باید JPG، PNG یا PDF و حداکثر ۲ مگابایت باشد.');
              return;
            }
            E('');
            A((prev) => ({ ...prev, [k]: file }));
          }}
        />
        <span style={{ display: 'block', marginTop: 8 }}>
          <span className="inline-block rounded-lg bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] px-3.5 py-1 text-sm font-medium">
            {selected ? 'تغییر فایل' : 'انتخاب فایل'}
          </span>
          {selected && (
            <span
              style={{ display: 'block', width: '100%', marginTop: 8, overflow: 'hidden', textAlign: 'right' }}
              className="text-xs"
              aria-live="polite"
            >
              <bdi
                dir="ltr"
                title={selected.name}
                style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                className="text-[var(--pnh-text)]"
              >
                {shortFileName(selected.name)}
              </bdi>
              <span className="block text-[var(--pnh-success)] font-medium">
                انتخاب شد · {Math.ceil(selected.size / 1024).toLocaleString('fa-IR')} کیلوبایت
              </span>
            </span>
          )}
        </span>
      </label>
    );
  }
  function group(k: string, title: string, list: string[]) {
    const selected = f[k]?.split('، ').filter(Boolean) || [];
    return (
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-[var(--pnh-text)] mb-1">{title} • چند انتخاب</legend>
        <div className="flex flex-wrap gap-1.5">
          {list.map((v) => (
            <label
              key={v}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] text-sm text-[var(--pnh-text)] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(v)}
                onChange={() =>
                  set(k, (selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]).join('، '))
                }
              />
              {v}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    B(true);
    E('');
    try {
      if (s === 1) {
        if (!f.birth) return E('تاریخ تولد را از تقویم انتخاب کنید.');
        if (!uid.current && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((f.email || '').trim())) {
          return E('نشانی ایمیل معتبر وارد کنید.');
        }
        if (!abroad && !isValidNationalId(f.national || '')) {
          return E('کد ملی ۱۰ رقمی معتبر نیست. لطفاً ارقام کد ملی را بررسی کنید.');
        }
        if (!uid.current && TURNSTILE_SITE_KEY && !turnstileToken) {
          return E('لطفاً تأیید امنیتی را تکمیل کنید.');
        }
      }
      if (s === 2) {
        if (!isValidCardNumber(f.card || '')) {
          return E('شماره کارت ۱۶ رقمی معتبر نیست. ارقام کارت را بررسی کنید.');
        }
        if (!isValidIban(f.iban || '')) {
          return E('شماره شبا با IR و ۲۴ رقم معتبر نیست. لطفاً آن را بررسی کنید.');
        }
      }
      for (const k of docs.filter((item) => s === 4 || (item === 'تصویر کارت ملی' ? s === 1 : s === 3))) {
        const v = files[k];
        if (!v?.size || v.size > 2097152 || !['application/pdf', 'image/jpeg', 'image/png'].includes(v.type)) {
          return E(k + ' الزامی است. فایل معتبر تا ۲ مگابایت انتخاب کنید.');
        }
      }
      if (s === 3) {
        if (!md && !abroad) {
          if (!/^\d{1,10}$/.test(f.member || '')) return E('شماره عضویت نظام روان‌شناسی معتبر وارد کنید.');
          if (!/^\d{1,16}$/.test(f.license || '')) return E('شماره پروانه اشتغال معتبر وارد کنید.');
        }
        if (!f.subject?.trim() || !f.university?.trim()) return E('رشته و دانشگاه را بنویسید.');
      }
      if (s === 4) {
        if (!f.fee?.trim() || !f.region?.trim() || !f.city?.trim()) {
          return E('شهر، استان یا کشور و تعرفه را بنویسید.');
        }
        if (f.region.trim().length > 90) {
          return E('نام استان یا کشور باید حداکثر ۹۰ کاراکتر باشد.');
        }
        if (!f.mode || !f.specialty) return E('حداقل یک زمینه تخصصی و نوع جلسه انتخاب کنید.');
      }
      const details = Object.fromEntries(
        ['degree', 'subject', 'years', 'university', 'specialty', 'mode', 'region', 'city', 'fee'].map((k) => [
          k,
          f[k]?.trim(),
        ]),
      );
      const d = await call(
        s === 4
          ? {
              action: 'submit',
              identity: f,
              ticket,
              details,
              consent: true,
              files: Object.fromEntries(await Promise.all(docs.map(async (k) => [k, await readDoc(files[k])]))),
            }
          : {
              action: 'advance',
              stage: s,
              identity: f,
              ticket,
              ...(s === 1 && turnstileToken ? { turnstileToken } : {}),
            },
      );
      if (s === 1 && TURNSTILE_SITE_KEY) setTurnstileReset((n) => n + 1);
      if (receipt(d, s === 4)) return;
      if (d.captcha) return E('تأیید امنیتی نامعتبر یا منقضی است. لطفاً دوباره تلاش کنید.');
      if (d.fileError) {
        return E('یکی از فایل‌های پیوست نامعتبر است یا حجم آن بیش از ۲ مگابایت است. فایل‌ها را بررسی کنید.');
      }
      if (d.expired) {
        move(1);
        return E('مهلت تکمیل فرم تمام شده است. دوباره از مرحله اول شروع کنید.');
      }
      if (d.limit || d.ipLimit) return E('سقف تلاش امروز تکمیل شده. فردا دوباره تلاش کنید.');
      if (d.invalid) {
        return E(
          s === 2
            ? 'شماره کارت و شبا همراه IR را بررسی کنید.'
            : s === 3
              ? 'شماره عضویت، شماره پروانه و مشخصات تحصیلی را بررسی کنید.'
              : 'نام، ایمیل، شماره‌ها و اطلاعات واردشده را بررسی کنید.',
        );
      }
      if (!d.ticket) return E('ثبت مرحله انجام نشد. اطلاعات را بررسی و دوباره تلاش کنید.');
      T(d.ticket);
      move(abroad && s === 1 ? 3 : s + 1);
    } catch {
      E('پاسخ سامانه دریافت نشد. دوباره تلاش کنید.');
    } finally {
      B(false);
    }
  }
  return (
    <main dir="rtl" className="min-h-screen pt-36 pb-20 px-4 text-[var(--pnh-text)]">
      <section className="mx-auto w-full min-w-0 max-w-xl rounded-[var(--pnh-radius-xl)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] shadow-[var(--pnh-shadow-sm)] p-5 sm:p-7 space-y-5 leading-8">
        <h1 className="text-2xl font-bold text-[var(--pnh-text)]">
          {s === 5 ? 'تأیید ثبت درخواست همکاری' : 'درخواست همکاری با پناه'}
        </h1>
        {!ready ? (
          <p className="text-[var(--pnh-text-muted)]">در حال بررسی پیش‌نویس…</p>
        ) : s === -1 ? (
          <div className="space-y-3">
            <p className="text-[var(--pnh-text-muted)]">برای شروع درخواست همکاری، مسیر خود را انتخاب کنید.</p>
            {Object.entries(roles).map(([k, v]) => (
              <button
                type="button"
                key={k}
                disabled={busy}
                className={
                  box +
                  ' text-start font-medium cursor-pointer transition-colors hover:border-[var(--pnh-primary-strong)] disabled:opacity-50'
                }
                onClick={() => start(k)}
              >
                {v}
              </button>
            ))}
          </div>
        ) : s === 5 && receiptView ? (
          <div role="status" aria-live="polite" className="space-y-4">
            <div className="p-4 sm:p-5 rounded-[var(--pnh-radius-md)] border border-[var(--pnh-success-border)] bg-[var(--pnh-success-bg)] text-[var(--pnh-success)] space-y-2">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-1" aria-hidden="true" />
                <div className="min-w-0 space-y-1">
                  <p className="m-0 font-bold text-base leading-7">{receiptView.heading}</p>
                  <p className="m-0 text-sm font-medium leading-7">{receiptView.summary}</p>
                  {receiptView.trackingCode && (
                    <p className="m-0 pt-1 text-xs sm:text-sm font-semibold">
                      کد پیگیری:{' '}
                      <bdi dir="ltr" className="font-mono tracking-wider">
                        {receiptView.trackingCode}
                      </bdi>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {(receiptView.show24hNotice || receiptView.showSpamNotice) && (
              <div className="p-4 sm:p-5 rounded-[var(--pnh-radius-md)] border border-[var(--pnh-warning-border)] bg-[var(--pnh-warning-bg)] text-[var(--pnh-warning)] space-y-2.5 text-sm leading-7">
                <div className="flex items-start gap-2.5">
                  <Mail className="w-5 h-5 shrink-0 mt-1" aria-hidden="true" />
                  <div className="min-w-0 space-y-2">
                    {receiptView.show24hNotice && (
                      <p className="m-0 font-semibold">
                        نتیجه تأیید یا رد درخواست شما حداکثر ظرف ۲۴ ساعت کاری از طریق ایمیل ثبت‌شده
                        {receiptView.email ? (
                          <>
                            {' '}
                            (<bdi dir="ltr">{receiptView.email}</bdi>)
                          </>
                        ) : null}{' '}
                        اعلام خواهد شد.
                      </p>
                    )}
                    {receiptView.showSpamNotice && (
                      <p className="m-0 font-medium">
                        لطفاً علاوه بر صندوق ورودی، پوشه <bdi dir="ltr" className="font-bold">SPAM</bdi> (هرزنامه)
                        ایمیل خود را نیز حتماً بررسی کنید.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={dismissReceipt}
                className={action + ' w-full sm:w-auto text-center pnh-focus-ring'}
              >
                متوجه شدم
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-[var(--pnh-text-muted)]">
              {roles[f.role as keyof typeof roles]}
            </p>
            <progress
              className="w-full accent-[var(--pnh-primary-strong)]"
              value={abroad && s > 2 ? s - 1 : s}
              max={abroad ? 3 : 4}
            />
            <h2 className="text-xl font-bold text-[var(--pnh-text)]">
              مرحله {abroad && s > 2 ? s - 1 : s} از {abroad ? 3 : 4} ·{' '}
              {['', 'مشخصات فردی', 'اطلاعات تسویه', 'مدارک حرفه‌ای', 'تکمیل درخواست'][s]}
            </h2>
            {s > 0 && s < 5 && (
              <div className="text-xs text-[var(--pnh-text-muted)] flex flex-wrap items-center justify-between gap-2">
                <p role="status" className="m-0">
                  {hint || 'اطلاعات تا ۲۴ ساعت در همین تب نگه داشته می‌شود.'}
                </p>
                <button
                  type="button"
                  disabled={busy}
                  className="underline cursor-pointer text-[var(--pnh-primary-text)]"
                  onClick={() => {
                    if (confirm('پیش‌نویس این درخواست پاک شود؟')) {
                      clearDraft(draftKey.current);
                      F({});
                      A({});
                      T('');
                      hintSet('');
                      move(-1);
                    }
                  }}
                >
                  پاک کردن پیش‌نویس
                </button>
              </div>
            )}
            <form onSubmit={submit}>
              <fieldset
                disabled={busy}
                className="space-y-4 w-full min-w-0"
                style={{ minInlineSize: 0, margin: 0, padding: 0, maxWidth: '100%', boxSizing: 'border-box' }}
                key={s}
              >
                {s === 1 && (
                  <>
                    {field('first', 'نام')}
                    {field('last', 'نام خانوادگی')}
                    {!uid.current && (
                      <label className="block space-y-1.5 text-sm text-[var(--pnh-text)]">
                        <span className="font-medium">ایمیل</span>
                        <input
                          required
                          type="email"
                          dir="ltr"
                          className={box}
                          maxLength={254}
                          value={f.email || ''}
                          onChange={(e) => set('email', e.target.value.trim())}
                        />
                      </label>
                    )}
                    <button
                      type="button"
                      className={box + ' text-start cursor-pointer'}
                      onClick={() => O(!open)}
                    >
                      {f.birth || 'انتخاب تاریخ تولد شمسی'}
                    </button>
                    {open && (
                      <Calendar
                        choose={(v) => {
                          set('birth', v);
                          O(false);
                        }}
                      />
                    )}
                    {abroad ? (
                      <>
                        {field('whatsapp', 'واتساپ با کد کشور مانند ‎+491234567890', '[+][1-9][0-9]{6,14}')}
                        <p className="text-sm text-[var(--pnh-text-muted)]">
                          مدارک شما را مدیریت به‌صورت دستی بررسی می‌کند.
                        </p>
                      </>
                    ) : (
                      <>
                        {field('mobile', 'موبایل به نام خودتان، ۱۱ رقم', '09[0-9]{9}')}
                        {field('national', 'کد ملی ۱۰ رقمی', '[0-9]{10}')}
                        {upload('تصویر کارت ملی')}
                        <p className="text-sm text-[var(--pnh-text-muted)]">
                          اطلاعات و مدارک شما پس از ثبت درخواست، توسط مدیریت پناه بررسی می‌شود.
                        </p>
                      </>
                    )}
                    {!uid.current && TURNSTILE_SITE_KEY && (
                      <TurnstileBox
                        siteKey={TURNSTILE_SITE_KEY}
                        onToken={setTurnstileToken}
                        resetSignal={turnstileReset}
                      />
                    )}
                  </>
                )}
                {s === 2 && (
                  <>
                    <p className="text-sm text-[var(--pnh-text-muted)]">
                      هر دو باید به نام شما باشند. می‌توانید دو بانک مختلف انتخاب کنید.
                    </p>
                    {field('card', 'شماره کارت ۱۶ رقمی', '[0-9]{16}')}
                    {field('iban', 'شبا با IR و ۲۴ رقم', 'IR[0-9]{24}')}
                  </>
                )}
                {s === 3 && (
                  <>
                    {stage3Docs.map(upload)}
                    {!md && !abroad && (
                      <>
                        {field('member', 'شماره عضویت نظام روان‌شناسی', '[0-9]{1,10}')}
                        {field('license', 'شماره پروانه اشتغال', '[0-9]{1,16}')}
                        <p className="text-xs text-[var(--pnh-text-muted)] leading-6">
                          شماره عضویت و شماره پروانه را مطابق مدارک خود وارد کنید. مدیریت پناه آن‌ها را بررسی می‌کند.
                        </p>
                      </>
                    )}
                    {md && (
                      <p className="text-xs text-[var(--pnh-text-muted)] leading-6">
                        پروانه روان‌پزشکی شما توسط مدیریت پناه به‌صورت دستی بررسی می‌شود.
                      </p>
                    )}
                    {field(
                      'degree',
                      'مدرک',
                      undefined,
                      md ? ['تخصص روان‌پزشکی'] : ['کارشناسی ارشد', 'دکتری', 'پسادکتری'],
                    )}
                    {field('subject', 'رشته و گرایش')}
                    {field('university', 'دانشگاه آخرین مدرک')}
                    {field('years', 'سابقه کار به سال', '[0-9]{1,2}')}
                  </>
                )}
                {s === 4 && (
                  <>
                    {docs.filter((k) => !files[k]).map(upload)}
                    {field('region', abroad ? 'کشور' : 'استان')}
                    {field('city', 'شهر')}
                    {group('specialty', 'زمینه فعالیت', [
                      'کودک',
                      'نوجوان',
                      'بزرگسال',
                      'زوج‌درمانی',
                      'خانواده',
                      'اضطراب',
                      'افسردگی',
                      'اعتیاد',
                      'روان‌پزشکی',
                      'سایر',
                    ])}
                    {group('mode', 'نوع جلسه', ['آنلاین', 'حضوری', 'تلفنی'])}
                    <textarea
                      className={box}
                      required
                      maxLength={300}
                      placeholder="تعرفه، واحد پول و مدت هر جلسه"
                      value={f.fee || ''}
                      onChange={(e) => set('fee', e.target.value)}
                    />
                    <label className="flex items-start gap-2.5 text-sm text-[var(--pnh-text)] cursor-pointer">
                      <input type="checkbox" required className="mt-1.5 shrink-0" />
                      <span>
                        صحت اطلاعات و ارسال مدارک برای بررسی پناه را تأیید می‌کنم.
                      </span>
                    </label>
                  </>
                )}
                <div className="flex flex-wrap gap-3 justify-between items-center pt-2">
                  <button
                    type="button"
                    className="rounded-[var(--pnh-radius-pill)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] text-[var(--pnh-text)] px-4 py-2.5 text-sm font-medium cursor-pointer hover:border-[var(--pnh-primary-strong)]"
                    onClick={() => {
                      move(s === 1 ? -1 : 1);
                    }}
                  >
                    {s === 1 ? 'تغییر مسیر' : 'بازگشت به مرحله ۱ (مشخصات)'}
                  </button>
                  <button type="submit" className={action}>
                    {busy
                      ? 'در حال ثبت…'
                      : s === 4
                        ? 'ثبت درخواست'
                        : 'ادامه'}
                  </button>
                </div>
              </fieldset>
            </form>
          </>
        )}
        {err && (
          <p
            role="alert"
            className="p-3 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-error-border)] bg-[var(--pnh-error-bg)] text-[var(--pnh-error)] text-sm font-medium"
          >
            {err}
          </p>
        )}
      </section>
    </main>
  );
}

