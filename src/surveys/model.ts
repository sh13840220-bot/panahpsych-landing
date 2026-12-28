import { fetchPublicCached, getCachedSync, invalidatePublicCache, setCacheValue } from '../lib/publicCache';

export const topics = {
  sleep: 'خواب و استراحت',
  education: 'تحصیل و یادگیری',
  relationships: 'روابط بین‌فردی',
  health: 'سلامت روان',
  work: 'کار و شغل',
  lifestyle: 'سبک زندگی',
  other: 'سایر',
};
export type Question = { text: string; kind: 'scale' | 'choice' | 'text'; options?: string[] };
export type Draft = {
  title: string;
  category: keyof typeof topics;
  description: string;
  target: number;
  questions: Question[];
};
export type Survey = Draft & {
  id: string;
  count: number;
  mine: boolean;
  answered: boolean;
  received: number;
  reward: number;
  fee: number | null;
  published_at: string | null;
};
export type Rates = {
  unit_toman: number;
  coins_per_question: number;
  discount_toman: number;
  discount_coins: number;
};
export type Home = {
  rates: Rates;
  balance: number;
  surveys: Survey[];
  history: { coins: number; title: string; at: string }[];
};
export const fa = (n: number) => n.toLocaleString('fa-IR');
export const demo = import.meta.env.DEV && !!document.querySelector('meta[name=survey-demo]');
export const role =
  demo && sessionStorage.getItem('survey-role') === 'participant' ? 'participant' : 'researcher';
export const scale = ['کاملاً مخالفم', 'مخالفم', 'نظری ندارم', 'موافقم', 'کاملاً موافقم'];
export const duration = (s: Survey) => Math.ceil(s.count / 3);
export const base = '/surveys';
export const login = (path: string) => '/auth-soon?mode=login&redirect=' + encodeURIComponent(path);
export function formatError(e: unknown) {
  const message = e instanceof Error ? e.message : '';
  const errors = {
    survey_closed: 'ظرفیت این پرسشنامه تکمیل شده است.',
    already_answered: 'پاسخ شما قبلاً ثبت شده است.',
    own_survey: 'نمی‌توانید به پرسشنامهٔ خودتان پاسخ بدهید.',
    quote_changed: 'تعرفه تغییر کرده یا مبلغ از سقف مجاز بیشتر است. صفحه را تازه کنید.',
    invalid_options: 'گزینه‌ها باید متفاوت و غیرخالی باشند.',
    invalid_question: 'متن و نوع هر سؤال را بررسی کنید.',
    invalid_answer: 'پاسخ‌های خود را بررسی کنید.',
    payment_failed:
      'اتصال به درگاه انجام نشد. پرسشنامه ذخیره شده است. از بخش «پرسشنامه‌های من» دوباره تلاش کنید.',
  };
  return (
    Object.entries(errors).find(([key]) => message.includes(key))?.[1] ||
    'درخواست انجام نشد. اتصال و وضعیت ورود به حساب را بررسی و دوباره تلاش کنید.'
  );
}

export async function rpc<T>(name: string, params: Record<string, unknown>): Promise<T> {
  if (demo) {
    const res = await fetch('/__survey', { method: 'POST', body: JSON.stringify({ name, params, role }) });
    const result = await res.json();
    if (result.error) throw Error(result.error);
    return result.data;
  }
  const { supabase } = await import('../lib/supabase');
  const { data, error } = await supabase.rpc(name, params);
  if (error) throw Error(error.message);
  return data;
}

const authedSurveyInFlight = new Map<string, Promise<Home>>();

function surveyCacheKey(sid: string | null, userId?: string | null): string {
  return `survey_home:${userId ? `u:${userId}` : 'anon'}:${sid || ''}`;
}

export function getCachedSurveyHome(sid: string | null, userId?: string | null): Home | undefined {
  if (demo) return undefined;
  return getCachedSync<Home>(surveyCacheKey(sid, userId));
}

export function invalidateSurveyHomeCache(): void {
  invalidatePublicCache('survey_home:');
}

export function prefetchPublicSurveys(): void {
  if (demo) return;
  void fetchSurveyHome(null, null).catch(() => {});
}

export async function fetchSurveyHome(
  sid: string | null,
  userId?: string | null,
  forceRefresh = false,
): Promise<Home> {
  if (demo) {
    return rpc<Home>('survey_home', { sid });
  }
  const key = surveyCacheKey(sid, userId);

  if (!userId) {
    return fetchPublicCached<Home>({
      key,
      apiPath: `/api/public/surveys${sid ? `?sid=${encodeURIComponent(sid)}` : ''}`,
      rpcName: 'survey_home',
      rpcArgs: { sid },
      ttlMs: 60_000,
      forceRefresh,
    });
  }

  if (!forceRefresh) {
    const cached = getCachedSync<Home>(key, 30_000);
    if (cached) return cached;
  }

  const active = authedSurveyInFlight.get(key);
  if (active) return active;

  const task = rpc<Home>('survey_home', { sid }).then((data) => {
    setCacheValue(key, data);
    return data;
  });
  authedSurveyInFlight.set(key, task);
  try {
    return await task;
  } finally {
    authedSurveyInFlight.delete(key);
  }
}

export async function pay(sid: string) {
  if (demo) {
    await rpc('pay', { sid });
    window.location.assign(base + '/' + sid + '?payment=confirmed');
    return;
  }
  const { supabase } = await import('../lib/supabase');
  const { data, error } = await supabase.functions.invoke('zibal', { body: { surveyId: sid } });
  if (error || !/^https:\/\/gateway\.zibal\.ir\/start\/\d+$/.test(data?.redirectUrl))
    throw Error('payment_failed');
  window.location.assign(data.redirectUrl);
}

export function exportAnswers(s: Survey, rows: string[][]) {
  const csv = [
    s.questions.map((q) => q.text),
    ...rows.map((row) => row.map((a, i) => (s.questions[i].kind === 'scale' ? scale[Number(a) - 1] : a))),
  ]
    .map((row) =>
      row
        .map((cell) => {
          const value = /^[\s\u0000-\u001f]*[=+@-]/.test(cell) ? "'" + cell : cell;
          return '"' + value.replaceAll('"', '""') + '"';
        })
        .join(','),
    )
    .join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'survey-' + s.id + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
