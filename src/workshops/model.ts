import { useState } from 'react';
import { isoDateToJalali } from '../lib/clientProfile';
import { fetchPublicCached, getCachedSync, invalidatePublicCache, setCacheValue } from '../lib/publicCache';

export const base = '/workshops';
export const labels = {
  full_name: 'نام و نام خانوادگی',
  phone: 'شماره همراه',
  email: 'ایمیل',
  province: 'استان',
  city: 'شهر',
};
export type Field = keyof typeof labels;
export type Profile = Partial<Record<Field, string>>;
export const channels = {
  banner: ['ساخت بنر', 50000],
  whatsapp: ['استوری واتساپ', 50000],
  telegram: ['پست تلگرام', 100000],
  ig_story: ['استوری اینستاگرام', 1000000],
  ig_post: ['پست اینستاگرام', 2000000],
  bale: ['پست کانال بله', 100000],
} as const;
export type Channel = keyof typeof channels;
export type Ads = Partial<Record<Channel, number>>;
export const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
export const fa = (n: number) => n.toLocaleString('fa-IR');
export const money = (n: number) => (n ? fa(n) + ' تومان' : 'رایگان');
export const adTotal = (ads: Ads) => keys(ads).reduce((sum, k) => sum + ads[k] * channels[k][1], 0);
export const date = (
  iso: string,
  opts: Intl.DateTimeFormatOptions = { dateStyle: 'long', timeStyle: 'short' },
) => new Date(iso).toLocaleString('fa-IR', { timeZone: 'Asia/Tehran', ...opts });
export const digits = (s: string) => s.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16));
export type Provider = 'zibal' | 'digipay';
export type Order = {
  withdrawn?: string;
  refund?: number;
  id: string;
  fee: number;
  gateway: Provider | null;
  status: 'confirmed' | 'waiting' | 'expired' | 'manual';
  deadline: string;
};
export type Workshop = {
  cancelled?: string;
  reason?: string;
  lessons: number;
  minimum: number;
  changed: boolean;
  id: string;
  name: string;
  title: string;
  description: string;
  online: boolean;
  starts: string;
  minutes: number;
  capacity: number;
  price: number;
  available: number;
  published: boolean;
  mine: boolean;
  location?: string;
  ads?: Ads;
  fulfilled: boolean;
  visits?: boolean;
  fields: Field[];
  profile?: Profile;
  order?: Order;
  roster?: Profile[];
};
export type Home = {
  rate: number;
  events: Workshop[];
  teacher: string | null;
  admin: boolean;
  balance: number;
  application: 'pending' | 'approved' | 'rejected' | null;
};
export type Queue = {
  applications: {
    user_id: string;
    submitted_at: string;
    name: string;
    license: string;
    degree: string;
    identity_path: string;
    degree_path: string;
  }[];
  campaigns: Workshop[];
};
export const demo = import.meta.env.DEV && !!document.querySelector('meta[name=workshop-demo]');
export const role = (demo && sessionStorage.getItem('workshop-role')) || 'teacher';
export async function rpc<T>(action: string, params: Record<string, unknown> = {}): Promise<T> {
  if (demo) {
    const res = await fetch('/__workshops', {
      method: 'POST',
      body: JSON.stringify({ action, params, role }),
    });
    const result = await res.json();
    if (result.error) throw Error(result.error);
    return result.data;
  }
  const { supabase } = await import('../lib/supabase');
  const request = supabase.rpc('workshop_' + action, params);
  const { data, error } = await (['home', 'finance', 'admin'].includes(action) &&
  typeof AbortSignal.timeout === 'function'
    ? request.abortSignal(AbortSignal.timeout(15000))
    : request);
  if (error) throw Error(error.message);
  return data;
}

const authedWorkshopInFlight = new Map<string, Promise<Home>>();

function workshopCacheKey(wid: string | null, userId?: string | null): string {
  return `workshop_home:${userId ? `u:${userId}` : 'anon'}:${wid || ''}`;
}

export function getCachedWorkshopHome(wid: string | null, userId?: string | null): Home | undefined {
  if (demo) return undefined;
  return getCachedSync<Home>(workshopCacheKey(wid, userId));
}

export function invalidateWorkshopHomeCache(): void {
  invalidatePublicCache('workshop_home:');
}

export async function fetchWorkshopHome(
  wid: string | null,
  userId?: string | null,
  forceRefresh = false,
): Promise<Home> {
  if (demo) {
    return rpc<Home>('home', { wid });
  }
  const key = workshopCacheKey(wid, userId);

  if (!userId) {
    return fetchPublicCached<Home>({
      key,
      apiPath: `/api/public/workshops${wid ? `?wid=${encodeURIComponent(wid)}` : ''}`,
      rpcName: 'workshop_home',
      rpcArgs: { wid },
      ttlMs: 60_000,
      forceRefresh,
    });
  }

  if (!forceRefresh) {
    const cached = getCachedSync<Home>(key, 30_000);
    if (cached) return cached;
  }

  const active = authedWorkshopInFlight.get(key);
  if (active) return active;

  const task = rpc<Home>('home', { wid }).then((data) => {
    setCacheValue(key, data);
    return data;
  });
  authedWorkshopInFlight.set(key, task);
  try {
    return await task;
  } finally {
    authedWorkshopInFlight.delete(key);
  }
}
const errors = {
  minimum_invalid: 'حدنصاب نمی‌تواند بیشتر از ظرفیت باشد.',
  bad_iban: 'شماره شبا معتبر نیست.',
  minimum_met: 'حدنصاب کارگاه تأمین شده است.',
  suspended: 'ثبت کارگاه موقتاً محدود است. بخش امور مالی را بررسی کنید.',
  reconcile: 'پیش از لغو، تسویه‌های قبلی باید با پشتیبانی تطبیق داده شوند.',
  unavailable: 'این عملیات در وضعیت فعلی سفارش امکان‌پذیر نیست.',
  forbidden: 'مجوز انجام این عملیات را ندارید.',
  price_limit: 'شهریهٔ هر نفر نمی‌تواند بیشتر از ۲۰۰ میلیون تومان باشد.',
  preview_document: 'در پیش‌نمایش، محتوای فایل‌ها ذخیره نمی‌شود.',
  invalid_event: 'زمان آینده و برای کارگاه آنلاین، لینک معتبر https وارد کنید.',
  quote_changed: 'مبلغ تغییر کرده است. صفحه را تازه کنید.',
  insufficient_visits: 'برای ثبت این کارگاه پنج ویزیت آزاد لازم است.',
  profile_changed: 'اطلاعات حساب یا تعرفه تغییر کرده است. صفحه را تازه کنید.',
  closed: 'زمان ثبت‌نام به پایان رسیده یا کارگاه در دسترس نیست.',
  full: 'ظرفیت کارگاه تکمیل شده است.',
  document_error: 'فایل باید تصویر JPG یا PNG یا سند PDF و حداکثر ۵ مگابایت باشد.',
  payment_error: 'اتصال به درگاه انجام نشد. وضعیت سفارش را در «کارگاه‌های من» بررسی کنید.',
  upload_error: 'بارگذاری مدارک انجام نشد. اتصال و حجم فایل‌ها را بررسی کنید.',
  changed: 'وضعیت درخواست تغییر کرده است. صفحه را تازه کنید.',
};
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(task: () => Promise<void>) {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await task();
    } catch (e) {
      const key = keys(errors).find((k) => String(e).includes(k));
      setError(errors[key] || 'درخواست انجام نشد. ورودی‌ها و اتصال را بررسی و دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}
export async function upload(uid: string, file: File) {
  const ext = new Map([
    ['image/jpeg', 'jpg'],
    ['image/png', 'png'],
    ['application/pdf', 'pdf'],
  ]).get(file.type);
  if (!ext || !file.size || file.size > 5242880) throw Error('document_error');
  const path = uid + '/' + crypto.randomUUID() + '.' + ext;
  if (demo) await rpc('upload', { path });
  else {
    const { supabase } = await import('../lib/supabase');
    const bucket = supabase.storage.from('workshop-documents');
    if ((await bucket.upload(path, file, { upsert: false, cacheControl: '0' })).error)
      throw Error('upload_error');
  }
  return path;
}
export async function download(path: string) {
  if (demo) throw Error('preview_document');
  const { supabase } = await import('../lib/supabase');
  const { data, error } = await supabase.storage.from('workshop-documents').download(path);
  if (error) throw error;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data);
  a.download = 'document.' + path.split('.').pop();
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export async function payment(body: Record<string, unknown>) {
  if (demo) return rpc<Record<Provider, boolean> & { redirectUrl: string }>('payment', body);
  const { supabase } = await import('../lib/supabase');
  const { data, error } = await supabase.functions.invoke('workshop-pay', { body });
  if (error) throw Error('payment_error');
  return data;
}

export type WorkshopDraft = {
  title: string;
  description: string;
  startYear: string;
  startMonth: string;
  startDay: string;
  startTime: string;
  minutes: string;
  lessons: string;
  minimum: string;
  capacity: string;
  price: string;
  online: boolean;
  location: string;
  fields: Field[];
  ads: Ads;
  visits: boolean;
};

const DRAFT_KEY = 'panah:workshop:builder-draft:v1';

export function getTehranJalaliToday(): { jy: number; jm: number; jd: number } {
  const tehranIso = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return isoDateToJalali(tehranIso) || { jy: 1405, jm: 1, jd: 1 };
}

export function isoToTehranJalaliParts(iso: string): {
  startYear: string;
  startMonth: string;
  startDay: string;
  startTime: string;
} | null {
  const d = new Date(iso);
  if (!Number.isFinite(+d)) return null;
  const datePart = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
  const timePart = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tehran',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
    .format(d)
    .replace(/^24:/, '00:');
  const j = isoDateToJalali(datePart);
  if (!j) return null;
  return {
    startYear: String(j.jy),
    startMonth: String(j.jm),
    startDay: String(j.jd),
    startTime: timePart,
  };
}

export function workshopToDraft(w: Workshop): WorkshopDraft {
  const parts = isoToTehranJalaliParts(w.starts);
  return {
    title: w.title,
    description: w.description,
    startYear: parts?.startYear || String(getTehranJalaliToday().jy),
    startMonth: parts?.startMonth || '',
    startDay: parts?.startDay || '',
    startTime: parts?.startTime || '18:00',
    minutes: String(w.minutes),
    lessons: String(w.lessons),
    minimum: String(w.minimum),
    capacity: String(w.capacity),
    price: String(w.price),
    online: w.online,
    location: w.location || '',
    fields: Array.from(new Set<Field>(['full_name', ...w.fields])),
    ads: w.ads ? { ...w.ads } : {},
    visits: Boolean(w.visits),
  };
}

export function saveWorkshopDraft(draft: WorkshopDraft): void {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

export function loadWorkshopDraft(): Partial<WorkshopDraft> | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<WorkshopDraft>) : null;
  } catch {
    return null;
  }
}

export function clearWorkshopDraft(): void {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage errors.
  }
}
