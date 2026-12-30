import React, { useState } from 'react';
import { ArrowLeft, ChevronLeft, Sparkles } from 'lucide-react';
import { Alert, Button } from '../ui';
import { faNum } from '../lib/articles';
import { afterParagraph, findSpan, type AssistTab, type Draft, type Suggestions } from '../lib/articleStudio';
import { Artwork } from './Artwork';
import { ChartView, Sheet, type Insert } from './InsertTools';

const sections = { seo: 'سئو', writing: 'نگارش', art: 'تصویرسازی', chart: 'نمودار' };
const tabs = Object.keys(sections) as AssistTab[];
const hints = {
  seo: 'عنوان، توضیحات و برچسب‌ها',
  writing: 'بازنویسی و ساده‌سازی جمله‌ها',
  art: 'طرح جلد و تصویر میان متن',
  chart: 'تبدیل داده‌های متن به نمودار',
};
function Glyph({ name }: { name: AssistTab }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={32}
      height={32}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <circle cx="18" cy="15" r="13" fill="currentColor" opacity=".12" stroke="none" />
      {name === 'seo' ? (
        <>
          <circle cx="14" cy="14" r="9" />
          <path d="m21 21 7 7M9 16l4-4 3 3 4-5" />
        </>
      ) : name === 'art' ? (
        <>
          <rect x="4" y="6" width="24" height="21" rx="5" />
          <path d="m5 23 8-8 7 7 4-4 4 4" />
          <circle cx="21" cy="12" r="2" fill="currentColor" />
        </>
      ) : name === 'chart' ? (
        <path d="M5 26h23M8 21v-6h3v6m4 0V6h3v15m4 0v-9h3v9" />
      ) : (
        <path d="M5 23 7 16 21 3q2-1 5 2t1 5L13 23l-8 2Zm13-17 6 6M6 17l6 6M17 27h10" />
      )}
    </svg>
  );
}

export function AssistMenu({ open, disabled }: { open: (name: AssistTab) => void; disabled: boolean }) {
  return (
    <section className="studio-advisor studio-box">
      <div className="studio-advisor-heading">
        <img src="/articles-garden.avif" alt="" width="140" height="94" loading="lazy" decoding="async" />
        <h2>
          <Sparkles size={20} />
          دستیار هوشمند
        </h2>
        <p>کجا کمک می‌خواهید؟</p>
      </div>
      {tabs.map((name) => (
        <button className={'studio-assist-row tone-' + name} key={name} onClick={() => open(name)} disabled={disabled}>
          <Glyph name={name} />
          <span>
            <b>{sections[name]}</b>
            <small>{hints[name]}</small>
          </span>
          <ChevronLeft size={17} />
        </button>
      ))}
    </section>
  );
}

interface Props {
  draft: Draft;
  initial: AssistTab;
  close: () => void;
  busy: boolean;
  error: string;
  selection: string;
  wc: number;
  data: Suggestions | null;
  run: () => void;
  apply: (patch: Partial<Draft>) => void;
  request: (tool: Insert) => void;
}

export function Assistant({ draft: d, initial, close, busy, error, selection, wc, data, run, apply, request }: Props) {
  const [tab, setTab] = useState(initial);
  const [choice, choose] = useState(0);
  const art = data?.artwork;
  const place = (phrase: string) => {
    const at = afterParagraph(d.body, phrase);
    return { start: at, end: at };
  };
  const where = (phrase: string) => (
    <p className="studio-hint">{findSpan(d.body, phrase) ? 'پس از بند «' + phrase + '»' : 'در پایان متن'}</p>
  );
  const seo: Partial<Draft> = data
    ? {
        seo_title: data.titles[choice] || data.titles[0],
        ...(data.meta ? { meta_description: data.meta } : {}),
        ...(data.keyword ? { focus_keyword: data.keyword } : {}),
        tags: [...new Set([...d.tags, ...data.tags])].slice(0, 8),
      }
    : {};
  const action = (title: string, patch: Partial<Draft>) => (
    <Button size="sm" variant="secondary" onClick={() => apply(patch)}>
      {title}
      <ArrowLeft size={16} />
    </Button>
  );
  return (
    <Sheet title="دستیار هوشمند پناه" close={close} busy={busy}>
      <div className="studio-switch">
        {tabs.map((name) => (
          <button key={name} onClick={() => setTab(name)} aria-pressed={tab === name}>
            {sections[name]}
          </button>
        ))}
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {!data ? (
        <div className="studio-advice space-y-3">
          <Glyph name={tab} />
          <h3>{hints[tab]}</h3>
          <p>
            {tab === 'seo'
              ? 'عبارت جست‌وجو، سه عنوان و توضیح کوتاه را با هم مقایسه کنید. عنوان اصلی مقاله تغییر نمی‌کند.'
              : tab === 'writing'
                ? 'می‌توانید پیش از بررسی، جملهٔ مورد نظرتان را در متن انتخاب کنید. هر بازنویسی را با جملهٔ اصلی مقایسه کنید.'
                : tab === 'art'
                  ? 'دستیار از میان طرح‌ها و رنگ‌های پناه، تصویری متناسب با متن و جای آن را پیشنهاد می‌دهد.'
                  : 'اگر متن داده‌های قابل مقایسه داشته باشد، می‌توانید آن‌ها را با منبع تطبیق دهید و به نمودار تبدیل کنید.'}
          </p>
          {selection && <blockquote className="studio-quote">{selection.slice(0, 250)}</blockquote>}
          <p className="studio-hint">
            با درخواست شما پیش‌نویس ذخیره می‌شود و متن برای پیشنهاد در هر چهار بخش به Gemini فرستاده می‌شود. اطلاعات
            شناسایی مراجع را پیش از ارسال حذف کنید. هر بار یک نوبت از ۱۵ نوبت روزانه مصرف می‌شود.
          </p>
          {d.body.length > 30000 && (
            <p className="studio-hint">دستیار تا ۳۰ هزار نویسهٔ اول متن ساده را بررسی می‌کند.</p>
          )}
          {wc < 50 && (
            <p className="studio-hint">برای پیشنهاد دقیق‌تر، {faNum(50 - wc)} واژهٔ دیگر به متن اضافه کنید.</p>
          )}
          <Button fullWidth onClick={run} loading={busy} disabled={busy || wc < 50}>
            <Sparkles size={17} />
            {busy ? 'در حال بررسی متن…' : 'دریافت پیشنهادها'}
          </Button>
          {(tab === 'art' || tab === 'chart') && (
            <Button
              fullWidth
              variant="ghost"
              disabled={busy}
              onClick={() => request({ type: tab === 'art' ? 'inline' : 'chart', ...place('') })}
            >
              استفاده از ابزار دستی
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="studio-hint">
            قبل از اعمال، دقت علمی و معنای پیشنهاد را بررسی کنید. تغییرات در پیش‌نویس قابل بازگردانی‌اند.
          </p>
          {tab === 'seo' && (
            <div className="space-y-3">
              <h3>عنوان برای موتور جست‌وجو</h3>
              {data.titles.map((title, i) => (
                <label className="studio-option" key={title}>
                  <input type="radio" name="seo-choice" checked={i === choice} onChange={() => choose(i)} />
                  {title}
                </label>
              ))}
              <div className="studio-result">
                <small dir="ltr">panahpsych.ir › articles</small>
                <h3>{data.titles[choice] || data.titles[0]} | پناه</h3>
                <p>{data.meta}</p>
              </div>
              <p>عبارت کلیدی پیشنهادی «{data.keyword}»</p>
              <p className="studio-hint">برچسب‌های نهایی · {seo.tags?.join('، ')}</p>
              <Button fullWidth onClick={() => apply(seo)}>
                اعمال عنوان سئو، توضیحات، عبارت و برچسب‌ها
              </Button>
              <div className="flex flex-wrap gap-2">
                {action('فقط عنوان', { seo_title: seo.seo_title })}
                {data.meta && action('فقط توضیحات', { meta_description: data.meta })}
                {data.keyword && action('فقط عبارت کلیدی', { focus_keyword: data.keyword })}
                {data.tags.length > 0 && action('فقط برچسب‌ها', { tags: seo.tags })}
              </div>
            </div>
          )}
          {tab === 'writing' && (
            <div className="space-y-4">
              {data.edits.map((edit, i) => {
                const span = findSpan(d.body, edit.original);
                return (
                  <div key={i} className="studio-advice space-y-2">
                    <small>جملهٔ فعلی</small>
                    <p className="studio-quote">{edit.original}</p>
                    <b>پیشنهاد دستیار</b>
                    <p>{edit.replacement}</p>
                    <p className="studio-hint">{edit.reason}</p>
                    {span ? (
                      action('جایگزینی جمله', {
                        body: d.body.slice(0, span.start) + edit.replacement + d.body.slice(span.end),
                      })
                    ) : (
                      <small>جمله تغییر کرده است.</small>
                    )}
                  </div>
                );
              })}
              {!data.edits.length && (
                <p>جملهٔ یکتایی برای جایگزینی دقیق پیدا نشد. یک جمله از متن انتخاب کنید و دوباره بررسی کنید.</p>
              )}
              {data.excerpt && (
                <div className="studio-advice space-y-2">
                  <h3>خلاصهٔ پیشنهادی</h3>
                  <p>{data.excerpt}</p>
                  {action(d.excerpt ? 'جایگزینی خلاصه' : 'افزودن خلاصه', { excerpt: data.excerpt })}
                </div>
              )}
            </div>
          )}
          {tab === 'art' && (
            <div className="space-y-3">
              {art ? (
                <>
                  <Artwork motif={art.motif} palette={art.palette} />
                  <p>{art.brief}</p>
                  {where(art.anchor)}
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => request({ type: 'inline', art, ...place(art.anchor) })}>
                      تنظیم و درج در متن
                    </Button>
                    <Button variant="secondary" onClick={() => request({ type: 'cover', art, ...place('') })}>
                      تنظیم برای جلد
                    </Button>
                  </div>
                </>
              ) : (
                <p>طرح متناسبی دریافت نشد.</p>
              )}
            </div>
          )}
          {tab === 'chart' && (
            <div className="space-y-3">
              <p>{data.chartTip || 'برای نمودار، داده و منبع مشخص وارد کنید.'}</p>
              {data.chart && (
                <>
                  <ChartView chart={{ ...data.chart, source: 'نیازمند تأیید شما' }} />
                  {where(data.chartAnchor)}
                </>
              )}
              <Button
                onClick={() =>
                  request({
                    type: 'chart',
                    chart: data.chart || undefined,
                    evidence: data.evidence,
                    ...place(data.chartAnchor),
                  })
                }
              >
                {data.chart ? 'بررسی داده و درج نمودار' : 'ورود دستی داده‌ها'}
              </Button>
            </div>
          )}
          {['seo', 'writing'].includes(tab) && !!data.tips.length && (
            <ul className="studio-hint list-disc ps-5">
              {data.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center justify-between gap-1">
            <small>{data.remaining !== undefined && faNum(data.remaining) + ' نوبت دیگر امروز'}</small>
            <Button
              loading={busy}
              disabled={busy || wc < 50}
              variant="ghost"
              onClick={() => {
                choose(0);
                run();
              }}
            >
              بررسی دوبارهٔ متن
            </Button>
          </div>
        </>
      )}
    </Sheet>
  );
}
