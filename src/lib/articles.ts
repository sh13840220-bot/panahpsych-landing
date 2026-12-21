// Articles data layer: thin wrappers over the Supabase RPCs in 20261219150000_articles.sql.
import { supabase } from './supabase';

export interface AuthorInfo { slug: string; name: string; bio?: string; credentials?: string; avatar_url?: string | null; verified: boolean }
export interface ArticleCard {
  slug: string; title: string; excerpt: string; cover_url: string | null; cover_alt: string;
  category: string; category_name: string; tags: string[]; reading_minutes: number;
  published_at: string; updated_at: string; views: number; likes: number; author: AuthorInfo;
}
export interface Ref { title: string; authors?: string; year?: string; source?: string; doi?: string; url?: string }
export interface Comment { id: string; parent_id: string | null; body: string; created_at: string; status: string; mine: boolean; author_name: string; is_author: boolean; verified: boolean }
export interface ArticleFull extends ArticleCard {
  body: string; refs: Ref[]; seo_title: string; meta_description: string; focus_keyword: string;
  word_count: number; crisis: boolean; reviewed_at: string; is_mine: boolean; liked: boolean;
  comments: Comment[]; related: ArticleCard[];
}
export interface Category { slug: string; name: string; description: string; count: number }

export async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

/** Fire-and-forget AI review; failures leave the item in the owner's manual queue. */
export async function aiReview(mode: 'article' | 'comment' | 'assist', id: string) {
  const { data, error } = await supabase.functions.invoke('article-review', { body: { mode, id } });
  if (error) throw error;
  return data;
}

export async function uploadArticleImage(file: File, userId: string) {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new Error('image_type');
  if (file.size > 3 * 1024 * 1024) throw new Error('image_size');
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('article-images').upload(path, file, { contentType: file.type, cacheControl: '31536000' });
  if (error) throw new Error(error.message);
  return supabase.storage.from('article-images').getPublicUrl(path).data.publicUrl;
}

const ERRORS: Record<string, string> = {
  unauthorized: 'برای این کار باید وارد حساب کاربری شوید.',
  banned: 'امکان انتشار برای حساب شما غیرفعال شده است. با پشتیبانی تماس بگیرید.',
  locked: 'مقاله در حال بررسی است و تا پایان بررسی قابل ویرایش نیست. می‌توانید آن را از بررسی خارج کنید.',
  title_short: 'عنوان باید حداقل ۱۰ نویسه باشد.',
  excerpt_short: 'خلاصه مقاله باید حداقل ۵۰ نویسه باشد.',
  category_required: 'دسته‌بندی مقاله را انتخاب کنید.',
  too_short: 'متن مقاله باید حداقل ۳۰۰ کلمه باشد.',
  refs_required: 'حداقل یک منبع علمی معتبر اضافه کنید.',
  cover_alt_required: 'برای تصویر کاور یک توضیح کوتاه (متن جایگزین) بنویسید.',
  rate_limited: 'تعداد ارسال‌ها در ۲۴ ساعت گذشته به سقف رسیده است. کمی بعد دوباره تلاش کنید.',
  duplicate_content: 'متنی مشابه این مقاله قبلاً در پناه ثبت شده است.',
  too_many_drafts: 'تعداد پیش‌نویس‌های شما به سقف ۳۰ رسیده است.',
  invalid_cover: 'تصویر کاور نامعتبر است؛ دوباره بارگذاری کنید.',
  invalid_avatar: 'تصویر پروفایل نامعتبر است؛ دوباره بارگذاری کنید.',
  invalid_name: 'نام نمایشی باید حداقل ۲ نویسه باشد.',
  invalid_state: 'این کار در وضعیت فعلی مقاله ممکن نیست.',
  invalid_body: 'متن نظر باید بین ۲ تا ۱۵۰۰ نویسه باشد.',
  content_too_large: 'متن مقاله بیش از حد طولانی است.',
  image_type: 'فقط تصاویر JPG، PNG، WebP یا AVIF مجاز است.',
  image_size: 'حجم تصویر باید کمتر از ۳ مگابایت باشد.',
  quota_exceeded: 'سهمیه روزانه دستیار هوشمند تمام شده است.',
  not_found: 'مورد درخواستی پیدا نشد.',
};
export const errorText = (e: unknown) => {
  const msg = e instanceof Error ? e.message : String(e);
  const key = Object.keys(ERRORS).find((k) => msg.includes(k));
  return key ? ERRORS[key] : 'خطایی رخ داد. لطفاً دوباره تلاش کنید.';
};

export const faDate = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso)) : '';
export const faNum = (n: number) => new Intl.NumberFormat('fa-IR').format(n || 0);

/** Contextual next step per category: a related test or booking. */
export const CATEGORY_CTA: Record<string, { to: string; label: string }> = {
  anxiety: { to: '/assessments/gad-7', label: 'تست اضطراب GAD-7' },
  depression: { to: '/assessments/bdi-ii', label: 'تست افسردگی بک' },
  'self-growth': { to: '/assessments/mbti', label: 'تست شخصیت MBTI' },
  disorders: { to: '/assessments/scl-90', label: 'تست سلامت روان SCL-90' },
  work: { to: '/assessments/dass-21', label: 'تست DASS-21' },
};

export const STATUS_LABEL: Record<string, { text: string; tone: 'neutral' | 'pending' | 'info' | 'warning' | 'error' | 'success' }> = {
  draft: { text: 'پیش‌نویس', tone: 'neutral' },
  submitted: { text: 'در صف بررسی هوشمند', tone: 'pending' },
  in_review: { text: 'در انتظار تأیید تحریریه', tone: 'info' },
  changes_requested: { text: 'نیازمند اصلاح', tone: 'warning' },
  rejected: { text: 'رد شده', tone: 'error' },
  published: { text: 'منتشر شده', tone: 'success' },
};
