// Tiny, safe Markdown -> HTML for articles. Shared by the React pages and the SEO Worker.
// Everything is HTML-escaped first; only whitelisted constructs become tags.
// shortcut: no tables/code blocks/nested lists, add them if authors ask.

export const IMAGE_PREFIX = 'https://acacyggmexbcbuggzwba.supabase.co/storage/v1/object/public/article-images/';

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const headingId = (text: string, i: number) =>
  'h-' + (text.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 50) || i);

function inline(src: string) {
  let s = esc(src);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) =>
    url.startsWith(IMAGE_PREFIX) ? `<img src="${url}" alt="${alt}" loading="lazy" decoding="async">` : '');
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, text, url) =>
    `<a href="${url}" target="_blank" rel="nofollow ugc noopener">${text}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return s;
}

export interface Heading { id: string; text: string; level: 2 | 3 }

export function renderMarkdown(md: string): { html: string; headings: Heading[] } {
  const out: string[] = [];
  const headings: Heading[] = [];
  let list: 'ul' | 'ol' | null = null;
  let para: string[] = [];
  const flushPara = () => { if (para.length) out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; };
  const closeList = () => { if (list) out.push(`</${list}>`); list = null; };

  for (const raw of (md || '').replace(/\r/g, '').split('\n')) {
    const line = raw.trimEnd();
    let m: RegExpMatchArray | null;
    if (!line.trim()) { flushPara(); closeList(); continue; }
    if ((m = line.match(/^(#{2,3})\s+(.+)$/))) {
      flushPara(); closeList();
      const level = m[1].length as 2 | 3;
      const text = m[2].replace(/[*_`]/g, '').trim();
      const id = headingId(text, headings.length);
      headings.push({ id, text, level });
      out.push(`<h${level} id="${esc(id)}">${inline(m[2])}</h${level}>`);
    } else if ((m = line.match(/^\s*(?:[-*]|(\d+)[.)])\s+(.+)$/))) {
      flushPara();
      const kind = m[1] ? 'ol' : 'ul';
      if (list !== kind) { closeList(); out.push(`<${kind}>`); list = kind; }
      out.push(`<li>${inline(m[2])}</li>`);
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      flushPara(); closeList();
      out.push(`<blockquote><p>${inline(m[1])}</p></blockquote>`);
    } else {
      closeList();
      para.push(line);
    }
  }
  flushPara(); closeList();
  return { html: out.join('\n').replace(/<\/blockquote>\n<blockquote>/g, ''), headings };
}

// Self-check lives in tests/articles.mjs so both Vite and Cloudflare Workers compile cleanly.
