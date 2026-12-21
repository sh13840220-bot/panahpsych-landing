// Unit & XSS-security tests for the shared Markdown parser and SEO Worker helpers.
import assert from 'node:assert/strict';
import { esc, headingId, renderMarkdown } from '../src/lib/markdown.ts';

// 1. Escapes arbitrary HTML / XSS attempts
{
  const { html } = renderMarkdown('<script>alert(1)</script>\n<img src=x onerror=alert(1)>');
  assert(!html.includes('<script'), 'raw script tag must be escaped');
  assert(!html.includes('<img'), 'raw img tag must be escaped');
  assert(html.includes('&lt;img src=x onerror=alert(1)&gt;'), 'escaped img entity expected');
  assert(html.includes('&lt;script&gt;'), 'escaped script entity expected');
}

// 2. Rejects javascript: and non-http(s) links and untrusted image origins
{
  const { html } = renderMarkdown(
    '[کلیک](javascript:alert(1)) [امن](https://panahpsych.ir) ![بد](https://evil.example/x.png) ![خوب](https://acacyggmexbcbuggzwba.supabase.co/storage/v1/object/public/article-images/u1/a.webp)',
  );
  assert(!html.includes('href="javascript:'), 'javascript: link must not become an anchor');
  assert(html.includes('href="https://panahpsych.ir"'), 'https link should render');
  assert(html.includes('rel="nofollow ugc noopener"'), 'external links must carry ugc/nofollow');
  assert(!html.includes('evil.example'), 'external image origin must be stripped');
  assert(html.includes('article-images/u1/a.webp'), 'panah article-images bucket URL must render');
}

// 3. Renders Persian RTL headings, lists, blockquotes, bold/italic, and extracts TOC headings
{
  const md = [
    '## درمان اضطراب با CBT',
    'این یک متن **مهم** و *کلیدی* است.',
    '',
    '### گام‌های عملی',
    '- تمرین تنفس عمیق',
    '- ثبت افکار خودکار',
    '',
    '1. شناسایی فکر',
    '2. ارزیابی شواهد',
    '',
    '> اضطراب یک هیجان طبیعی است.',
  ].join('\n');
  const { html, headings } = renderMarkdown(md);
  assert.equal(headings.length, 2);
  assert.equal(headings[0].level, 2);
  assert.equal(headings[0].text, 'درمان اضطراب با CBT');
  assert.equal(headings[1].level, 3);
  assert(html.includes('<h2 id="h-درمان-اضطراب-با-CBT">'));
  assert(html.includes('<strong>مهم</strong>'));
  assert(html.includes('<em>کلیدی</em>'));
  assert(html.includes('<ul>\n<li>تمرین تنفس عمیق</li>'));
  assert(html.includes('<ol>\n<li>شناسایی فکر</li>'));
  assert(html.includes('<blockquote><p>اضطراب یک هیجان طبیعی است.</p></blockquote>'));
}

// 4. esc & headingId edge cases
assert.equal(esc(`a&b<c>d"e'f`), 'a&amp;b&lt;c&gt;d&quot;e&#39;f');
assert.equal(headingId('---', 4), 'h-4');

console.log('articles.mjs: all assertions passed');
