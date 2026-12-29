// Tiny, safe Markdown -> HTML for articles. Shared by the React pages and the SEO Worker.
// Everything is HTML-escaped first; only whitelisted constructs become tags.
// shortcut: no tables/code blocks/nested lists, add them if authors ask.

import { articleBlocks, chartHtml, IMAGE_PREFIX } from './articleCharts';
export { IMAGE_PREFIX };

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const headingId = (text: string, i: number) =>
  'h-' +
  (text
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50) || i);

function inline(src: string) {
  // Match once so generated HTML can never be reinterpreted as nested Markdown.
  return esc(src).replace(
    /!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*/g,
    (_, alt, image, text, href, bold, italic) => {
      if (image)
        return image.startsWith(IMAGE_PREFIX)
          ? '<img src="' + image + '" alt="' + alt + '" loading="lazy" decoding="async">'
          : '';
      if (href) return '<a href="' + href + '" target="_blank" rel="nofollow ugc noopener">' + text + '</a>';
      return bold ? '<strong>' + bold + '</strong>' : '<em>' + italic + '</em>';
    },
  );
}

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function renderMarkdown(md: string): { html: string; headings: Heading[] } {
  const out: string[] = [];
  const headings: Heading[] = [];
  let list: 'ul' | 'ol' | null = null;
  let para: string[] = [];
  const flushPara = () => {
    if (para.length) out.push(`<p>${para.map(inline).join('<br>')}</p>`);
    para = [];
  };
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };

  const ids = new Set<string>();
  const suffix = new Map<string, number>();
  for (const block of articleBlocks((md || '').replace(/\r/g, ''))) {
    if (block.type !== 'text') {
      flushPara();
      closeList();
      out.push(block.type === 'chart' ? chartHtml(block.chart, esc) : '<figure>' + inline(block.raw) + '</figure>');
      continue;
    }
    for (const raw of block.raw.split('\n')) {
      const line = raw.trimEnd();
      let m: RegExpMatchArray | null;
      if (!line.trim()) {
        flushPara();
        closeList();
        continue;
      }
      if ((m = line.match(/^(#{2,3})\s+(.+)$/))) {
        flushPara();
        closeList();
        const level = m[1].length as 2 | 3;
        const text = m[2].replace(/[*_`]/g, '').trim();
        const base = headingId(text, headings.length);
        let id = base,
          next = suffix.get(base) ?? 2;
        while (ids.has(id)) id = base + '-' + next++;
        ids.add(id);
        suffix.set(base, next);
        headings.push({ id, text, level });
        out.push(`<h${level} id="${esc(id)}">${inline(m[2])}</h${level}>`);
      } else if ((m = line.match(/^\s*(?:[-*]|(\d+)[.)])\s+(.+)$/))) {
        flushPara();
        const kind = m[1] ? 'ol' : 'ul';
        if (list !== kind) {
          closeList();
          out.push(`<${kind}>`);
          list = kind;
        }
        out.push(`<li>${inline(m[2])}</li>`);
      } else if ((m = line.match(/^>\s?(.*)$/))) {
        flushPara();
        closeList();
        out.push(`<blockquote><p>${inline(m[1])}</p></blockquote>`);
      } else {
        closeList();
        para.push(line);
      }
    }
  }
  flushPara();
  closeList();
  return { html: out.join('\n').replace(/<\/blockquote>\n<blockquote>/g, ''), headings };
}

// Self-check lives in tests/articles.mjs so both Vite and Cloudflare Workers compile cleanly.
