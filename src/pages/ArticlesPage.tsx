import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BadgeCheck, BookOpen, Eye, Heart, LibraryBig, PenLine, Search } from 'lucide-react';
import { applySeo } from '../components/RouteSeo';
import { Badge, Button, Card, Container, EmptyState, Input, Skeleton } from '../ui';
import {
  type ArticleCard,
  type AuthorInfo,
  type Category,
  faDate,
  faNum,
  fetchArticleAuthor,
  fetchArticleCategories,
  fetchArticlesList,
  getCachedArticleAuthor,
  getCachedArticleCategories,
  getCachedArticlesList,
  prefetchArticleData,
} from '../lib/articles';
import { prefetchRoute } from '../lib/routePrefetch';

import { Artwork } from '../articles/Artwork';
import '../styles/article.css';

const SITE = 'https://panahpsych.ir';
const PAGE_SIZE = 12;

export function ArticleCardView({ a }: { a: ArticleCard; key?: React.Key }) {
  const coverIndex = Array.from(a.slug).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const warmArticle = () => {
    prefetchRoute('/articles/_detail');
    prefetchArticleData(a.slug);
  };
  return (
    <Card as="article" padding="none" interactive className="overflow-hidden flex flex-col">
      <Link
        to={`/articles/${encodeURIComponent(a.slug)}`}
        onMouseEnter={warmArticle}
        onFocus={warmArticle}
        onTouchStart={warmArticle}
        className="flex flex-col flex-1"
      >
        {a.cover_url ? (
          <img src={a.cover_url} alt={a.cover_alt || a.title} loading="lazy" decoding="async" className="w-full aspect-[16/9] object-cover" />
        ) : (
          <div className="article-fallback">
            <Artwork motif={(['growth','horizon','bridge','balance'] as const)[coverIndex%4]} palette={(['sage','clay','dusk'] as const)[coverIndex%3]} />
          </div>
        )}
        <div className="p-5 flex flex-col gap-3 flex-1">
          <span className="text-xs font-semibold text-[var(--pnh-primary-text)]">{a.category_name}</span>
          <h2 className="text-lg font-extrabold leading-relaxed text-[var(--pnh-text)]">{a.title}</h2>
          <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed line-clamp-3">{a.excerpt}</p>
          <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-xs text-[var(--pnh-text-muted)]">
            <span className="flex items-center gap-1 min-w-0 truncate">
              {a.author?.name}
              {a.author?.verified && <BadgeCheck className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-label="متخصص تأییدشده" />}
            </span>
            <span className="flex items-center gap-3 shrink-0">
              <span>{faNum(a.reading_minutes)} دقیقه</span>
              <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" aria-hidden="true" />{faNum(a.views)}</span>
              <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" aria-hidden="true" />{faNum(a.likes)}</span>
            </span>
          </div>
        </div>
      </Link>
    </Card>
  );
}

/** /articles, /articles/category/:category and /articles/author/:author */
export function ArticlesPage() {
  const { category = '', author = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const tag = params.get('tag') || '';
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage>0 ? requestedPage-1 : 0;
  const queryObj = { category, tag, q, author, page, size: PAGE_SIZE } as const;
  const [cats, setCats] = useState<Category[]>(() => getCachedArticleCategories() ?? []);
  const [data, setData] = useState<{ count: number; rows: ArticleCard[] } | null>(
    () => getCachedArticlesList(queryObj) ?? null,
  );
  const [profile, setProfile] = useState<(AuthorInfo & { articles_count: number; total_views: number }) | null>(
    () => (author ? (getCachedArticleAuthor(author) ?? null) : null),
  );
  const [error, setError] = useState(false);
  const [term, setTerm] = useState(q);
  const [retry, setRetry] = useState(0);
  useEffect(() => { setTerm(q); }, [q]);

  useEffect(() => {
    let active = true;
    fetchArticleCategories().then((list) => { if (active) setCats(list); }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!author) { setProfile(null); return; }
    let active = true;
    const cached = getCachedArticleAuthor(author);
    if (cached) setProfile(cached);
    fetchArticleAuthor(author).then((p) => { if (active) setProfile(p); }).catch(() => { if (active) setProfile(null); });
    return () => { active = false; };
  }, [author]);
  useEffect(() => {
    let active = true;
    const cached = getCachedArticlesList({ category, tag, q, author, page, size: PAGE_SIZE });
    setData(cached ?? null);
    setError(false);
    fetchArticlesList({ category, tag, q, author, page, size: PAGE_SIZE })
      .then((res) => { if (active) setData(res); })
      .catch((err) => {
        if (!active) return;
        if (String(err?.message || '').includes('schema cache') || String(err?.message || '').includes('Could not find the function')) {
          setData({ count: 0, rows: [] });
        } else if (!cached) {
          setError(true);
        }
      });
    return () => { active = false; };
  }, [category, tag, q, author, page, retry]);

  const cat = cats.find((c) => c.slug === category);
  useEffect(() => {
    const path = author ? `/articles/author/${author}` : category ? `/articles/category/${category}` : '/articles';
    const title = author ? `مقالات ${profile?.name || ''} | پناه` : cat ? `مقالات ${cat.name} | پناه` : 'مقالات روانشناسی و سلامت روان | پناه';
    const description = author ? (profile?.bio || `مقالات منتشرشده ${profile?.name || ''} در پناه`) : cat?.description
      ? `${cat.description} — مقالات علمی و بررسی‌شده در پناه.` : 'مقالات بررسی‌شدهٔ روانشناسی دربارهٔ سلامت روان، روابط، خانواده و خودشناسی را بخوانید و با نویسندگان و متخصصان پناه گفت‌وگو کنید.';
    applySeo({
      title, description, canonicalPath: path + (page ? `?page=${page + 1}` : ''),
      noindex: !!q || !!tag || (!!author && !profile),
      breadcrumbName: author ? profile?.name : cat?.name || 'مقالات روانشناسی',
      parentBreadcrumb: author || category ? { name: 'مقالات روانشناسی', path: '/articles' } : undefined,
    }, undefined, author && profile ? {
      '@context': 'https://schema.org', '@type': 'ProfilePage',
      mainEntity: { '@type': 'Person', name: profile.name, description: profile.bio, url: `${SITE}/articles/author/${author}`, ...(profile.avatar_url ? { image: profile.avatar_url } : {}) },
    } : {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: SITE + path,
      mainEntity: { '@type': 'ItemList', itemListElement: (data?.rows || []).map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/articles/${encodeURIComponent(a.slug)}` })) },
    });
  }, [author, category, cat, profile, q, tag, page, data]);

  const pages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;
  const go = (n: number) => { const p = new URLSearchParams(params); if (n) p.set('page', String(n + 1)); else p.delete('page'); setParams(p); window.scrollTo({ top: 0 }); };

  return (
    <>
      <main className="flex-1 pt-[120px] pb-16">
        <Container>
          {author && profile ? (
            <Card variant="glass" padding="lg" className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-start mb-8">
              {profile.avatar_url && <img src={profile.avatar_url} alt={profile.name} className="w-24 h-24 rounded-full object-cover" />}
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2 justify-center sm:justify-start">
                  {profile.name}
                  {profile.verified && <Badge tone="success"><BadgeCheck className="w-4 h-4" aria-hidden="true" />متخصص تأییدشده پناه</Badge>}
                </h1>
                {profile.credentials && <p className="text-sm font-semibold text-[var(--pnh-primary-text)]">{profile.credentials}</p>}
                {profile.bio && <p className="text-[var(--pnh-text-muted)] leading-relaxed whitespace-pre-line">{profile.bio}</p>}
                <p className="text-xs text-[var(--pnh-text-muted)]">{faNum(profile.articles_count)} مقاله · {faNum(profile.total_views)} بازدید</p>
              </div>
            </Card>
          ) : (
            <header className="journal-intro">
              <div className="space-y-3">
                <nav aria-label="مسیر" className="text-xs text-[var(--pnh-text-muted)]">
                  <Link to="/">پناه</Link> / {cat ? <><Link to="/articles">مقالات</Link> / {cat.name}</> : 'مقالات'}
                </nav>
                <h1 className="text-3xl sm:text-4xl font-black text-[var(--pnh-text)]">{cat ? `مقالات ${cat.name}` : 'مقالات روانشناسی'}</h1>
                <p className="text-[var(--pnh-text-muted)] max-w-2xl leading-relaxed">
                  {cat?.description || 'دربارهٔ سلامت روان بخوانید، از متخصصان بپرسید و یافته‌های خود را بنویسید. همه می‌توانند رایگان بنویسند. مقاله‌ها پس از بررسی علمی و اخلاقی برای همه در دسترس‌اند.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button as={Link} to="/articles/write"><PenLine size={18} aria-hidden="true" />نوشتن مقاله</Button>
                  <Button as={Link} to="/articles/mine" variant="secondary"><LibraryBig size={18} aria-hidden="true"/>مقالات من</Button>
                </div>
              </div>
              <img src="/articles-garden.avif" alt="" width="560" height="374" decoding="async" fetchPriority="high"/>
            </header>
          )}

          <form role="search" className="flex gap-2 mb-5" onSubmit={(e) => { e.preventDefault(); const p = new URLSearchParams(params); p.delete('page'); if (term.trim()) p.set('q', term.trim()); else p.delete('q'); setParams(p); }}>
            <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="جستجو در مقالات…" aria-label="جستجو در مقالات" maxLength={100} />
            <Button type="submit" variant="secondary" aria-label="جستجو"><Search className="w-4 h-4" aria-hidden="true" /></Button>
          </form>

          {!author && cats.length > 0 && (
            <nav aria-label="دسته‌بندی‌ها" className="journal-topics">
              <Link to="/articles" aria-current={!category?'page':undefined}>همه</Link>
              {cats.filter((c) => c.count > 0 || c.slug === category).map((c) => (
                <Link key={c.slug} to={`/articles/category/${c.slug}`} aria-current={c.slug===category?'page':undefined}>{c.name} ({faNum(c.count)})</Link>
              ))}
            </nav>
          )}
          {tag && <p className="mb-4 text-sm">برچسب: <Badge tone="info">#{tag}</Badge> <Link to="/articles" className="underline ms-2">حذف فیلتر</Link></p>}

          {error ? (
            <EmptyState title="بارگذاری مقالات ممکن نشد" description="اتصال اینترنت را بررسی کنید و دوباره تلاش کنید." action={<Button onClick={() => setRetry(n=>n+1)}>تلاش مجدد</Button>} />
          ) : !data ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{Array.from({ length: 6 }, (_, i) => <div key={i}><Skeleton className="h-80" /></div>)}</div>
          ) : data.rows.length === 0 ? (
            <EmptyState icon={<BookOpen className="w-6 h-6" />} title={q ? 'مقاله‌ای با این عبارت پیدا نشد' : 'هنوز مقاله‌ای اینجا منتشر نشده است'}
              description={q||tag?'عبارت دیگری جست‌وجو کنید یا فیلترها را بردارید.':'با یک پرسش روشن شروع کنید. دستیار پناه در نگارش، سئو و تصویرسازی همراهتان است.'}
              action={q||tag?<Button as={Link} to="/articles">نمایش همهٔ مقالات</Button>:<Button as={Link} to="/articles/write">نوشتن مقاله</Button>} />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{data.rows.map((a) => <ArticleCardView key={a.slug} a={a} />)}</div>
          )}

          {pages > 1 && (
            <nav aria-label="صفحه‌بندی" className="flex justify-center items-center gap-3 mt-10">
              <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => go(page - 1)}>قبلی</Button>
              <span className="text-sm text-[var(--pnh-text-muted)]">صفحه {faNum(page + 1)} از {faNum(pages)}</span>
              <Button variant="secondary" size="sm" disabled={page + 1 >= pages} onClick={() => go(page + 1)}>بعدی</Button>
            </nav>
          )}
        </Container>
      </main>
    </>
  );
}

export { faDate };
