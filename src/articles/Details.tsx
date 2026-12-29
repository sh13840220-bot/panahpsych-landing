import React, { useState } from 'react';
import { BookOpenCheck, CheckCircle2, Circle, Plus, Search, Sparkles, Tags, Trash2, X } from 'lucide-react';
import { Alert, Badge, Button, Card, Field, Input, Select, Textarea } from '../ui';
import { type Category, faNum, type Ref } from '../lib/articles';
import { type Draft, seoChecks } from '../lib/articleStudio';
import { renderMarkdown } from '../lib/markdown';

const SCORE_LABEL: Record<string, string> = {
  scientific_accuracy: 'دقت علمی',
  evidence_and_references: 'منابع و شواهد',
  clinical_safety: 'ایمنی بالینی',
  ethics_privacy: 'اخلاق و حریم خصوصی',
  originality: 'اصالت',
  readability: 'خوانایی',
  seo: 'سئو',
};

export function Feedback({ d }: { d: Draft }) {
  return (
    <>
      {(d.editor_note || d.ai_review) && (
        <Card className="mb-6" padding="lg" as="section">
          <h2 className="font-extrabold mb-3">بازخورد بررسی</h2>
          {d.editor_note && (
            <Alert tone={d.status === 'rejected' ? 'error' : 'warning'} title="یادداشت تحریریه" className="mb-4">
              <span className="whitespace-pre-line">{d.editor_note}</span>
            </Alert>
          )}
          {d.ai_review && (
            <>
              <p className="text-sm leading-relaxed mb-3">{d.ai_review.summary_fa}</p>
              {d.ai_review.scores && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                  {Object.entries(d.ai_review.scores).map(([k, v]) => (
                    <div key={k} className="text-xs rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-muted)] p-2">
                      {SCORE_LABEL[k] || k}: <b>{Number(v).toLocaleString('fa-IR')}</b>
                    </div>
                  ))}
                </div>
              )}
              {!!d.ai_review.flags?.length && (
                <ul className="space-y-2 mb-3">
                  {d.ai_review.flags.map((f, i) => (
                    <li key={i} className="text-sm">
                      <Badge tone={f.severity === 'high' ? 'error' : f.severity === 'medium' ? 'warning' : 'neutral'}>
                        {f.severity === 'high' ? 'جدی' : f.severity === 'medium' ? 'متوسط' : 'جزئی'}
                      </Badge>{' '}
                      {f.explanation_fa}
                      {f.excerpt && <q className="block text-xs text-[var(--pnh-text-muted)] mt-1">{f.excerpt}</q>}
                    </li>
                  ))}
                </ul>
              )}
              {!!d.ai_review.suggestions_fa?.length && (
                <ul className="list-disc ps-5 text-sm space-y-1">
                  {d.ai_review.suggestions_fa.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </Card>
      )}
    </>
  );
}

export function Preview({ d, category, wc }: { d: Draft; category?: string; wc: number }) {
  const rendered = renderMarkdown(d.body);
  return (
    <article className="studio-preview studio-box space-y-5">
      <p className="studio-hint">
        {category} · {faNum(Math.ceil(wc / 200))} دقیقه مطالعه
      </p>
      <h2 className="text-3xl font-black leading-relaxed">{d.title || 'عنوان مقاله'}</h2>
      <p className="text-lg text-muted leading-loose">{d.excerpt}</p>
      {d.cover_url && <img src={d.cover_url} alt={d.cover_alt} className="studio-cover" />}
      <div
        className="pnh-prose"
        dangerouslySetInnerHTML={{ __html: rendered.html || '<p>هنوز متنی ننوشته‌اید.</p>' }}
      />
      {!!d.refs.length && (
        <section>
          <h3 className="font-bold mb-3">منابع</h3>
          <ol className="list-decimal ps-5 space-y-2">
            {d.refs.map((r, i) => (
              <li key={i} dir="auto">
                {[r.authors, r.year, r.title, r.source, r.doi, r.url].filter(Boolean).join(' · ')}
              </li>
            ))}
          </ol>
        </section>
      )}
      {!!d.tags.length && <p className="text-sm">{d.tags.map((t) => '#' + t).join('　')}</p>}
    </article>
  );
}

export function Details({
  d,
  locked,
  cats,
  update,
  assist,
  retry,
}: {
  d: Draft;
  locked: boolean;
  cats: Category[];
  update: (p: Partial<Draft>) => void;
  assist: () => void;
  retry: () => void;
}) {
  const [tag, setTag] = useState('');
  function addTag() {
    const t = tag.trim().replace(/^#/, '').slice(0, 40);
    if (t && d.tags.length < 8 && !d.tags.includes(t)) update({ tags: [...d.tags, t] });
    setTag('');
  }
  const setRef = (i: number, k: keyof Ref, v: string) =>
    update({ refs: d.refs.map((r, j) => (i === j ? { ...r, [k]: v } : r)) });
  return (
    <>
      <section className="studio-box studio-section space-y-4">
        <h2>
          <Tags size={20} />
          موضوع مقاله
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="دسته‌بندی" htmlFor="category" required>
            <Select
              id="category"
              value={d.category}
              disabled={locked}
              onChange={(e) => update({ category: e.target.value })}
            >
              <option value="">انتخاب کنید…</option>
              {cats.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
            {!cats.length && (
              <button className="text-sm underline" onClick={retry}>
                دریافت دوبارهٔ دسته‌ها
              </button>
            )}
          </Field>
          <Field label="برچسب‌ها" htmlFor="tags" hint="تا ۸ برچسب، با ویرگول یا کلید Enter جدا کنید.">
            <Input
              id="tags"
              value={tag}
              maxLength={40}
              onChange={(e) => setTag(e.target.value)}
              onBlur={addTag}
              disabled={locked || d.tags.length >= 8}
              onKeyDown={(e) => {
                if (['Enter', ',', '،'].includes(e.key)) {
                  e.preventDefault();
                  addTag();
                }
              }}
            />
          </Field>
        </div>
        {!!d.tags.length && (
          <div className="flex flex-wrap gap-2">
            {d.tags.map((t) => (
              <span key={t} className="studio-tag">
                #{t}
                {!locked && (
                  <button aria-label={'حذف ' + t} onClick={() => update({ tags: d.tags.filter((x) => x !== t) })}>
                    <X size={15} />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}
      </section>
      <section id="refs" className="studio-box studio-section space-y-4">
        <div className="flex flex-wrap gap-2 justify-between items-center">
          <h2>
            <BookOpenCheck size={20} />
            منابع علمی
          </h2>
          {!locked && d.refs.length < 40 && (
            <Button size="sm" variant="secondary" onClick={() => update({ refs: [...d.refs, { title: '' }] })}>
              <Plus size={16} />
              افزودن منبع
            </Button>
          )}
        </div>
        <p className="studio-hint">
          حداقل یک کتاب، مقالهٔ پژوهشی یا راهنمای معتبر معرفی کنید. برای ذخیرهٔ هر منبع، عنوان آن باید حداقل سه نویسه
          داشته باشد.
        </p>
        {d.refs.map((r, i) => (
          <div
            key={i}
            className="grid sm:grid-cols-6 gap-2 items-start border-t border-[var(--pnh-border)] pt-3"
            dir="auto"
          >
            <Input
              className="sm:col-span-6"
              value={r.title}
              onChange={(e) => setRef(i, 'title', e.target.value)}
              placeholder="عنوان منبع"
              aria-label="عنوان منبع"
              disabled={locked}
              maxLength={300}
            />
            <Input
              className="sm:col-span-3"
              value={r.authors || ''}
              onChange={(e) => setRef(i, 'authors', e.target.value)}
              placeholder="نویسندگان"
              aria-label="نویسندگان"
              disabled={locked}
              maxLength={300}
            />
            <Input
              className="sm:col-span-1"
              value={r.year || ''}
              onChange={(e) => setRef(i, 'year', e.target.value)}
              placeholder="سال"
              aria-label="سال"
              disabled={locked}
              maxLength={12}
            />
            <Input
              className="sm:col-span-2"
              value={r.doi || ''}
              onChange={(e) => setRef(i, 'doi', e.target.value)}
              placeholder="DOI"
              aria-label="DOI"
              disabled={locked}
              maxLength={120}
            />
            <Input
              className="sm:col-span-6"
              value={r.source || ''}
              onChange={(e) => setRef(i, 'source', e.target.value)}
              placeholder="نام مجله یا ناشر"
              aria-label="نام مجله یا ناشر"
              disabled={locked}
              maxLength={200}
            />
            <Input
              className="sm:col-span-5"
              value={r.url || ''}
              onChange={(e) => setRef(i, 'url', e.target.value)}
              placeholder="https://…"
              aria-label="پیوند منبع"
              disabled={locked}
              maxLength={500}
              dir="ltr"
            />
            {!locked && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => update({ refs: d.refs.filter((_, j) => j !== i) })}
                aria-label="حذف منبع"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}
      </section>
      <section className="studio-box studio-section space-y-4" id="seo">
        <div className="flex flex-wrap gap-2 justify-between items-center">
          <h2>
            <Search size={20} />
            نمایش در جست‌وجو
          </h2>
          <Button size="sm" variant="secondary" disabled={locked} onClick={assist}>
            <Sparkles size={16} />
            پیشنهاد سئو
          </Button>
        </div>
        <p className="studio-hint">
          این پیش‌نمایش تقریبی است. اگر عنوان سئو و توضیحات را خالی بگذارید، از عنوان و خلاصهٔ مقاله استفاده می‌شود.
        </p>
        <div className="studio-result" aria-label="پیش‌نمایش در گوگل">
          <small dir="ltr">panahpsych.ir › articles</small>
          <h3>{d.seo_title || d.title || 'عنوان مقاله'} | پناه</h3>
          <p>{d.meta_description || d.excerpt || 'خلاصه مقاله'}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="عبارت کلیدی اصلی" htmlFor="keyword">
            <Input
              id="keyword"
              maxLength={60}
              disabled={locked}
              value={d.focus_keyword}
              onChange={(e) => update({ focus_keyword: e.target.value })}
            />
          </Field>
          <Field label="عنوان سئو" htmlFor="seo-title" hint={faNum((d.seo_title || d.title).length) + ' نویسه'}>
            <Input
              id="seo-title"
              maxLength={80}
              disabled={locked}
              value={d.seo_title}
              onChange={(e) => update({ seo_title: e.target.value })}
            />
          </Field>
        </div>
        <Field label="توضیحات متا" htmlFor="meta" hint={faNum((d.meta_description || d.excerpt).length) + ' نویسه'}>
          <Textarea
            id="meta"
            rows={3}
            disabled={locked}
            maxLength={180}
            value={d.meta_description}
            onChange={(e) => update({ meta_description: e.target.value })}
          />
        </Field>
        <h3 className="font-bold text-sm">پیشنهادهای اختیاری برای خوانایی و جست‌وجو</h3>
        <ul className="grid sm:grid-cols-2 gap-2 text-sm">
          {seoChecks(d).map((c) => (
            <li className="flex gap-2 items-center" key={c.text}>
              {c.ok ? <CheckCircle2 className="text-success" size={16} /> : <Circle size={16} />}
              {c.text}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
