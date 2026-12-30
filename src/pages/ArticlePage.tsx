import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, CalendarDays, Clock, Heart, LifeBuoy, MessageCircle, PenLine, Share2, ShieldCheck, Trash2 } from 'lucide-react';
import { applySeo } from '../components/RouteSeo';
import { useAuth } from '../context/AuthContext';
import { Alert, Badge, Button, Card, Container, EmptyState, Skeleton, Textarea } from '../ui';
import {
  aiReview,
  type ArticleFull,
  CATEGORY_CTA,
  errorText,
  faDate,
  faNum,
  fetchArticlePublic,
  getCachedArticlePublic,
  rpc,
  updateCachedArticlePublic,
} from '../lib/articles';
import { renderMarkdown } from '../lib/markdown';
import { ArticleCardView } from './ArticlesPage';
import '../styles/article.css';

const SITE = 'https://panahpsych.ir';

export function ArticlePage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [a, setA] = useState<ArticleFull | null | undefined>(() => getCachedArticlePublic(slug));
  const [comment, setComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadAuthed = async () => {
    const fresh = await rpc<ArticleFull | null>('article_public', { p_slug: slug });
    setA(fresh);
    return fresh;
  };
  const load = () => (user ? loadAuthed() : fetchArticlePublic(slug, true).then(setA)).catch(() => setA(null));

  useEffect(() => {
    let active = true;
    const cached = getCachedArticlePublic(slug);
    if (cached !== undefined) setA(cached);
    else setA(undefined);

    // Public Edge-cached fetch renders almost instantaneously; logged-in users silently hydrate personalized state.
    if (user) {
      if (cached === undefined) {
        fetchArticlePublic(slug).then((pub) => { if (active && pub !== undefined) setA((prev) => prev ?? pub); }).catch(() => {});
      }
      rpc<ArticleFull | null>('article_public', { p_slug: slug })
        .then((fresh) => { if (active) setA(fresh); })
        .catch(() => { if (active && cached === undefined) setA(null); });
    } else {
      fetchArticlePublic(slug)
        .then((pub) => { if (active) setA(pub); })
        .catch(() => { if (active && cached === undefined) setA(null); });
    }
    return () => { active = false; };
  }, [slug, user?.id]);

  useEffect(() => {
    if (!slug) return;
    const timer = window.setTimeout(() => {
      // Use same-origin Cloudflare Worker endpoint so guest article reads never download supabase-vendor (212KB)
      // or stall on cross-origin CORS preflights over weak connections / VPNs.
      fetch('/api/public/articles/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
        credentials: 'omit',
        keepalive: true,
      }).catch(() => {});
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [slug]);

  const rendered = useMemo(() => renderMarkdown(a?.body || ''), [a?.body]);
  const url = `${SITE}/articles/${encodeURIComponent(slug)}`;

  useEffect(() => {
    if (a === undefined) return;
    if (!a) { applySeo({ title: 'مقاله پیدا نشد | پناه', description: 'این مقاله وجود ندارد یا منتشر نشده است.', canonicalPath: '/articles', noindex: true }); return; }
    applySeo({
      title: `${a.seo_title || a.title} | پناه`,
      description: a.meta_description || a.excerpt,
      imageAlt: a.cover_alt || a.title,
      canonicalPath: `/articles/${encodeURIComponent(a.slug)}`,
      breadcrumbName: a.title,
      parentBreadcrumb: { name: 'مقالات روانشناسی', path: '/articles' },
    }, a.cover_url || undefined, {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: a.title, description: a.meta_description || a.excerpt,
      mainEntityOfPage: url, url, datePublished: a.published_at, dateModified: a.updated_at, inLanguage: 'fa-IR',
      wordCount: a.word_count, articleSection: a.category_name, keywords: a.tags.join('، '),
      ...(a.cover_url ? { image: [a.cover_url] } : {}),
      author: { '@type': 'Person', name: a.author.name, url: `${SITE}/articles/author/${encodeURIComponent(a.author.slug)}`, ...(a.author.credentials ? { jobTitle: a.author.credentials } : {}) },
      publisher: { '@type': 'Organization', name: 'پناه', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/logo.webp` } },
      citation: a.refs.map((r) => r.url || r.title),
    });
  }, [a, url]);

  const requireLogin = () => { navigate(`/auth-soon?redirect=${encodeURIComponent(`/articles/${slug}`)}`); };

  const like = async () => {
    if (!user) return requireLogin();
    try {
      const r = await rpc<{ liked: boolean; likes: number }>('article_like_toggle', { p_slug: slug });
      setA((x) => {
        const next = x ? { ...x, ...r } : x;
        if (next) updateCachedArticlePublic(slug, next);
        return next;
      });
    }
    catch (e) { setMsg({ tone: 'error', text: errorText(e) }); }
  };
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: a?.title, url }); else { await navigator.clipboard.writeText(url); setMsg({ tone: 'success', text: 'پیوند مقاله کپی شد.' }); } } catch { /* cancelled */ }
  };
  const sendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return requireLogin();
    setBusy(true); setMsg(null);
    try {
      const r = await rpc<{ id: string }>('article_comment_add', { p_slug: slug, p_body: comment, p_parent: replyTo });
      setComment(''); setReplyTo(null);
      const ai = await aiReview('comment', r.id).catch(() => null);
      setMsg(ai?.status === 'approved' ? { tone: 'success', text: 'نظر شما منتشر شد.' } : ai?.status === 'rejected'
        ? { tone: 'error', text: 'نظر شما با قوانین انتشار پناه مطابقت نداشت.' } : { tone: 'info', text: 'نظر شما ثبت شد و پس از بررسی نمایش داده می‌شود.' });
      await load();
    } catch (err) { setMsg({ tone: 'error', text: errorText(err) }); }
    setBusy(false);
  };
  const delComment = async (id: string) => { try { await rpc('article_comment_delete', { p_id: id }); await load(); } catch (e) { setMsg({ tone: 'error', text: errorText(e) }); } };

  if (a === undefined) return <main className="flex-1 pt-[120px] pb-16"><Container size="md"><Skeleton className="h-10 w-3/4 mb-4" /><Skeleton className="h-72 mb-4" /><Skeleton className="h-96" /></Container></main>;
  if (!a) return (
    <main className="flex-1 pt-[120px] pb-16"><Container size="sm">
      <EmptyState title="مقاله پیدا نشد" description="این مقاله وجود ندارد یا هنوز منتشر نشده است." action={<Button as={Link} to="/articles">مشاهده همه مقالات</Button>} />
    </Container></main>
  );

  const cta = CATEGORY_CTA[a.category];
  const roots = a.comments.filter((c) => !c.parent_id);

  return (
    <>
      <main className="flex-1 pt-[120px] pb-16">
        <Container size="md">
          <article>
            <nav aria-label="مسیر" className="text-xs text-[var(--pnh-text-muted)] mb-4">
              <Link to="/">پناه</Link> / <Link to="/articles">مقالات</Link> / <Link to={`/articles/category/${a.category}`}>{a.category_name}</Link>
            </nav>
            <h1 className="text-3xl sm:text-4xl font-black leading-[1.6] text-[var(--pnh-text)]">{a.title}</h1>
            <p className="mt-4 text-lg text-[var(--pnh-text-muted)] leading-relaxed">{a.excerpt}</p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--pnh-text-muted)]">
              <Link to={`/articles/author/${encodeURIComponent(a.author.slug)}`} className="flex items-center gap-2 font-semibold text-[var(--pnh-text)]">
                {a.author.avatar_url && <img src={a.author.avatar_url} alt="" className="w-9 h-9 rounded-full object-cover" />}
                {a.author.name}
                {a.author.verified && <BadgeCheck className="w-4 h-4 text-[var(--pnh-primary-text)]" aria-label="متخصص تأییدشده پناه" />}
              </Link>
              <span className="flex items-center gap-1"><CalendarDays className="w-4 h-4" aria-hidden="true" /><time dateTime={a.published_at}>{faDate(a.published_at)}</time></span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" aria-hidden="true" />{faNum(a.reading_minutes)} دقیقه مطالعه</span>
              <Badge tone="success"><ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />بررسی‌شده در پناه</Badge>
            </div>

            {a.cover_url && <img src={a.cover_url} alt={a.cover_alt || a.title} className="mt-8 w-full rounded-[var(--pnh-radius-lg)] aspect-[16/9] object-cover" fetchPriority="high" />}

            {a.crisis && (
              <Alert tone="warning" className="mt-8" title="اگر در بحران هستید، تنها نیستید">
                <LifeBuoy className="inline w-4 h-4 me-1" aria-hidden="true" />
                در صورت داشتن افکار آسیب به خود، همین حالا با اورژانس اجتماعی <a href="tel:123" className="font-bold underline">۱۲۳</a>، صدای مشاور بهزیستی <a href="tel:1480" className="font-bold underline">۱۴۸۰</a> یا اورژانس <a href="tel:115" className="font-bold underline">۱۱۵</a> تماس بگیرید.
              </Alert>
            )}

            {rendered.headings.length >= 3 && (
              <Card variant="subtle" className="mt-8" as="aside">
                <p className="font-bold mb-2">فهرست مطالب</p>
                <ol className="space-y-1 text-sm">
                  {rendered.headings.map((h) => <li key={h.id} className={h.level === 3 ? 'ps-4' : ''}><a href={`#${h.id}`} className="text-[var(--pnh-primary-text)] hover:underline">{h.text}</a></li>)}
                </ol>
              </Card>
            )}

            {/* Safe: renderMarkdown escapes all input and only emits whitelisted tags. */}
            <div className="pnh-prose mt-8" dangerouslySetInnerHTML={{ __html: rendered.html }} />

            {a.refs.length > 0 && (
              <section className="mt-10" aria-labelledby="refs-title">
                <h2 id="refs-title" className="text-xl font-extrabold mb-3">منابع</h2>
                <ol className="list-decimal ps-6 space-y-2 text-sm text-[var(--pnh-text-muted)]" dir="auto">
                  {a.refs.map((r, i) => (
                    <li key={i}>
                      {[r.authors, r.year && `(${r.year})`].filter(Boolean).join(' ')} {r.url ? <a href={r.url} target="_blank" rel="nofollow noopener" className="underline">{r.title}</a> : r.title}
                      {r.source && `. ${r.source}`}{r.doi && <> · DOI: {r.doi}</>}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {a.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">{a.tags.map((t) => <Link key={t} to={`/articles?tag=${encodeURIComponent(t)}`}><Badge>#{t}</Badge></Link>)}</div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button variant={a.liked ? 'primary' : 'secondary'} onClick={like} aria-pressed={a.liked}><Heart className="w-4 h-4" aria-hidden="true" />{faNum(a.likes)} پسند</Button>
              <Button variant="secondary" onClick={share}><Share2 className="w-4 h-4" aria-hidden="true" />اشتراک‌گذاری</Button>
              <Button as="a" href="#comments-title" variant="secondary"><MessageCircle size={16}/>گفت‌وگو دربارهٔ مقاله</Button>
              {a.is_mine && <Button as={Link} to="/articles/mine" variant="ghost"><PenLine className="w-4 h-4" aria-hidden="true" />مدیریت مقاله</Button>}
            </div>
            {msg && <Alert tone={msg.tone} className="mt-4">{msg.text}</Alert>}

            <p className="mt-8 text-xs text-[var(--pnh-text-muted)] leading-relaxed">
              این مقاله جنبهٔ آموزشی دارد و جایگزین تشخیص و درمان تخصصی نیست. مسئولیت محتوا با نویسنده است.
            </p>
          </article>

          <Card variant="glass" padding="lg" className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-extrabold text-lg">برای قدم بعدی آماده‌اید؟</p>
              <p className="text-sm text-[var(--pnh-text-muted)]">با درمانگران متخصص پناه گفت‌وگو کنید{cta ? ` یا ${cta.label} را انجام دهید` : ''}.</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button as={Link} to="/booking">رزرو وقت مشاوره</Button>
              {cta && <Button as={Link} to={cta.to} variant="secondary">{cta.label}</Button>}
            </div>
          </Card>

          <Card className="mt-10" padding="lg" as="section" aria-labelledby="author-box">
            <p id="author-box" className="text-xs text-[var(--pnh-text-muted)] mb-2">درباره نویسنده</p>
            <Link to={`/articles/author/${encodeURIComponent(a.author.slug)}`} className="font-extrabold text-lg flex items-center gap-2">
              {a.author.name}{a.author.verified && <Badge tone="success"><BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />متخصص تأییدشده</Badge>}
            </Link>
            {a.author.credentials && <p className="text-sm text-[var(--pnh-primary-text)] mt-1">{a.author.credentials}</p>}
            {a.author.bio && <p className="text-sm text-[var(--pnh-text-muted)] mt-2 leading-relaxed whitespace-pre-line">{a.author.bio}</p>}
            <Link className="inline-block mt-3 underline underline-offset-4 text-sm" to={`/articles/author/${encodeURIComponent(a.author.slug)}`}>همهٔ مقاله‌های این نویسنده</Link>
          </Card>

          <section className="mt-10" aria-labelledby="comments-title">
            <h2 id="comments-title" className="text-xl font-extrabold mb-2 scroll-mt-32">گفت‌وگو ({faNum(a.comments.filter((c) => c.status === 'approved').length)})</h2>
            <p className="text-sm text-muted leading-loose mb-4">پرسشی از نویسنده دارید یا پژوهش مرتبطی می‌شناسید؟ دیدگاه خود را بدون اشاره به هویت مراجعان بنویسید.</p>
            <form onSubmit={sendComment} className="space-y-3 mb-6">
              {replyTo && <p className="text-sm">در پاسخ به یک نظر · <button type="button" className="underline" onClick={() => setReplyTo(null)}>انصراف</button></p>}
              <Textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1500} required minLength={2}
                placeholder={user ? 'نظر یا پرسش خود را بنویسید… (از درج اطلاعات شخصی خودداری کنید)' : 'برای ثبت نظر وارد حساب شوید'} aria-label="متن نظر" />
              <Button type="submit" disabled={busy || (!!user && comment.trim().length < 2)}>{user ? (busy ? 'در حال ارسال…' : 'ارسال نظر') : 'ورود و ثبت نظر'}</Button>
            </form>
            <ul className="space-y-4">
              {roots.map((c) => (
                <li key={c.id}>
                  <CommentView c={c} onReply={user ? () => setReplyTo(c.id) : undefined} onDelete={() => delComment(c.id)} />
                  <ul className="ms-6 mt-3 space-y-3">
                    {a.comments.filter((r) => r.parent_id === c.id).map((r) => <li key={r.id}><CommentView c={r} onDelete={() => delComment(r.id)} /></li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </section>

          {a.related.length > 0 && (
            <section className="mt-12" aria-labelledby="related-title">
              <h2 id="related-title" className="text-xl font-extrabold mb-4">مقالات مرتبط</h2>
              <div className="grid sm:grid-cols-2 gap-5">{a.related.map((r) => <ArticleCardView key={r.slug} a={r} />)}</div>
            </section>
          )}
        </Container>
      </main>
    </>
  );
}

function CommentView({ c, onReply, onDelete }: { c: ArticleFull['comments'][number]; onReply?: () => void; onDelete: () => void }) {
  return (
    <Card variant="subtle" padding="sm">
      <div className="flex items-center gap-2 text-sm font-semibold">
        {c.author_name}
        {c.is_author && <Badge tone="primary">نویسنده</Badge>}
        {c.verified && <BadgeCheck className="w-4 h-4 text-[var(--pnh-primary-text)]" aria-label="متخصص تأییدشده" />}
        {c.status === 'pending' && <Badge tone="pending">در انتظار بررسی</Badge>}
        <time className="ms-auto text-xs font-normal text-[var(--pnh-text-muted)]" dateTime={c.created_at}>{faDate(c.created_at)}</time>
      </div>
      <p className="mt-2 text-sm leading-relaxed whitespace-pre-line" style={{ overflowWrap: 'anywhere' }}>{c.body}</p>
      <div className="mt-2 flex gap-3 text-xs">
        {onReply && c.status === 'approved' && <button type="button" className="underline text-[var(--pnh-primary-text)]" onClick={onReply}>پاسخ</button>}
        {c.mine && <button type="button" className="flex items-center gap-1 text-[var(--pnh-error)]" onClick={onDelete}><Trash2 className="w-3.5 h-3.5" aria-hidden="true" />حذف</button>}
      </div>
    </Card>
  );
}
