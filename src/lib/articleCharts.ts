// An editable, text-only block. Keep labels and data visible to moderation and non-JS readers.
export interface Chart {
  kind: 'bar' | 'line';
  title: string;
  unit: string;
  source: string;
  points: { label: string; value: string }[];
}

export const digits = (s: string) => s.replace(/[۰-۹٠-٩]/g, (c) => String(c.charCodeAt(0) & 15)).replace(/٫/g, '.');
const plain = (s: string, n: number) => !!s.trim() && s.length <= n && !/[|\r\n<>]/.test(s);
export const validValue = (s: string) => /^\d{1,9}(?:\.\d{1,4})?$/.test(digits(s.trim()));

export function validChart(c: Chart) {
  return (
    ['bar', 'line'].includes(c.kind) &&
    plain(c.title, 100) &&
    plain(c.source, 180) &&
    plain(c.unit, 30) &&
    c.points.length >= 2 &&
    c.points.length <= 12 &&
    new Set(c.points.map((p) => p.label.trim())).size === c.points.length &&
    c.points.every(
      (p) =>
        plain(p.label, 48) &&
        validValue(p.value) &&
        (!['درصد', '%', '٪'].includes(c.unit.trim()) || Number(digits(p.value)) <= 100),
    )
  );
}

export function chartText(c: Chart) {
  if (!validChart(c)) throw Error('invalid_chart');
  return [
    ':::chart ' + [c.kind, c.title.trim(), c.unit.trim(), c.source.trim()].join(' | '),
    ...c.points.map((p) => p.label.trim() + ' | ' + digits(p.value.trim())),
    ':::',
  ].join('\n');
}

function parseChart(lines: string[]): Chart | null {
  const header = lines[0]
    .slice(9)
    .split('|')
    .map((s) => s.trim());
  if (header.length !== 4 || (header[0] !== 'line' && header[0] !== 'bar')) return null;
  const points = [];
  for (const row of lines.slice(1, -1)) {
    const pair = row.split('|');
    if (pair.length !== 2) return null;
    points.push({ label: pair[0].trim(), value: pair[1].trim() });
  }
  const chart: Chart = { kind: header[0], title: header[1], unit: header[2], source: header[3], points };
  return validChart(chart) ? chart : null;
}

export const IMAGE_PREFIX = 'https://acacyggmexbcbuggzwba.supabase.co/storage/v1/object/public/article-images/';
export type Block = { start: number; end: number; raw: string } & (
  { type: 'text' } | { type: 'chart'; chart: Chart } | { type: 'image'; alt: string; url: string }
);

// Adjacent text areas preserve the original Markdown offsets, including at the ends of the draft.
export function articleBlocks(body: string) {
  const blocks: Block[] = [];
  let from = 0;
  const markers = /^:::chart [^\n]*\n(?:[^\n]*\n){2,12}:::\r?$|^!\[([^\]\n]*)\]\(([^)\s]+)\)\r?$/gm;
  for (const match of body.matchAll(markers)) {
    const raw = match[0],
      start = match.index!,
      end = start + raw.length;
    const chart = raw.startsWith(':::') ? parseChart(raw.split('\n')) : null;
    if (!chart && !match[2]?.startsWith(IMAGE_PREFIX)) continue;
    blocks.push({ type: 'text', start: from, end: start, raw: body.slice(from, start) });
    blocks.push(
      chart
        ? { type: 'chart', chart, start, end, raw }
        : { type: 'image', url: match[2], alt: match[1], start, end, raw },
    );
    from = end;
  }
  blocks.push({ type: 'text', start: from, end: body.length, raw: body.slice(from) });
  return blocks;
}

// Each side of a figure owns a line break. Preserve this even for older Markdown
// that starts with an image, or has no empty line between adjacent figures.
export function spliceProse(body: string, start: number, end: number, value: string) {
  const media = articleBlocks(body).filter((block) => block.type !== 'text');
  const before = media.some((block) => block.end === start) ? '\n' : '';
  const after = media.some((block) => block.start === end) ? '\n' : '';
  return {
    body: body.slice(0, start) + before + value + after + body.slice(end),
    caret: start + before.length + value.length,
  };
}

const colors = ['#368577', '#ce7249', '#5478ae', '#b08a35', '#9373a5', '#648e4e'];
const number = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 4 });

export function chartHtml(c: Chart, escape: (text: string) => string) {
  if (!validChart(c)) return '';
  const values = c.points.map((p) => Number(digits(p.value)));
  const max = Math.max(...values) || 1;
  const coords = values.map((n, i) => [580 - (i * 560) / (values.length - 1), 172 - (150 * n) / max]);
  const plot =
    c.kind === 'line'
      ? '<svg aria-hidden="true" viewBox="0 0 600 190" fill="none">' +
        '<path d="M20 22H580M20 97H580M20 172H580" stroke="currentColor" opacity=".2" stroke-dasharray="6 4"/>' +
        '<polyline points="' +
        coords.map((p) => p.join(',')).join(' ') +
        '" stroke="currentColor" stroke-width="3"/>' +
        coords
          .map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + colors[i % colors.length] + '"/>')
          .join('') +
        '</svg>'
      : '';
  const rows = c.points
    .map((p, i) => {
      const paint = colors[i % colors.length];
      const mark =
        c.kind === 'bar'
          ? '<span class="pnh-track"><i style="background:' +
            paint +
            ';width:' +
            (values[i] * 100) / max +
            '%"></i></span>'
          : '<i style="background:' + paint + '"></i>';
      return (
        '<li>' +
        (c.kind === 'line' ? mark : '') +
        '<bdi>' +
        escape(p.label) +
        '</bdi>' +
        (c.kind === 'bar' ? mark : '') +
        '<b>' +
        number.format(values[i]) +
        '</b></li>'
      );
    })
    .join('');
  return (
    '<figure class="pnh-chart pnh-chart-' +
    c.kind +
    '" dir="rtl"><figcaption>' +
    escape(c.title) +
    ' <small>(' +
    escape(c.unit) +
    ')</small></figcaption>' +
    plot +
    '<ol>' +
    rows +
    '</ol><small>منبع‌ داده‌ها — ' +
    escape(c.source) +
    '</small></figure>'
  );
}

// Prose length excludes image URLs and plot markup. Numeric points cannot fill the minimum word count.
export const proseWords = (text: string) =>
  articleBlocks(text).reduce(
    (n, block) =>
      block.type === 'text'
        ? n +
          (block.raw
            .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
            .replace(/\]\([^)]*\)/g, ' ')
            .match(/[^\s#*>`_~\[\]|\-]+/g)?.length || 0)
        : n,
    0,
  );
