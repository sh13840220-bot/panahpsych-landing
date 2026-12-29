// Run with node --import tsx tests/article-studio.mjs. Only synthetic data and mocked HTTP.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { articleBlocks, chartText, digits, validChart, proseWords, spliceProse } from '../src/lib/articleCharts.ts';
import { afterParagraph, readAssist, EMPTY, seoChecks } from '../src/lib/articleStudio.ts';
import { IMAGE_PREFIX, renderMarkdown } from '../src/lib/markdown.ts';

const body = 'تمرین آغاز شد. گروه الف ۱۵ دقیقه و گروه ب ۲۱ دقیقه گفت‌وگو کردند.\n\nپایان گفت‌وگو';
const points = [
  { label: 'گروه الف', value: '۱۵' },
  { label: 'گروه ب', value: '۲۱' },
];
const chart = { kind: 'bar', title: 'زمان تمرین', unit: 'دقیقه', source: 'کارگاه آزمایشی', points };
const inline = '![تصویر تمرین](' + IMAGE_PREFIX + 'example/image.webp)';
const content = body + '\n\n' + chartText(chart) + '\n\n' + inline + '\n\n## عنوان\n## عنوان';
assert.equal(digits('٢۳٫۹'), '23.9');
assert.equal(proseWords(inline + '\n' + chartText(chart)), 0);
assert.equal(articleBlocks(spliceProse(inline, 0, 0, '**متن**').body)[1].type, 'image');
assert.equal(articleBlocks(spliceProse(inline, inline.length, inline.length, 'متن').body)[1].type, 'image');
assert.equal(
  articleBlocks(content)
    .map((b) => b.raw)
    .join(''),
  content,
);
assert.deepEqual(
  articleBlocks(content).map((b) => b.type),
  ['text', 'chart', 'text', 'image', 'text'],
);
const { html, headings } = renderMarkdown(content);
assert(html.includes('pnh-chart-bar') && html.includes('۱۵') && html.includes('کارگاه آزمایشی'));
assert(html.includes('alt="تصویر تمرین"'));
assert.equal(new Set(headings.map((h) => h.id)).size, 2);
assert(renderMarkdown(chartText({ ...chart, kind: 'line' })).html.includes('<polyline'));
for (const value of ['-2', '1e3', '1.2.3', 'Infinity', '1"', '۲۵۰۰۰۰۰۰۰۰۰۰']) {
  assert(!validChart({ ...chart, points: [points[0], { label: 'ب', value }] }));
}
assert(!validChart({ ...chart, source: '' }));
assert(!validChart({ ...chart, points: [points[0], points[0]] }));
assert(!validChart({ ...chart, unit: 'درصد', points: [points[0], { label: 'ب', value: '۱۰۱' }] }));
assert(!renderMarkdown(chartText(chart).replace('گروه الف', '<img src=x>')).html.includes('<img'));
assert(!renderMarkdown(chartText(chart).replace('گروه الف', '" onfocus="')).html.includes('" onfocus='));
assert(!renderMarkdown(':::chart bar | داده | واحد | منبع\nالف | 1\n:::').html.includes('pnh-chart'));
assert.equal(afterParagraph(body, 'تمرین آغاز شد.'), body.indexOf('\n'));
assert.equal(afterParagraph(body, 'عبارت گمشده'), body.length);
const edit = { original: 'تمرین آغاز شد.', replacement: 'تمرین شروع شد.', reason: 'ساده‌نویسی' };
const sample = {
  titles: ['عنوان آزمایشی'],
  edits: [edit],
  chart: { ...chart, points: points.map((p) => ({ ...p, evidence: body.split('\n')[0] })) },
};
assert.equal(readAssist(sample, body).edits.length, 1);
assert.equal(readAssist(sample, body + body).edits.length, 0);
assert.equal(readAssist(sample, body).chart.source, '');
assert.equal(readAssist({ ...sample, edits: [{ ...edit, replacement: 'تمرین ۲ آغاز شد.' }] }, body).edits.length, 0);
assert.equal(readAssist({ ...sample, artwork: { motif: 'constructor', palette: 'sage' } }, body).artwork, null);
assert.equal(readAssist(sample, '').chart, null);
assert.equal(
  readAssist(
    {
      ...sample,
      chart: { ...sample.chart, points: sample.chart.points.map((p, i) => ({ ...p, value: points[1 - i].value })) },
    },
    body,
  ).chart,
  null,
);
assert.equal(
  readAssist(
    {
      ...sample,
      chart: { ...sample.chart, points: [sample.chart.points[0], { ...sample.chart.points[1], value: '۱' }] },
    },
    body,
  ).chart,
  null,
);
assert.throws(() => readAssist(null, body), /ai_failed/);
assert(seoChecks({ ...EMPTY, focus_keyword: 'گفت و گو', title: 'گفت‌و‌گو' })[0].ok);

// Exercise the real Worker using the app shell as supplied by the project.
// Load the Worker at runtime. Its separate tsconfig owns the Cloudflare ambient types.
const { default: worker } = await import(new URL('../worker/index.ts', import.meta.url).href);
const shell = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const env = {
  ASSETS: { fetch: async () => new Response(shell) },
  SUPABASE_URL: 'https://test.invalid',
  SUPABASE_PUBLISHABLE_KEY: 'test',
};
const ctx = { waitUntil() {} };
const get = async (path) => (await worker.fetch(new Request('https://panahpsych.ir' + path), env, ctx)).text();
const post = {
  title: 'عنوان آزمایشی',
  seo_title: 'عنوان جست‌وجو',
  excerpt: 'آزمون',
  meta_description: 'خلاصهٔ آزمایشی',
  body: content,
  slug: 'demo',
  category: 'work',
  category_name: 'نمونه',
  author: { name: 'نویسنده', slug: 'test' },
  tags: [],
  cover_url: IMAGE_PREFIX + 'test/1.webp',
  cover_alt: 'تصویر روی جلد',
  refs: [],
};
const previousFetch = globalThis.fetch;
try {
  globalThis.fetch = async (url) =>
    Response.json(
      String(url).endsWith('articles_list')
        ? { count: 17, rows: [post] }
        : String(url).endsWith('article_categories_list')
          ? []
          : post,
    );
  const output = await get('/articles/demo');
  for (const name of ['og:title', 'og:image', 'og:description', 'twitter:image', 'twitter:title']) {
    assert.equal(output.split('="' + name + '"').length, 2, name);
  }
  assert(output.includes('content="تصویر روی جلد"'));
  assert(output.includes('content="عنوان جست‌وجو | پناه"'));
  assert(output.includes('pnh-chart-bar') && output.includes('alt="تصویر روی جلد"'));
  assert(output.includes('"@type":"BlogPosting"'));
  assert((await get('/articles/write')).includes('noindex, nofollow'));
  assert((await get('/articles/mine')).includes('noindex, nofollow'));
  assert((await get('/articles?q=test')).includes('noindex, nofollow'));
  const list = await get('/articles');
  assert(list.includes('/articles?page=2'));
  assert(list.includes('articles_list:::::new:0:12'));
} finally {
  globalThis.fetch = previousFetch;
}
console.log('Article studio, AI validation and edge metadata tests passed');
