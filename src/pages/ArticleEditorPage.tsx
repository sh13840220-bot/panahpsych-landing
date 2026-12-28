import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Bold, CheckCircle2, Circle, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Plus, Quote, Sparkles, Trash2, X } from 'lucide-react';
import { applySeo } from '../components/RouteSeo';
import { useAuth } from '../context/AuthContext';
import { Alert, Badge, Button, Card, Container, Field, Input, Select, Skeleton, StatusPill, Textarea } from '../ui';
import { aiReview, type Category, errorText, fetchArticleCategories, invalidateArticlesCache, rpc, type Ref, STATUS_LABEL, uploadArticleImage } from '../lib/articles';
import { renderMarkdown } from '../lib/markdown';
import '../styles/article.css';

interface Draft {
  id?: string; status: string; is_live?: boolean; slug?: string | null;
  title: string; excerpt: string; body: string; cover_url: string | null; cover_alt: string; category: string;
  tags: string[]; refs: Ref[]; seo_title: string; meta_description: string; focus_keyword: string;
  ai_review?: { summary_fa?: string; suggestions_fa?: string[]; overall_score?: number; scores?: Record<string, number>;
    flags?: { category: string; severity: string; explanation_fa: string; excerpt?: string }[] } | null;
  editor_note?: string;
}
const EMPTY: Draft = { status: 'draft', title: '', excerpt: '', body: '', cover_url: null, cover_alt: '', category: '', tags: [], refs: [], seo_title: '', meta_description: '', focus_keyword: '' };
const SCORE_LABEL: Record<string, string> = { scientific_accuracy: 'دقت علمی', evidence_and_references: 'منابع و شواهد', clinical_safety: 'ایمنی بالینی', ethics_privacy: 'اخلاق و حریم خصوصی', originality: 'اصالت', readability: 'خوانایی', seo: 'سئو' };
const words = (s: string) => (s.match(/[^\s#*>\-[\]()!_`]+/g) || []).length;

export function ArticleEditorPage() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [d, setD] = useState<Draft | null>(id ? null : EMPTY);
  const [cats, setCats] = useState<Category[]>([]);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [msg, setMsg] = useState<{ tone: 'success' | 'error' | 'info' | 'warning'; text: string } | null>(null);
  const [busy, setBusy] = useState('');
  const [dirty, setDirty] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [assist, setAssist] = useState<{ titles: string[]; meta_description: string; focus_keyword: string; excerpt?: string; tags: string[]; tips_fa: string[]; remaining?: number } | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { applySeo({ title: 'نوشتن مقاله | پناه', description: 'انتشار رایگان مقاله در پناه', canonicalPath: '/articles/write', noindex: true }); }, []);
  useEffect(() => { fetchArticleCategories().then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    if (!id || !user) return;
    rpc<Draft>('article_draft', { p_id: id }).then((x) => setD({ ...EMPTY, ...x, category: x.category || '' })).catch((e) => setMsg({ tone: 'error', text: errorText(e) }));
  }, [id, user]);

  const locked = d ? ['submitted', 'in_review'].includes(d.status) : false;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setD((x) => x && { ...x, [k]: v }); setDirty(true); };
  const wc = words(d?.body || '');
  const preview = useMemo(() => renderMarkdown(d?.body || ''), [d?.body, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const checks = d ? [
    { ok: d.title.trim().length >= 10, text: 'عنوان حداقل ۱۰ نویسه' },
    { ok: d.excerpt.trim().length >= 50, text: 'خلاصه حداقل ۵۰ نویسه' },
    { ok: !!d.category, text: 'انتخاب دسته‌بندی' },
    { ok: wc >= 300, text: `متن حداقل ۳۰۰ کلمه (فعلاً ${wc.toLocaleString('fa-IR')})` },
    { ok: d.refs.some((r) => r.title.trim().length >= 3), text: 'حداقل یک منبع علمی' },
    { ok: !d.cover_url || d.cover_alt.trim().length >= 5, text: 'متن جایگزین برای تصویر کاور' },
  ] : [];
  const seoChecks = d ? [
    { ok: !!d.focus_keyword && (d.seo_title || d.title).includes(d.focus_keyword), text: 'کلمه کلیدی در عنوان' },
    { ok: !!d.focus_keyword && (d.meta_description || d.excerpt).includes(d.focus_keyword), text: 'کلمه کلیدی در توضیح متا' },
    { ok: (d.seo_title || d.title).length >= 30 && (d.seo_title || d.title).length <= 65, text: 'طول عنوان سئو بین ۳۰ تا ۶۵ نویسه' },
    { ok: (d.meta_description || d.excerpt).length >= 110 && (d.meta_description || d.excerpt).length <= 160, text: 'طول توضیح متا بین ۱۱۰ تا ۱۶۰ نویسه' },
    { ok: /^##\s/m.test(d.body), text: 'استفاده از تیتر (##) برای ساختار متن' },
    { ok: wc >= 800, text: 'محتوای جامع (۸۰۰+ کلمه)' },
  ] : [];

  const save = async (quiet = false): Promise<string | undefined> => {
    if (!d || locked) return d?.id;
    setBusy('save');
    try {
      const r = await rpc<{ id: string; status: string }>('article_save', { p_id: d.id ?? null, p: d });
      setD((x) => x && { ...x, id: r.id, status: r.status });
      setDirty(false);
      if (!d.id) navigate(`/articles/write/${r.id}`, { replace: true });
      if (!quiet) setMsg({ tone: 'success', text: 'پیش‌نویس ذخیره شد.' });
      return r.id;
    } catch (e) { setMsg({ tone: 'error', text: errorText(e) }); return undefined; }
    finally { setBusy(''); }
  };

  // Autosave 5s after the last change.
  useEffect(() => {
    if (!dirty || !d?.id || locked) return;
    const t = setTimeout(() => { void save(true); }, 5000);
    return () => clearTimeout(t);
  }, [d, dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    const savedId = await save(true);
    if (!savedId) return;
    setBusy('submit'); setMsg({ tone: 'info', text: 'مقاله ارسال شد؛ بررسی هوشمند علمی و اخلاقی در حال انجام است…' });
    try {
      await rpc('article_submit', { p_id: savedId });
      const r = await aiReview('article', savedId).catch(() => null);
      const fresh = await rpc<Draft>('article_draft', { p_id: savedId });
      setD({ ...EMPTY, ...fresh, category: fresh.category || '' });
      if (r?.outcome === 'published' || fresh.status === 'published') invalidateArticlesCache();
      setMsg(r?.outcome === 'published' ? { tone: 'success', text: 'مقاله شما تأیید و منتشر شد.' }
        : fresh.status === 'changes_requested' ? { tone: 'warning', text: 'بررسی هوشمند چند مورد برای اصلاح پیدا کرد؛ جزئیات را پایین صفحه ببینید.' }
        : { tone: 'success', text: 'مقاله برای تأیید نهایی تحریریه ارسال شد. نتیجه را در «مقالات من» دنبال کنید.' });
    } catch (e) { setMsg({ tone: 'error', text: errorText(e) }); }
    setBusy('');
  };

  const withdraw = async () => {
    if (!d?.id) return;
    try { await rpc('article_withdraw', { p_id: d.id }); set('status', 'draft'); setDirty(false); setMsg({ tone: 'info', text: 'مقاله از صف بررسی خارج شد و قابل ویرایش است.' }); }
    catch (e) { setMsg({ tone: 'error', text: errorText(e) }); }
  };

  const runAssist = async () => {
    const savedId = await save(true);
    if (!savedId) return;
    setBusy('assist');
    try { const r = await aiReview('assist', savedId); if (r?.error || r?.reason) throw new Error(r.error || r.reason); setAssist(r); }
    catch (e) { setMsg({ tone: 'error', text: (e as Error).message === 'ai_not_configured' ? 'دستیار هوشمند هنوز فعال نشده است.' : errorText(e) }); }
    setBusy('');
  };

  const wrapSel = (before: string, after = '', linePrefix = false) => {
    const el = bodyRef.current; if (!el || !d) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const sel = value.slice(s, e);
    const insert = linePrefix ? (value[s - 1] && value[s - 1] !== '\n' ? '\n' : '') + before + (sel || '') : before + (sel || 'متن') + after;
    set('body', value.slice(0, s) + insert + value.slice(e));
    requestAnimationFrame(() => { el.focus(); el.selectionStart = el.selectionEnd = s + insert.length; });
  };
  const addLink = () => { const url = prompt('آدرس پیوند (با https://)'); if (url && /^https?:\/\//.test(url)) wrapSel('[', `](${url})`); };
  const upload = async (file: File | undefined, kind: 'cover' | 'inline') => {
    if (!file || !user) return;
    setBusy('upload');
    try {
      const url = await uploadArticleImage(file, user.id);
      if (kind === 'cover') set('cover_url', url);
      else { const alt = prompt('توضیح کوتاه تصویر (برای نابینایان و سئو)') || ''; wrapSel(`\n![${alt.replace(/[[\]]/g, '')}](${url})\n`, '', true); }
    } catch (e) { setMsg({ tone: 'error', text: errorText(e) }); }
    setBusy('');
  };
  const addTag = () => { const t = tagInput.trim().replace(/^#/, ''); if (t && d && !d.tags.includes(t) && d.tags.length < 8) set('tags', [...d.tags, t.slice(0, 40)]); setTagInput(''); };
  const setRef = (i: number, k: keyof Ref, v: string) => d && set('refs', d.refs.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  if (loading) return <main className="flex-1 pt-[120px]"><Container size="md"><Skeleton className="h-96" /></Container></main>;
  if (!user) return <Navigate to={`/auth-soon?redirect=${encodeURIComponent(id ? `/articles/write/${id}` : '/articles/write')}`} replace />;
  if (!d) return <main className="flex-1 pt-[120px]"><Container size="md">{msg ? <Alert tone="error">{msg.text}</Alert> : <Skeleton className="h-96" />}</Container></main>;

  const st = STATUS_LABEL[d.status] || STATUS_LABEL.draft;
  const tool = (label: string, icon: React.ReactNode, onClick: () => void) => (
    <button type="button" title={label} aria-label={label} onClick={onClick} disabled={locked}
      className="p-2 rounded-[var(--pnh-radius-sm)] hover:bg-[var(--pnh-surface-muted)] disabled:opacity-40">{icon}</button>
  );

  return (
    <>
      <main className="flex-1 pt-[120px] pb-16">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="space-y-1">
              <nav className="text-xs text-[var(--pnh-text-muted)]"><Link to="/articles">مقالات</Link> / <Link to="/articles/mine">مقالات من</Link></nav>
              <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-3">{d.id ? 'ویرایش مقاله' : 'نوشتن مقاله جدید'} <StatusPill tone={st.tone}>{st.text}</StatusPill></h1>
              {d.is_live && <p className="text-xs text-[var(--pnh-text-muted)]">نسخه منتشرشده تا تأیید ویرایش‌های جدید، بدون تغییر نمایش داده می‌شود.</p>}
            </div>
            <div className="flex gap-2 flex-wrap">
              {locked ? <Button variant="secondary" onClick={withdraw}>خارج کردن از بررسی برای ویرایش</Button> : <>
                <Button variant="secondary" onClick={() => save()} disabled={!!busy}>{busy === 'save' ? 'در حال ذخیره…' : dirty ? 'ذخیره پیش‌نویس' : 'ذخیره شد'}</Button>
                <Button onClick={submit} disabled={!!busy || checks.some((c) => !c.ok)}>{busy === 'submit' ? 'در حال بررسی…' : 'ارسال برای انتشار'}</Button>
              </>}
            </div>
          </div>
          {msg && <Alert tone={msg.tone} className="mb-5">{msg.text}</Alert>}

          {(d.editor_note || d.ai_review) && (
            <Card className="mb-6" padding="lg" as="section">
              <h2 className="font-extrabold mb-3">بازخورد بررسی</h2>
              {d.editor_note && <Alert tone={d.status === 'rejected' ? 'error' : 'warning'} title="یادداشت تحریریه" className="mb-4"><span className="whitespace-pre-line">{d.editor_note}</span></Alert>}
              {d.ai_review && <>
                <p className="text-sm leading-relaxed mb-3">{d.ai_review.summary_fa}</p>
                {d.ai_review.scores && <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                  {Object.entries(d.ai_review.scores).map(([k, v]) => <div key={k} className="text-xs rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-muted)] p-2">{SCORE_LABEL[k] || k}: <b>{Number(v).toLocaleString('fa-IR')}</b></div>)}
                </div>}
                {!!d.ai_review.flags?.length && <ul className="space-y-2 mb-3">{d.ai_review.flags.map((f, i) => (
                  <li key={i} className="text-sm"><Badge tone={f.severity === 'high' ? 'error' : f.severity === 'medium' ? 'warning' : 'neutral'}>{f.severity === 'high' ? 'جدی' : f.severity === 'medium' ? 'متوسط' : 'جزئی'}</Badge> {f.explanation_fa}{f.excerpt && <q className="block text-xs text-[var(--pnh-text-muted)] mt-1">{f.excerpt}</q>}</li>))}</ul>}
                {!!d.ai_review.suggestions_fa?.length && <ul className="list-disc ps-5 text-sm space-y-1">{d.ai_review.suggestions_fa.map((s, i) => <li key={i}>{s}</li>)}</ul>}
              </>}
            </Card>
          )}

          <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
            <div className="space-y-5">
              <Card padding="lg" className="space-y-5">
                <Field label="عنوان مقاله" required hint={`${d.title.length}/120`}>
                  <Input value={d.title} onChange={(e) => set('title', e.target.value)} maxLength={120} disabled={locked} placeholder="مثلاً: حمله پانیک چیست و چطور آن را مدیریت کنیم؟" />
                </Field>
                <Field label="خلاصه (لید)" required hint={`${d.excerpt.length}/320 — دو یا سه جمله که مخاطب را به خواندن دعوت کند`}>
                  <Textarea value={d.excerpt} onChange={(e) => set('excerpt', e.target.value)} maxLength={320} disabled={locked} rows={3} />
                </Field>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="دسته‌بندی" required>
                    <Select value={d.category} onChange={(e) => set('category', e.target.value)} disabled={locked}>
                      <option value="">انتخاب کنید…</option>
                      {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="برچسب‌ها" hint="حداکثر ۸ برچسب؛ Enter بزنید">
                    <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} disabled={locked || d.tags.length >= 8}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(); } }} onBlur={addTag} />
                  </Field>
                </div>
                {d.tags.length > 0 && <div className="flex flex-wrap gap-2">{d.tags.map((t) => (
                  <span key={t}><Badge>#{t}{!locked && <button type="button" aria-label={`حذف ${t}`} onClick={() => set('tags', d.tags.filter((x) => x !== t))}><X className="w-3 h-3" /></button>}</Badge></span>))}</div>}
                <Field label="تصویر کاور" hint="JPG، PNG یا WebP تا ۳ مگابایت؛ نسبت ۱۶:۹ پیشنهاد می‌شود">
                  {d.cover_url ? <div className="space-y-3">
                    <img src={d.cover_url} alt="" className="w-full aspect-[16/9] object-cover rounded-[var(--pnh-radius-md)]" />
                    <Input value={d.cover_alt} onChange={(e) => set('cover_alt', e.target.value)} maxLength={160} disabled={locked} placeholder="توضیح تصویر (متن جایگزین)" aria-label="متن جایگزین کاور" />
                    {!locked && <Button size="sm" variant="ghost" onClick={() => set('cover_url', null)}><Trash2 className="w-4 h-4" />حذف کاور</Button>}
                  </div> : <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={locked || !!busy} onChange={(e) => upload(e.target.files?.[0], 'cover')} />}
                </Field>
              </Card>

              <Card padding="none" className="overflow-hidden">
                <div className="flex items-center gap-1 flex-wrap border-b border-[var(--pnh-border)] px-2 py-1">
                  {tool('تیتر اصلی', <Heading2 className="w-4 h-4" />, () => wrapSel('## ', '', true))}
                  {tool('تیتر فرعی', <Heading3 className="w-4 h-4" />, () => wrapSel('### ', '', true))}
                  {tool('پررنگ', <Bold className="w-4 h-4" />, () => wrapSel('**', '**'))}
                  {tool('مورب', <Italic className="w-4 h-4" />, () => wrapSel('*', '*'))}
                  {tool('فهرست', <List className="w-4 h-4" />, () => wrapSel('- ', '', true))}
                  {tool('فهرست شماره‌دار', <ListOrdered className="w-4 h-4" />, () => wrapSel('1. ', '', true))}
                  {tool('نقل‌قول', <Quote className="w-4 h-4" />, () => wrapSel('> ', '', true))}
                  {tool('پیوند', <Link2 className="w-4 h-4" />, addLink)}
                  <label title="درج تصویر" className={`p-2 rounded-[var(--pnh-radius-sm)] hover:bg-[var(--pnh-surface-muted)] cursor-pointer ${locked ? 'opacity-40 pointer-events-none' : ''}`}>
                    <ImagePlus className="w-4 h-4" aria-hidden="true" /><span className="sr-only">درج تصویر</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => { upload(e.target.files?.[0], 'inline'); e.target.value = ''; }} />
                  </label>
                  <div className="ms-auto flex gap-1 text-sm">
                    <button type="button" onClick={() => setTab('write')} className={`px-3 py-1 rounded-[var(--pnh-radius-sm)] ${tab === 'write' ? 'bg-[var(--pnh-surface-muted)] font-bold' : ''}`}>نوشتن</button>
                    <button type="button" onClick={() => setTab('preview')} className={`px-3 py-1 rounded-[var(--pnh-radius-sm)] ${tab === 'preview' ? 'bg-[var(--pnh-surface-muted)] font-bold' : ''}`}>پیش‌نمایش</button>
                  </div>
                </div>
                {tab === 'write' ? (
                  <textarea ref={bodyRef} value={d.body} onChange={(e) => set('body', e.target.value)} disabled={locked} maxLength={100000} aria-label="متن مقاله"
                    placeholder={'متن مقاله را اینجا بنویسید…\n\n## یک تیتر اصلی\nپاراگراف…\n\n- یک مورد فهرست'}
                    className="w-full min-h-[520px] p-5 bg-transparent text-[16px] leading-[2] outline-none resize-y" />
                ) : (
                  <div className="pnh-prose p-5 min-h-[520px]" dangerouslySetInnerHTML={{ __html: preview.html || '<p>هنوز متنی ننوشته‌اید.</p>' }} />
                )}
                <p className="px-5 py-2 text-xs text-[var(--pnh-text-muted)] border-t border-[var(--pnh-border)]">{wc.toLocaleString('fa-IR')} کلمه · حدود {Math.max(1, Math.ceil(wc / 200)).toLocaleString('fa-IR')} دقیقه مطالعه</p>
              </Card>

              <Card padding="lg" as="section" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold">منابع علمی <span className="text-[var(--pnh-accent-strong)]">*</span></h2>
                  {!locked && d.refs.length < 40 && <Button size="sm" variant="secondary" onClick={() => set('refs', [...d.refs, { title: '' }])}><Plus className="w-4 h-4" />افزودن منبع</Button>}
                </div>
                <p className="text-xs text-[var(--pnh-text-muted)]">کتاب، مقاله پژوهشی یا راهنمای بالینی معتبر. منابع ساختگی یا نامرتبط توسط بررسی هوشمند شناسایی می‌شوند.</p>
                {d.refs.map((r, i) => (
                  <div key={i} className="grid sm:grid-cols-6 gap-2 items-start border-t border-[var(--pnh-border)] pt-3" dir="auto">
                    <Input className="sm:col-span-6" value={r.title} onChange={(e) => setRef(i, 'title', e.target.value)} placeholder="عنوان منبع" aria-label="عنوان منبع" disabled={locked} maxLength={300} />
                    <Input className="sm:col-span-3" value={r.authors || ''} onChange={(e) => setRef(i, 'authors', e.target.value)} placeholder="نویسندگان" aria-label="نویسندگان" disabled={locked} maxLength={300} />
                    <Input className="sm:col-span-1" value={r.year || ''} onChange={(e) => setRef(i, 'year', e.target.value)} placeholder="سال" aria-label="سال" disabled={locked} maxLength={12} />
                    <Input className="sm:col-span-2" value={r.doi || ''} onChange={(e) => setRef(i, 'doi', e.target.value)} placeholder="DOI" aria-label="DOI" disabled={locked} maxLength={120} />
                    <Input className="sm:col-span-5" value={r.url || ''} onChange={(e) => setRef(i, 'url', e.target.value)} placeholder="https://…" aria-label="پیوند منبع" disabled={locked} maxLength={500} dir="ltr" />
                    {!locked && <Button size="sm" variant="ghost" onClick={() => set('refs', d.refs.filter((_, j) => j !== i))} aria-label="حذف منبع"><Trash2 className="w-4 h-4" /></Button>}
                  </div>
                ))}
              </Card>
            </div>

            <aside className="space-y-5 lg:sticky lg:top-[120px]">
              <Card padding="md">
                <h2 className="font-extrabold mb-3">پیش از ارسال</h2>
                <ul className="space-y-2 text-sm">{checks.map((c) => (
                  <li key={c.text} className="flex items-center gap-2">{c.ok ? <CheckCircle2 className="w-4 h-4 text-[var(--pnh-success)]" /> : <Circle className="w-4 h-4 text-[var(--pnh-text-muted)]" />}{c.text}</li>))}</ul>
                <p className="mt-3 text-xs text-[var(--pnh-text-muted)] leading-relaxed">انتشار رایگان است. مقاله ابتدا از نظر علمی، ایمنی بالینی، اخلاق و اصالت به‌صورت هوشمند بررسی و سپس توسط تحریریه پناه تأیید می‌شود.</p>
              </Card>

              <Card padding="md" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold">سئو</h2>
                  <Button size="sm" variant="secondary" onClick={runAssist} disabled={!!busy || locked || wc < 50}><Sparkles className="w-4 h-4" />{busy === 'assist' ? '…' : 'پیشنهاد هوشمند'}</Button>
                </div>
                <div className="rounded-[var(--pnh-radius-md)] border border-[var(--pnh-border)] p-3 bg-[var(--pnh-surface)]" aria-label="پیش‌نمایش در گوگل">
                  <p className="text-xs text-[var(--pnh-text-muted)]" dir="ltr">panahpsych.ir › articles</p>
                  <p className="text-[#1a0dab] dark:text-[#8ab4f8] text-base leading-snug line-clamp-1">{d.seo_title || d.title || 'عنوان مقاله'} | پناه</p>
                  <p className="text-xs text-[var(--pnh-text-muted)] line-clamp-2">{d.meta_description || d.excerpt || 'توضیح متا'}</p>
                </div>
                <Field label="کلمه کلیدی اصلی"><Input value={d.focus_keyword} onChange={(e) => set('focus_keyword', e.target.value)} maxLength={60} disabled={locked} /></Field>
                <Field label="عنوان سئو (اختیاری)" hint={`${(d.seo_title || d.title).length} نویسه`}><Input value={d.seo_title} onChange={(e) => set('seo_title', e.target.value)} maxLength={80} disabled={locked} /></Field>
                <Field label="توضیح متا (اختیاری)" hint={`${(d.meta_description || d.excerpt).length} نویسه`}><Textarea value={d.meta_description} onChange={(e) => set('meta_description', e.target.value)} maxLength={180} rows={3} disabled={locked} /></Field>
                <ul className="space-y-1.5 text-xs">{seoChecks.map((c) => (
                  <li key={c.text} className="flex items-center gap-2">{c.ok ? <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pnh-success)]" /> : <Circle className="w-3.5 h-3.5 text-[var(--pnh-text-muted)]" />}{c.text}</li>))}</ul>
                {assist && (
                  <div className="space-y-2 text-sm border-t border-[var(--pnh-border)] pt-3">
                    <p className="font-bold">پیشنهادها{assist.remaining !== undefined && <span className="text-xs font-normal"> (باقی‌مانده امروز: {assist.remaining.toLocaleString('fa-IR')})</span>}</p>
                    {assist.titles.map((t) => <button key={t} type="button" className="block text-start underline text-[var(--pnh-primary-text)]" onClick={() => set('seo_title', t.slice(0, 80))}>{t}</button>)}
                    <button type="button" className="block text-start text-xs underline" onClick={() => set('meta_description', assist.meta_description.slice(0, 180))}>استفاده از توضیح متا: {assist.meta_description}</button>
                    <button type="button" className="block text-start text-xs underline" onClick={() => set('focus_keyword', assist.focus_keyword.slice(0, 60))}>کلمه کلیدی: {assist.focus_keyword}</button>
                    {assist.excerpt && !d.excerpt && <button type="button" className="block text-start text-xs underline" onClick={() => set('excerpt', assist.excerpt!.slice(0, 320))}>استفاده از خلاصه پیشنهادی</button>}
                    <button type="button" className="block text-start text-xs underline" onClick={() => set('tags', [...new Set([...d.tags, ...assist.tags.map((t) => t.slice(0, 40))])].slice(0, 8))}>افزودن برچسب‌ها: {assist.tags.join('، ')}</button>
                    <ul className="list-disc ps-5 text-xs space-y-1">{assist.tips_fa.map((t) => <li key={t}>{t}</li>)}</ul>
                  </div>
                )}
              </Card>
            </aside>
          </div>
        </Container>
      </main>
    </>
  );
}
