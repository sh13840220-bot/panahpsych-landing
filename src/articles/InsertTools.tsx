import React, { useEffect, useRef, useState } from 'react';
import { ChartColumnIncreasing, ChartLine, Check, Plus, Trash2, Upload, X } from 'lucide-react';
import { Alert, Button, Field, Input, Select } from '../ui';
import { errorText, faNum, uploadArticleImage, type Ref } from '../lib/articles';
import { type Chart, chartHtml, chartText, validChart } from '../lib/articleCharts';
import { motifs, palettes, type Suggestions } from '../lib/articleStudio';
import { esc } from '../lib/markdown';
import { Artwork, exportArtwork } from './Artwork';

export function Sheet({
  title,
  close,
  children,
  busy = false,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      dir="rtl"
      aria-label={title}
      className="studio-sheet"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-black">{title}</h2>
        <button type="button" className="studio-tool" onClick={close} disabled={busy} aria-label="بستن">
          <X />
        </button>
      </header>
      <div className="studio-sheet-body space-y-4">{children}</div>
    </dialog>
  );
}

export function ChartView({ chart }: { chart: Chart }) {
  return <div dangerouslySetInnerHTML={{ __html: chartHtml(chart, esc) }} />;
}

export interface Insert {
  type: 'chart' | 'inline' | 'cover' | 'link';
  start: number;
  end: number;
  chart?: Chart;
  evidence?: string[];
  art?: Suggestions['artwork'];
  image?: { url: string; alt: string };
  label?: string;
}

type ToolProps = { request: Insert; close: () => void; insert: (md: string) => void };

export function ChartTool({ request, close, insert, refs }: ToolProps & { refs: Ref[] }) {
  const [chart, set] = useState<Chart>(
    request.chart || {
      kind: 'bar',
      title: '',
      unit: '',
      source: '',
      points: [
        { label: '', value: '' },
        { label: '', value: '' },
      ],
    },
  );
  const update = (patch: Partial<Chart>) => set({ ...chart, ...patch });
  const valid = validChart(chart);
  const preview = {
    ...chart,
    source: chart.source || 'منبع را وارد کنید',
    title: chart.title || 'عنوان نمودار',
    unit: chart.unit || 'واحد',
  };
  return (
    <Sheet title={request.end > request.start ? 'ویرایش نمودار' : 'افزودن نمودار'} close={close}>
      {!!request.evidence?.length && (
        <Alert tone="warning" title="داده‌ها را با متن و منبع اصلی تطبیق دهید">
          {[...new Set(request.evidence)].map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </Alert>
      )}
      <div className="studio-switch">
        <button aria-pressed={chart.kind === 'bar'} onClick={() => update({ kind: 'bar' })}>
          <ChartColumnIncreasing />
          میله‌ای
        </button>
        <button aria-pressed={chart.kind === 'line'} onClick={() => update({ kind: 'line' })}>
          <ChartLine />
          روند زمانی
        </button>
      </div>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-2">
        <Field label="عنوان نمودار" htmlFor="plot-name">
          <Input
            id="plot-name"
            value={chart.title}
            onChange={(e) => update({ title: e.target.value })}
            maxLength={100}
          />
        </Field>
        <Field label="واحد" htmlFor="plot-unit">
          <Input
            id="plot-unit"
            value={chart.unit}
            onChange={(e) => update({ unit: e.target.value })}
            maxLength={30}
            placeholder="درصد"
          />
        </Field>
      </div>
      <p className="studio-hint">
        ۲ تا ۱۲ ردیف با برچسب‌های متفاوت و عدد نامنفی بنویسید. ارقام فارسی هم پذیرفته می‌شوند.
        {chart.kind === 'line' && ' ترتیب زمان از راست به چپ است.'}
      </p>
      <div className="space-y-2">
        {chart.points.map((p, i) => (
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_44px] gap-2" key={i}>
            {(['label', 'value'] as const).map((field) => (
              <Input
                key={field}
                aria-label={(field === 'label' ? 'برچسب ' : 'مقدار ') + faNum(i + 1)}
                placeholder={field === 'label' ? 'برچسب' : 'مقدار'}
                maxLength={field === 'label' ? 48 : 14}
                inputMode={field === 'label' ? 'text' : 'decimal'}
                value={p[field]}
                onChange={(e) =>
                  update({ points: chart.points.map((x, j) => (j === i ? { ...p, [field]: e.target.value } : x)) })
                }
              />
            ))}
            <button
              className="studio-tool"
              aria-label={'حذف ردیف ' + faNum(i + 1)}
              disabled={chart.points.length === 2}
              onClick={() => update({ points: chart.points.filter((_, j) => i !== j) })}
            >
              <Trash2 />
            </button>
          </div>
        ))}
      </div>
      <Button
        size="sm"
        variant="secondary"
        disabled={chart.points.length >= 12}
        onClick={() => update({ points: [...chart.points, { label: '', value: '' }] })}
      >
        <Plus size={16} />
        افزودن ردیف
      </Button>
      <Field label="منبع داده‌ها" htmlFor="plot-source">
        <Input
          id="plot-source"
          list="sources"
          placeholder="نام پژوهش و سال، یا انتخاب از منابع مقاله"
          value={chart.source}
          onChange={(e) => update({ source: e.target.value })}
          maxLength={180}
        />
        <datalist id="sources">
          {refs.map((r, i) => (
            <option key={i} value={[r.title, r.year].filter(Boolean).join('، ').slice(0, 180)} />
          ))}
        </datalist>
      </Field>
      {validChart(preview) ? (
        <ChartView chart={preview} />
      ) : (
        <p className="studio-hint">
          برای پیش‌نمایش، برچسب و مقدار هر ردیف را کامل کنید. درصد باید بین صفر و صد باشد. از نشانه‌های | و &lt; و &gt;
          استفاده نکنید.
        </p>
      )}
      <Button fullWidth disabled={!valid} onClick={() => insert(chartText(chart))}>
        <Check size={18} />
        {request.end > request.start ? 'ذخیره نمودار' : 'درج نمودار'}
      </Button>
    </Sheet>
  );
}

export function ImageTool({
  request,
  close,
  insert,
  userId,
  cover,
}: ToolProps & { userId: string; cover: (url: string, alt: string) => void }) {
  const [mode, setMode] = useState(request.art ? 'draw' : request.image ? 'existing' : 'upload');
  const [motif, setMotif] = useState(request.art?.motif || 'growth');
  const [palette, setPalette] = useState(request.art?.palette || 'sage');
  const [alt, setAlt] = useState(request.art?.alt || request.image?.alt || '');
  const [file, setFile] = useState<File>();
  const [local, setLocal] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const art = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLocal(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const apply = async () => {
    setBusy(true);
    setError('');
    try {
      const url =
        mode === 'existing'
          ? request.image!.url
          : await uploadArticleImage(
              mode === 'draw' ? await exportArtwork(art.current!.querySelector('svg')!) : file!,
              userId,
            );
      const text = alt.trim().replace(/[[\]]/g, '');
      if (request.type === 'cover') cover(url, text);
      else insert('![' + text + '](' + url + ')');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet title={request.type === 'cover' ? 'تصویر روی جلد' : 'تصویر میان متن'} close={close} busy={busy}>
      <fieldset disabled={busy} className="space-y-4 min-w-0">
        <div className="studio-switch">
          <button
            aria-pressed={mode === 'upload'}
            onClick={() => {
              setMode('upload');
              setAlt('');
            }}
          >
            <Upload />
            بارگذاری
          </button>
          <button
            aria-pressed={mode === 'draw'}
            onClick={() => {
              setMode('draw');
              setAlt(motifs[motif]);
            }}
          >
            تصویرسازی
          </button>
        </div>
        {mode === 'draw' ? (
          <>
            <div ref={art}>
              <Artwork motif={motif} palette={palette} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="طرح" htmlFor="motif">
                <Select
                  id="motif"
                  value={motif}
                  onChange={(e) => {
                    const key = e.target.value as typeof motif;
                    setMotif(key);
                    setAlt(motifs[key]);
                  }}
                >
                  {Object.entries(motifs).map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="رنگ‌بندی" htmlFor="palette">
                <Select id="palette" value={palette} onChange={(e) => setPalette(e.target.value as typeof palette)}>
                  {Object.entries(palettes).map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </>
        ) : mode === 'existing' ? (
          <img src={request.image!.url} alt="" className="studio-photo" />
        ) : (
          <>
            <Field label="انتخاب تصویر" hint="JPG، PNG، WebP یا AVIF تا ۳ مگابایت" htmlFor="local-photo">
              <input
                type="file"
                id="local-photo"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="w-full"
                onChange={(e) => {
                  setFile(e.target.files?.[0]);
                  setError('');
                }}
              />
            </Field>
            {file && local && <img className="studio-photo" alt="" src={local} />}
          </>
        )}
        <Field
          label="متن جایگزین تصویر"
          htmlFor="photo-alt"
          hint="آنچه در تصویر دیده می‌شود را در یک جملهٔ کوتاه توصیف کنید."
        >
          <Input id="photo-alt" maxLength={160} value={alt} onChange={(e) => setAlt(e.target.value)} />
        </Field>
        <p className="studio-hint">
          تصویر پس از بارگذاری پیوند عمومی دارد. از تصویر یا اطلاعات قابل شناسایی مراجع استفاده نکنید.
        </p>
        {error && <Alert tone="error">{error}</Alert>}
        <Button
          fullWidth
          loading={busy}
          disabled={(mode === 'upload' && !file) || alt.replace(/[[\]]/g, '').trim().length < 5}
          onClick={apply}
        >
          {request.type === 'cover' ? 'انتخاب برای جلد' : 'درج تصویر'}
        </Button>
      </fieldset>
    </Sheet>
  );
}

export function LinkTool({ request, insert, close }: ToolProps) {
  const [label, setLabel] = useState(request.label || '');
  const [href, setHref] = useState('');
  const valid =
    !!label.trim() && !/[\n\[\]]/.test(label) && /^https?:\/\/[^\s<>"()]+$/.test(href) && URL.canParse(href);
  return (
    <Sheet title="درج پیوند" close={close}>
      <Field label="متن پیوند" htmlFor="link-text">
        <Input id="link-text" value={label} onChange={(e) => setLabel(e.target.value)} />
      </Field>
      <Field label="نشانی پیوند" htmlFor="link-url">
        <Input
          id="link-url"
          value={href}
          dir="ltr"
          type="url"
          placeholder="https://"
          onChange={(e) => setHref(e.target.value)}
        />
      </Field>
      <Button disabled={!valid} onClick={() => insert('[' + label.trim() + '](' + href + ')')}>
        درج پیوند
      </Button>
    </Sheet>
  );
}
