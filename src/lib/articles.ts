// Articles data layer: thin wrappers over the Supabase RPCs in 20261219150000_articles.sql
// with Cloudflare Edge-cached public reads, client SWR caching, and client-side image compression.
import { fetchPublicCached, getCachedSync, invalidatePublicCache, setCacheValue } from './publicCache';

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

export interface ArticlesListQuery {
  category?: string;
  tag?: string;
  q?: string;
  author?: string;
  sort?: 'new' | 'relevance';
  page?: number;
  size?: number;
}

export function articlesListKey(q: ArticlesListQuery = {}): string {
  const sort = q.sort || (q.q ? 'relevance' : 'new');
  return `articles_list:${q.category || ''}:${q.tag || ''}:${q.q || ''}:${q.author || ''}:${sort}:${q.page || 0}:${q.size || 12}`;
}

export function getCachedArticleCategories(): Category[] | undefined {
  return getCachedSync<Category[]>('article_categories', undefined, true);
}

export function fetchArticleCategories(forceRefresh = false): Promise<Category[]> {
  return fetchPublicCached<Category[]>({
    key: 'article_categories',
    apiPath: '/api/public/articles/categories',
    rpcName: 'article_categories_list',
    rpcArgs: {},
    ttlMs: 5 * 60_000,
    persistSession: true,
    forceRefresh,
  });
}

export function getCachedArticlesList(q: ArticlesListQuery = {}): { count: number; rows: ArticleCard[] } | undefined {
  return getCachedSync<{ count: number; rows: ArticleCard[] }>(articlesListKey(q));
}

export function fetchArticlesList(q: ArticlesListQuery = {}, forceRefresh = false): Promise<{ count: number; rows: ArticleCard[] }> {
  const sort = q.sort || (q.q ? 'relevance' : 'new');
  const page = q.page || 0;
  const size = q.size || 12;
  const params = new URLSearchParams({
    category: q.category || '',
    tag: q.tag || '',
    q: q.q || '',
    author: q.author || '',
    sort,
    page: String(page),
    size: String(size),
  });
  return fetchPublicCached<{ count: number; rows: ArticleCard[] }>({
    key: articlesListKey({ ...q, sort, page, size }),
    apiPath: `/api/public/articles?${params.toString()}`,
    rpcName: 'articles_list',
    rpcArgs: {
      p_category: q.category || null,
      p_tag: q.tag || null,
      p_q: q.q || null,
      p_author: q.author || null,
      p_sort: sort,
      p_page: page,
      p_size: size,
    },
    ttlMs: q.q ? 30_000 : 120_000,
    forceRefresh,
  });
}

export function getCachedArticleAuthor(slug: string): (AuthorInfo & { articles_count: number; total_views: number }) | undefined {
  return getCachedSync<AuthorInfo & { articles_count: number; total_views: number }>(`article_author:${slug}`);
}

export function fetchArticleAuthor(slug: string): Promise<(AuthorInfo & { articles_count: number; total_views: number }) | null> {
  return fetchPublicCached<(AuthorInfo & { articles_count: number; total_views: number }) | null>({
    key: `article_author:${slug}`,
    apiPath: `/api/public/articles/author?slug=${encodeURIComponent(slug)}`,
    rpcName: 'article_author_public',
    rpcArgs: { p_slug: slug },
    ttlMs: 5 * 60_000,
  });
}

export function getCachedArticlePublic(slug: string): ArticleFull | null | undefined {
  return getCachedSync<ArticleFull | null>(`article_public:${slug}`);
}

export function fetchArticlePublic(slug: string, forceRefresh = false): Promise<ArticleFull | null> {
  return fetchPublicCached<ArticleFull | null>({
    key: `article_public:${slug}`,
    apiPath: `/api/public/articles/item?slug=${encodeURIComponent(slug)}`,
    rpcName: 'article_public',
    rpcArgs: { p_slug: slug },
    ttlMs: 180_000,
    forceRefresh,
  });
}

export function updateCachedArticlePublic(slug: string, article: ArticleFull | null): void {
  setCacheValue(`article_public:${slug}`, article);
}

export function invalidateArticlesCache(): void {
  invalidatePublicCache('articles_list:');
  invalidatePublicCache('article_public:');
  invalidatePublicCache('article_categories');
}

export function prefetchArticlesData(): void {
  void fetchArticleCategories().catch(() => {});
  void fetchArticlesList({ page: 0, size: 12 }).catch(() => {});
}

export function prefetchArticleData(slug: string): void {
  if (!slug) return;
  void fetchArticlePublic(slug).catch(() => {});
}

export async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { supabase } = await import('./supabase');
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

/** Fire-and-forget AI review; failures leave the item in the owner's manual queue. */
export async function aiReview(mode: 'article' | 'comment' | 'assist', id: string, selection?: string) {
  const { supabase } = await import('./supabase');
  const { data, error } = await supabase.functions.invoke('article-review', { body: { mode, id, selection } });
  if (mode === 'assist' && error?.context?.status === 429) throw new Error('quota_exceeded');
  if (error) throw error;
  return data;
}

async function optimizeRasterImage(file: File): Promise<{ blob: Blob; contentType: string; ext: string }> {
  // Skip small images or AVIF (already highly compressed)
  if (file.size <= 200 * 1024 || file.type === 'image/avif' || typeof createImageBitmap !== 'function') {
    const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
    return { blob: file, contentType: file.type, ext };
  }
  try {
    const bitmap = await createImageBitmap(file);
    try {
      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no_ctx');
      ctx.drawImage(bitmap, 0, 0, width, height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.84));
      if (blob && blob.size > 0 && blob.size < file.size) {
        return { blob, contentType: 'image/webp', ext: 'webp' };
      }
    } finally {
      bitmap.close();
    }
  } catch {
    // Fall back to original file
  }
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
  return { blob: file, contentType: file.type, ext };
}

export async function uploadArticleImage(file: File, userId: string) {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new Error('image_type');
  if (file.size > 3 * 1024 * 1024) throw new Error('image_size');
  const optimized = await optimizeRasterImage(file);
  const { supabase } = await import('./supabase');
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${optimized.ext}`;
  const { error } = await supabase.storage.from('article-images').upload(path, optimized.blob, {
    contentType: optimized.contentType,
    cacheControl: '31536000',
  });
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
  ai_not_configured: 'دستیار هنوز فعال نشده است. می‌توانید از ابزارهای دستی استفاده کنید.',
  ai_failed: 'دریافت پیشنهاد ممکن نشد. متن شما تغییری نکرد. دوباره تلاش کنید.',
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
