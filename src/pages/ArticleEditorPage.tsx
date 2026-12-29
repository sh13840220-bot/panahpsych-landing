import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  Circle,
  CloudCheck,
  Eye,
  NotebookPen,
  PenLine,
  Save,
  Search,
  Send,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { applySeo } from '../components/RouteSeo';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Container, Skeleton, StatusPill } from '../ui';
import {
  aiReview,
  type Category,
  errorText,
  faNum,
  fetchArticleCategories,
  invalidateArticlesCache,
  rpc,
  STATUS_LABEL,
} from '../lib/articles';
import { EMPTY, readAssist, type AssistTab, type Draft, type Suggestions } from '../lib/articleStudio';
import { proseWords, spliceProse } from '../lib/articleCharts';
import { Assistant, AssistMenu } from '../articles/Assistant';
import { Details, Feedback, Preview } from '../articles/Details';
import { Manuscript, type Range } from '../articles/Manuscript';
import { ChartTool, ImageTool, LinkTool, Sheet, type Insert } from '../articles/InsertTools';
import '../styles/article.css';
import '../styles/article-studio.css';

type Message = { tone: 'success' | 'warning' | 'error' | 'info'; text: string };

export function ArticleEditorPage() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  useEffect(() => {
    applySeo({
      title: 'نوشتن مقاله | پناه',
      description: 'انتشار رایگان مقاله در پناه',
      canonicalPath: '/articles/write',
      noindex: true,
    });
  }, []);
  if (loading)
    return (
      <main className="flex-1 pt-[120px]">
        <Container>
          <Skeleton className="h-96" />
        </Container>
      </main>
    );
  if (!user)
    return (
      <Navigate
        to={'/auth-soon?redirect=' + encodeURIComponent(id ? '/articles/write/' + id : '/articles/write')}
        replace
      />
    );
  return <Editor key={user.id} userId={user.id} id={id} />;
}

function Editor({ id, userId }: { id?: string; userId: string; key?: React.Key }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Draft | null>(id ? null : EMPTY);
  const [cats, setCats] = useState<Category[]>([]);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState('');
  const [msg, message] = useState<Message | null>(null);
  const [dirty, setDirty] = useState(false);
  const [failed, setFailed] = useState(false);
  const [undo, setUndo] = useState<Partial<Draft> | null>(null);
  const [assistant, setAssistant] = useState<AssistTab | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null);
  const [assistError, setAssistError] = useState('');
  const [insertion, setInsertion] = useState<Insert | null>(null);
  const [confirm, setConfirm] = useState(false);

  const selection = useRef<Range | null>(null);
  const revision = useRef(0);
  const currentId = useRef(id);
  const active = useRef(true);
  const wc = useMemo(() => proseWords(draft?.body || ''), [draft?.body]);
  const locked = !!draft && ['submitted', 'in_review'].includes(draft.status);
  const frozen = locked || ['submit', 'withdraw'].includes(busy);
  const loadCats = (force = false) =>
    fetchArticleCategories(force)
      .then(setCats)
      .catch(() => setCats([]));

  useEffect(() => {
    void loadCats();
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    // A first save replaces the URL. Keep the local draft, including edits made during the request.
    if (id === currentId.current && draft) return;
    let cancelled = false;
    currentId.current = id;
    setDraft(id ? null : EMPTY);
    setDirty(false);
    setFailed(false);
    message(null);
    setSuggestions(null);
    setUndo(null);
    setPreview(false);
    setAssistant(null);
    setInsertion(null);
    selection.current = null;
    if (id)
      rpc<Draft>('article_draft', { p_id: id })
        .then((x) => {
          if (!cancelled) setDraft({ ...EMPTY, ...x, category: x.category || '' });
        })
        .catch((e) => {
          if (!cancelled) message({ tone: 'error', text: errorText(e) });
        });
    return () => {
      cancelled = true;
    };
  }, [id]);

  function update(patch: Partial<Draft>, reversible = false) {
    if (!draft || frozen) return;
    if (patch.body !== undefined && patch.body.length > 100000) {
      message({ tone: 'error', text: errorText(new Error('content_too_large')) });
      return;
    }
    const keys = Object.keys(patch) as (keyof Draft)[];
    if (reversible) {
      setUndo(Object.fromEntries(keys.map((k) => [k, draft[k]])));
      selection.current = null;
      message({ tone: 'success', text: 'تغییر در پیش‌نویس اعمال شد.' });
    } else {
      if (undo && keys.some((k) => k in undo)) setUndo(null);
      message(null);
    }
    if (
      !reversible &&
      patch !== undo &&
      keys.some((k) => ['body', 'title', 'category', 'excerpt', 'focus_keyword', 'tags'].includes(k))
    )
      setSuggestions(null);
    revision.current++;
    setDraft((x) => x && { ...x, ...patch });
    setDirty(true);
    setFailed(false);
  }

  async function persist() {
    if (!draft || locked) return;
    const version = revision.current;
    try {
      const r = await rpc<{ id: string; status: string }>('article_save', { p_id: draft.id || null, p: draft });
      if (!active.current || currentId.current !== draft.id) return;
      setDraft((x) => x && { ...x, id: r.id, status: r.status });
      if (version === revision.current) setDirty(false);
      setFailed(false);
      if (!draft.id) {
        currentId.current = r.id;
        navigate('/articles/write/' + r.id, { replace: true, state: { savedFromEditor: true } });
      }
      return r.id;
    } catch (e) {
      setFailed(true);
      message({ tone: 'error', text: errorText(e) });
    }
  }

  async function save() {
    if (busy || !dirty) return;
    setBusy('save');
    await persist();
    setBusy('');
  }

  useEffect(() => {
    if (!draft || !dirty || busy || locked || failed) return;
    const timer = setTimeout(() => void save(), 5000);
    return () => clearTimeout(timer);
  }, [draft, dirty, busy, locked, failed]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!draft)
    return (
      <main className="flex-1 pt-[120px]">
        <Container>{msg ? <Alert tone="error">{msg.text}</Alert> : <Skeleton className="h-96" />}</Container>
      </main>
    );
  const d = draft;
  const checks = [
    { ok: d.title.trim().length >= 10, text: 'عنوان حداقل ۱۰ نویسه', target: 'headline' },
    { ok: d.excerpt.trim().length >= 50, text: 'خلاصه حداقل ۵۰ نویسه', target: 'excerpt' },
    {
      ok: wc >= 300,
      text: wc >= 300 ? 'متن حداقل ۳۰۰ واژه' : faNum(300 - wc) + ' واژه تا حداقل متن',
      target: 'manuscript',
    },
    { ok: !!d.category, text: 'انتخاب دسته‌بندی', target: 'category' },
    {
      ok: d.refs.length > 0 && d.refs.every((r) => r.title.trim().length >= 3),
      text: 'تکمیل عنوان منابع علمی',
      target: 'refs',
    },
    ...(d.refs.some((r) => r.url && !/^https?:\/\/[^\s<>"]{3,}$/.test(r.url))
      ? [{ ok: false, text: 'اصلاح نشانی منبع', target: 'refs' }]
      : []),
    ...(d.cover_url ? [{ ok: d.cover_alt.trim().length >= 5, text: 'متن جایگزین جلد', target: 'cover' }] : []),
  ];
  const done = checks.filter((c) => c.ok).length;
  const first = checks.find((c) => !c.ok);
  const selected = selection.current
    ? d.body.slice(selection.current.start, selection.current.end).trim().slice(0, 900)
    : '';
  const st = STATUS_LABEL[d.status] || STATUS_LABEL.draft;

  function jump(target: string) {
    setPreview(false);
    setConfirm(false);
    requestAnimationFrame(() => {
      const el = document.getElementById(target);
      el?.scrollIntoView({ block: 'center' });
      const focus = el?.matches('input,textarea,select,button')
        ? el
        : el?.querySelector<HTMLElement>('input,textarea,button');
      focus?.focus({ preventScroll: true });
    });
  }
  async function submit() {
    if (first || busy || locked) return;
    setConfirm(false);
    setBusy('submit');
    try {
      const saved = await persist();
      if (!saved) return;
      await rpc('article_submit', { p_id: saved });
      setDraft((x) => x && { ...x, status: 'submitted' });
      setUndo(null);
      setSuggestions(null);
      message({ tone: 'info', text: 'مقاله ارسال شد. بررسی علمی و اخلاقی در جریان است…' });
      await aiReview('article', saved).catch(() => null);
      const fresh = await rpc<Draft>('article_draft', { p_id: saved });
      if (fresh.status === 'published') invalidateArticlesCache();
      setDraft({ ...EMPTY, ...fresh, category: fresh.category || '' });
      message(
        fresh.status === 'published'
          ? { tone: 'success', text: 'مقالهٔ شما تأیید و منتشر شد.' }
          : fresh.status === 'changes_requested'
            ? { tone: 'warning', text: 'مقاله به اصلاح نیاز دارد. بازخورد بررسی را بخوانید.' }
            : { tone: 'success', text: 'مقاله در صف بررسی است. نتیجه را در «مقالات من» دنبال کنید.' },
      );
    } catch (e) {
      message({ tone: 'error', text: errorText(e) });
    } finally {
      setBusy('');
    }
  }
  async function withdraw() {
    setBusy('withdraw');
    try {
      await rpc('article_withdraw', { p_id: d.id });
      setDraft({ ...d, status: 'draft' });
      message({ tone: 'info', text: 'مقاله از صف بررسی خارج شد.' });
    } catch (e) {
      message({ tone: 'error', text: errorText(e) });
    } finally {
      setBusy('');
    }
  }
  const openAssistant = (name: AssistTab) => {
    setAssistError('');
    setAssistant(name);
  };
  async function runAssist() {
    if (busy || locked || wc < 50) return;
    setBusy('assist');
    setAssistError('');
    try {
      const saved = dirty || !d.id ? await persist() : d.id;
      if (!saved) {
        setAssistError('ذخیرهٔ پیش‌نویس ممکن نشد. دوباره تلاش کنید.');
        return;
      }
      const result = await aiReview('assist', saved, selected || undefined);
      if (result?.error || result?.reason) throw Error(result.error || result.reason);
      setSuggestions(readAssist(result, d.body));
    } catch (e) {
      setAssistError(errorText(e));
    } finally {
      setBusy('');
    }
  }
  function apply(patch: Partial<Draft>) {
    update(patch, true);
    setAssistant(null);
    setInsertion(null);
  }
  function insert(md: string) {
    if (!insertion) return;
    const { type, start, end } = insertion;
    if (type === 'link') return apply({ body: spliceProse(d.body, start, end, md).body });
    const content = end > start ? md : '\n' + md + '\n';
    apply({ body: d.body.slice(0, start) + content + d.body.slice(end) });
  }
  const toolProps = insertion && { request: insertion, close: () => setInsertion(null), insert };
  const saveText =
    busy === 'save'
      ? 'در حال ذخیره…'
      : failed
        ? 'تلاش برای ذخیره'
        : dirty
          ? 'ذخیره پیش‌نویس'
          : d.id
            ? 'ذخیره شد'
            : 'ذخیره خودکار';
  const review = (
    <Button disabled={!!busy} onClick={() => setConfirm(true)} size="sm">
      <Send size={17} />
      {busy === 'submit' ? 'در حال بررسی…' : 'ارسال برای بررسی'}
    </Button>
  );

  return (
    <main className="studio flex-1">
      <Container>
        <nav className="studio-crumb" aria-label="مسیر">
          <Link to="/articles">مقالات</Link>
          <ChevronLeft />
          <Link to="/articles/mine">مقالات من</Link>
        </nav>
        <header className="studio-top">
          <h1>
            <NotebookPen />
            {d.id ? 'ویرایش مقاله' : 'نوشتن مقاله'}
            <StatusPill tone={st.tone}>{st.text}</StatusPill>
          </h1>
          <div className="studio-actions">
            {!locked && (
              <button className="studio-save" disabled={!!busy || !dirty} onClick={save}>
                {dirty ? <Save size={17} /> : <CloudCheck size={18} />}
                <span aria-live="polite">{saveText}</span>
              </button>
            )}
            <Button size="sm" variant="secondary" onClick={() => setPreview(!preview)}>
              {preview ? (
                <>
                  <PenLine size={17} />
                  ویرایش
                </>
              ) : (
                <>
                  <Eye size={17} />
                  پیش‌نمایش
                </>
              )}
            </Button>
            {locked ? (
              <Button size="sm" disabled={!!busy} onClick={withdraw}>
                خروج از صف بررسی
              </Button>
            ) : (
              review
            )}
          </div>
        </header>
        {d.is_live && <p className="studio-hint mb-4">تا تأیید ویرایش‌های جدید، نسخهٔ منتشرشده بدون تغییر می‌ماند.</p>}
        <Feedback d={d} />
        {msg && (
          <Alert tone={msg.tone} className="mb-4">
            {msg.text}
          </Alert>
        )}
        <div className="studio-layout">
          <div className="space-y-5 min-w-0">
            {preview ? (
              <Preview d={d} category={cats.find((c) => c.slug === d.category)?.name} wc={wc} />
            ) : (
              <>
                <Manuscript
                  draft={d}
                  locked={frozen}
                  update={update}
                  request={setInsertion}
                  wc={wc}
                  selection={selection}
                  assist={() => openAssistant('writing')}
                  notice={(text) => message({ tone: 'warning', text })}
                />
                <Details
                  d={d}
                  locked={frozen}
                  cats={cats}
                  update={update}
                  assist={() => openAssistant('seo')}
                  retry={() => void loadCats(true)}
                />
              </>
            )}
            {!locked && (
              <div className="flex flex-wrap gap-3 justify-between items-center">
                <p className="studio-hint">
                  {first ? 'پیش از ارسال، موارد باقی‌مانده را کامل کنید.' : 'مقاله آمادهٔ بررسی است.'}
                </p>
                {review}
              </div>
            )}
          </div>
          <aside className="studio-side space-y-4">
            {!locked && <AssistMenu disabled={frozen} open={openAssistant} />}
            <section className="studio-box studio-progress">
              <h2>
                پیش از ارسال{' '}
                <small>
                  {faNum(done)} از {faNum(checks.length)}
                </small>
              </h2>
              <progress value={done} max={checks.length} aria-label="آمادگی برای ارسال" />
              {checks.map((c) => (
                <button key={c.target} onClick={() => jump(c.target)}>
                  {c.ok ? <CheckCircle2 className="text-success" /> : <Circle />}
                  {c.text}
                  <ChevronLeft className="ms-auto" />
                </button>
              ))}
              <button onClick={() => jump('seo')}>
                <Search />
                تنظیم سئو (اختیاری)
                <ChevronLeft className="ms-auto" />
              </button>
            </section>
          </aside>
        </div>
        {!locked && (
          <div className="studio-mobile">
            <button onClick={() => openAssistant('writing')} disabled={frozen}>
              <Sparkles size={17} />
              دستیار
            </button>
            <button onClick={() => setConfirm(true)} disabled={!!busy}>
              بررسی ({faNum(done)} از {faNum(checks.length)})
            </button>
            <button onClick={() => setPreview(!preview)}>{preview ? 'ویرایش' : 'پیش‌نمایش'}</button>
          </div>
        )}
        {undo && !locked && (
          <div className="studio-undo" role="status">
            تغییر اعمال شد
            <button
              disabled={frozen}
              onClick={() => {
                update(undo);
                setUndo(null);
                selection.current = null;
              }}
            >
              <Undo2 size={16} />
              بازگردانی
            </button>
            <button onClick={() => setUndo(null)} aria-label="بستن پیام">
              ×
            </button>
          </div>
        )}
        {assistant && (
          <Assistant
            draft={d}
            initial={assistant}
            close={() => setAssistant(null)}
            busy={!!busy}
            error={assistError}
            wc={wc}
            data={suggestions}
            run={runAssist}
            selection={selected}
            apply={apply}
            request={(tool) => {
              setAssistant(null);
              setInsertion(tool);
            }}
          />
        )}
        {toolProps &&
          (toolProps.request.type === 'chart' ? (
            <ChartTool {...toolProps} refs={d.refs} />
          ) : toolProps.request.type === 'link' ? (
            <LinkTool {...toolProps} />
          ) : (
            <ImageTool {...toolProps} userId={userId} cover={(url, alt) => apply({ cover_url: url, cover_alt: alt })} />
          ))}
        {confirm && (
          <Sheet title={first ? 'تکمیل مقاله' : 'ارسال مقاله برای بررسی'} close={() => setConfirm(false)}>
            {first ? (
              <>
                <p>برای تکمیل هر مورد آن را انتخاب کنید.</p>
                <div className="studio-progress">
                  {checks
                    .filter((c) => !c.ok)
                    .map((c) => (
                      <button key={c.target} onClick={() => jump(c.target)}>
                        <Circle />
                        {c.text}
                        <ChevronLeft className="ms-auto" />
                      </button>
                    ))}
                </div>
              </>
            ) : (
              <>
                <h3>{d.title}</h3>
                <p>
                  با ارسال، مقاله برای بررسی علمی، ایمنی بالینی، منابع و حریم خصوصی در اختیار سامانهٔ هوشمند و تحریریهٔ
                  پناه قرار می‌گیرد. تا پایان بررسی، ویرایش قفل می‌شود.
                </p>
                <p className="studio-hint">
                  انتشار رایگان است و پس از تأیید، همه می‌توانند مقاله را بخوانند. پیش از ارسال از صحت منابع و حذف
                  اطلاعات شناسایی مراجع مطمئن شوید.
                </p>
                <Button fullWidth onClick={submit} disabled={!!busy}>
                  تأیید و ارسال برای بررسی
                </Button>
              </>
            )}
          </Sheet>
        )}
      </Container>
    </main>
  );
}
