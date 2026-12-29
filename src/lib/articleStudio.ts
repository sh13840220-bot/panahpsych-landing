import type { Ref } from './articles';
import { articleBlocks, digits, validChart, type Chart } from './articleCharts';

export interface Draft {
  id?: string;
  status: string;
  is_live?: boolean;
  slug?: string | null;
  title: string;
  excerpt: string;
  body: string;
  cover_url: string | null;
  cover_alt: string;
  category: string;
  tags: string[];
  refs: Ref[];
  seo_title: string;
  meta_description: string;
  focus_keyword: string;
  ai_review?: {
    summary_fa?: string;
    suggestions_fa?: string[];
    overall_score?: number;
    scores?: Record<string, number>;
    flags?: { category: string; severity: string; explanation_fa: string; excerpt?: string }[];
  } | null;
  editor_note?: string;
}

export const EMPTY: Draft = {
  status: 'draft',
  title: '',
  excerpt: '',
  body: '',
  cover_url: null,
  cover_alt: '',
  category: '',
  tags: [],
  refs: [],
  seo_title: '',
  meta_description: '',
  focus_keyword: '',
};
export const motifs = {
  growth: 'جوانه در میان تپه‌ها',
  bridge: 'پل میان دو کرانه',
  balance: 'تعادل سنگ‌ها',
  horizon: 'طلوع پشت کوه‌ها',
};
export const palettes = { sage: 'سبز', dusk: 'نیلی', clay: 'آجری' };
export type Motif = keyof typeof motifs;
export type Palette = keyof typeof palettes;
export type AssistTab = 'seo' | 'writing' | 'art' | 'chart';

export function findSpan(body: string, phrase: string) {
  const start = body.indexOf(phrase);
  const end = start + phrase.length;
  if (phrase.length < 5 || start < 0 || body.indexOf(phrase, start + 1) !== -1) return null;
  if (!articleBlocks(body).some((b) => b.type === 'text' && b.start <= start && b.end >= end)) return null;
  return { start, end };
}

export function afterParagraph(body: string, phrase: string) {
  const span = findSpan(body, phrase);
  if (!span) return body.length;
  const next = body.indexOf('\n', span.end);
  return next === -1 ? body.length : next;
}

const clean = (s: unknown, n: number) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '');
const strings = (arr: unknown, n: number, limit: number) =>
  Array.isArray(arr)
    ? [
        ...new Set(
          arr
            .slice(0, limit)
            .map((s) => clean(s, n))
            .filter(Boolean),
        ),
      ]
    : [];
const numbers = (s: string) =>
  digits(s)
    .match(/[+−-]?\d+(?:[.,٬]\d+)*[%٪]?/g)
    ?.join('|') || '';
type Entry = Record<string, unknown>;
const record = (obj: unknown): Entry => (obj && typeof obj === 'object' ? (obj as Entry) : {});

// Model output is a proposal. Apply only unambiguous spans, never whole model-generated drafts.
export function readAssist(input: unknown, body: string) {
  const r = record(input),
    art = record(r.artwork),
    chart = record(r.chart);
  const titles = strings(r.titles, 80, 3);
  if (!titles.length) throw new Error('ai_failed');
  const edits = (Array.isArray(r.edits) ? r.edits : []).slice(0, 3).flatMap((raw) => {
    const e = record(raw),
      original = clean(e.original, 1000),
      replacement = clean(e.replacement, 1400);
    if (
      !original ||
      !replacement ||
      original === replacement ||
      !findSpan(body, original) ||
      original !== e.original ||
      replacement !== e.replacement ||
      numbers(original) !== numbers(replacement) ||
      /[<>\[\]*#]|https?:|:::/.test(original + replacement)
    )
      return [];
    return [{ original, replacement, reason: clean(e.reason, 240) }];
  });
  const points = (Array.isArray(chart.points) ? chart.points : []).map((raw) => {
    const p = record(raw);
    return { label: clean(p.label, 48), value: clean(p.value, 20), evidence: clean(p.evidence, 400) };
  });
  const proposal: Chart = {
    kind: chart.kind === 'line' ? 'line' : 'bar',
    title: clean(chart.title, 100),
    unit: clean(chart.unit, 30),
    source: '',
    points,
  };
  const supported =
    validChart({ ...proposal, source: 'pending' }) &&
    points.every((p) => {
      if (!p.evidence.includes(p.label) || !body.includes(p.evidence)) return false;
      // Confine the value to its own label, even when two labels share one quote.
      const tail = p.evidence.slice(p.evidence.indexOf(p.label) + p.label.length);
      const next = points
        .filter((other) => other !== p)
        .map((other) => tail.indexOf(other.label))
        .filter((index) => index >= 0);
      const fragment = tail.slice(0, Math.min(tail.length, ...next));
      const tokens = digits(fragment).match(/[+\-−]?\d+(?:[.,٬]\d+)*/g) || [];
      return tokens.length === 1 && tokens[0] === digits(p.value);
    });
  return {
    titles,
    edits,
    meta: clean(r.meta_description, 180),
    keyword: clean(r.focus_keyword, 60),
    excerpt: clean(r.excerpt, 320),
    tags: strings(r.tags, 40, 8),
    tips: strings(r.tips_fa, 300, 4),
    remaining: typeof r.remaining === 'number' ? r.remaining : undefined,
    artwork:
      typeof art.motif === 'string' &&
      typeof art.palette === 'string' &&
      Object.hasOwn(motifs, art.motif) &&
      Object.hasOwn(palettes, art.palette)
        ? {
            motif: art.motif as Motif,
            palette: art.palette as Palette,
            alt: clean(art.alt, 160),
            brief: clean(art.brief, 450),
            anchor: clean(art.anchor, 350),
          }
        : null,
    chart: supported ? proposal : null,
    evidence: supported ? points.map((p) => p.evidence) : [],
    chartTip:
      points.length && !supported
        ? 'اعداد یا برچسب‌ها با متن تطبیق نداشتند. داده‌ها را از منبع وارد کنید.'
        : clean(chart.reason, 400),
    chartAnchor: clean(chart.anchor, 350),
  };
}
export type Suggestions = ReturnType<typeof readAssist>;

export function seoChecks(d: Draft) {
  const title = d.seo_title || d.title,
    description = d.meta_description || d.excerpt;
  const norm = (s: string) =>
    s
      .trim()
      .replace(/[\s‌]+/g, ' ')
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .toLowerCase();
  const key = norm(d.focus_keyword);
  return [
    { ok: !!key && norm(title).includes(key), text: 'عبارت کلیدی در عنوان' },
    { ok: !!key && norm(description).includes(key), text: 'عبارت کلیدی در توضیحات' },
    { ok: title.length >= 30 && title.length <= 65, text: 'عنوان بین ۳۰ تا ۶۵ نویسه' },
    { ok: description.length >= 110 && description.length <= 160, text: 'توضیحات بین ۱۱۰ تا ۱۶۰ نویسه' },
    { ok: /^##\s+\S/m.test(d.body), text: 'میان‌تیتر برای بخش‌های اصلی' },
  ];
}
