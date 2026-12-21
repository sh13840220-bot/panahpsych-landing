// Cloudflare Worker for full Server-Side SEO on /articles*, dynamic /sitemap.xml, and /articles/feed.xml.
// Injects complete meta tags, OpenGraph, Twitter Cards, Schema.org JSON-LD, and semantic <noscript> article HTML
// directly into the built SPA shell so Googlebot, social crawlers, and readers all receive indexable content.
import { esc, renderMarkdown } from '../src/lib/markdown';

const SITE = 'https://panahpsych.ir';
const LOGO = `${SITE}/logo.webp`;

// Every existing static route from public/sitemap.xml preserved 1:1 plus /articles.
const STATIC_URLS: ReadonlyArray<{ path: string; changefreq: string; priority: string }> = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/booking', changefreq: 'weekly', priority: '0.9' },
  { path: '/assessments', changefreq: 'weekly', priority: '0.9' },
  { path: '/articles', changefreq: 'daily', priority: '0.9' },
  { path: '/assessments/mbti', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/bdi-ii', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/gad-7', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/dass-21', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/bai', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/scl-90', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/neo-ffi', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/neo', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/rosenberg', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/bar-on', changefreq: 'monthly', priority: '0.8' },
  { path: '/assessments/cfi', changefreq: 'monthly', priority: '0.8' },
  { path: '/collaboration', changefreq: 'monthly', priority: '0.7' },
];

interface SitemapArticle {
  slug: string;
  updated_at?: string;
  published_at?: string;
  title?: string;
  excerpt?: string;
  cover_url?: string | null;
  author?: string;
}

interface SitemapPayload {
  articles: SitemapArticle[];
  authors: { slug: string; updated_at?: string }[];
  categories: string[];
}

interface ArticleItem {
  slug: string;
  title: string;
  excerpt: string;
  body?: string;
  cover_url: string | null;
  cover_alt: string;
  category: string;
  category_name: string;
  tags: string[];
  refs?: { title: string; authors?: string; year?: string; url?: string }[];
  seo_title?: string;
  meta_description?: string;
  word_count?: number;
  published_at: string;
  updated_at: string;
  author: { slug: string; name: string; bio?: string; credentials?: string; avatar_url?: string | null };
}

async function sbRpc<T>(env: Env, fn: string, body: Record<string, unknown> = {}): Promise<T | null> {
  try {
    const res = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_PUBLISHABLE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cf: { cacheTtl: 120, cacheEverything: false },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (e) {
    console.error(JSON.stringify({ message: 'supabase_rpc_failed', fn, error: String(e) }));
    return null;
  }
}

function injectSeo(
  shell: string,
  meta: {
    title: string;
    description: string;
    canonical: string;
    image?: string | null;
    ogType?: string;
    noindex?: boolean;
    publishedTime?: string;
    modifiedTime?: string;
    jsonLd?: object[];
    bodyHtml?: string;
  },
): string {
  const img = meta.image || LOGO;
  const robots = meta.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const headTags = [
    `<meta property="og:site_name" content="پناه" />`,
    `<meta property="og:locale" content="fa_IR" />`,
    `<meta property="og:type" content="${esc(meta.ogType || 'website')}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(meta.canonical)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    `<link rel="alternate" type="application/rss+xml" title="مقالات روانشناسی پناه" href="${SITE}/articles/feed.xml" />`,
    ...(meta.publishedTime ? [`<meta property="article:published_time" content="${esc(meta.publishedTime)}" />`] : []),
    ...(meta.modifiedTime ? [`<meta property="article:modified_time" content="${esc(meta.modifiedTime)}" />`] : []),
    ...(meta.jsonLd || []).map(
      (ld) => `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    ),
  ].join('\n    ');

  let html = shell
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(meta.title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${esc(meta.description)}" />`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${robots}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${esc(meta.canonical)}" />`)
    .replace('</head>', `    ${headTags}\n  </head>`);

  if (meta.bodyHtml) {
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, `<noscript>${meta.bodyHtml}</noscript>`);
  }
  return html;
}

const isoDay = (s?: string) => (s ? s.slice(0, 10) : '2026-12-22');

function buildSitemapXml(data: SitemapPayload | null): string {
  const urls: string[] = STATIC_URLS.map(
    (u) =>
      `  <url><loc>${SITE}${u.path}</loc><lastmod>2026-12-22</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
  );
  for (const cat of data?.categories || []) {
    urls.push(
      `  <url><loc>${SITE}/articles/category/${encodeURIComponent(cat)}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
    );
  }
  for (const au of data?.authors || []) {
    urls.push(
      `  <url><loc>${SITE}/articles/author/${encodeURIComponent(au.slug)}</loc><lastmod>${esc(isoDay(au.updated_at))}</lastmod><changefreq>weekly</changefreq><priority>0.6</priority></url>`,
    );
  }
  for (const a of data?.articles || []) {
    urls.push(
      `  <url><loc>${SITE}/articles/${encodeURIComponent(a.slug)}</loc><lastmod>${esc(isoDay(a.updated_at || a.published_at))}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
    );
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
}

function buildRssXml(data: SitemapPayload | null): string {
  const items = (data?.articles || []).slice(0, 50).map((a) => {
    const link = `${SITE}/articles/${encodeURIComponent(a.slug)}`;
    const pub = a.published_at ? new Date(a.published_at).toUTCString() : new Date().toUTCString();
    return `    <item>
      <title>${esc(a.title || '')}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${esc(pub)}</pubDate>
      <description>${esc(a.excerpt || '')}</description>
      ${a.author ? `<author>${esc(a.author)}</author>` : ''}
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>مقالات روانشناسی و سلامت روان | پناه</title>
    <link>${SITE}/articles</link>
    <atom:link href="${SITE}/articles/feed.xml" rel="self" type="application/rss+xml" />
    <description>جدیدترین مقالات علمی روانشناسی و سلامت روان منتشرشده در پلتفرم پناه</description>
    <language>fa-IR</language>
${items.join('\n')}
  </channel>
</rss>`;
}

async function getShellHtml(request: Request, env: Env): Promise<string> {
  const shellReq = new Request(new URL('/index.html', request.url), { method: 'GET' });
  const res = await env.ASSETS.fetch(shellReq);
  return await res.text();
}

function htmlResponse(html: string, status = 200, cache = 'public, max-age=60, s-maxage=300'): Response {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': cache,
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : '/';

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return env.ASSETS.fetch(request);
    }

    if (path === '/articles-soon') {
      return Response.redirect(`${SITE}/articles`, 301);
    }

    if (path === '/sitemap.xml') {
      const data = await sbRpc<SitemapPayload>(env, 'article_sitemap');
      return new Response(buildSitemapXml(data), {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=300, s-maxage=900',
        },
      });
    }

    if (path === '/articles/feed.xml') {
      const data = await sbRpc<SitemapPayload>(env, 'article_sitemap');
      return new Response(buildRssXml(data), {
        headers: {
          'Content-Type': 'application/rss+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=300, s-maxage=900',
        },
      });
    }

    if (path === '/articles/write' || path.startsWith('/articles/write/') || path === '/articles/mine') {
      const shell = await getShellHtml(request, env);
      return htmlResponse(
        injectSeo(shell, {
          title: 'نویسندگی مقاله | پناه',
          description: 'انتشار رایگان مقالات علمی روانشناسی در پناه.',
          canonical: `${SITE}${path}`,
          noindex: true,
        }),
        200,
        'private, no-store',
      );
    }

    if (path === '/articles' || path.startsWith('/articles/category/') || path.startsWith('/articles/author/')) {
      const parts = path.split('/').filter(Boolean);
      const isCat = parts[1] === 'category' && parts[2];
      const isAuthor = parts[1] === 'author' && parts[2];
      const catSlug = isCat ? decodeURIComponent(parts[2]) : null;
      const authorSlug = isAuthor ? decodeURIComponent(parts[2]) : null;
      const page = Math.max(0, Number(url.searchParams.get('page') || 1) - 1);
      const hasSearchFilter = Boolean(url.searchParams.get('q') || url.searchParams.get('tag'));

      const [shell, list, authorInfo] = await Promise.all([
        getShellHtml(request, env),
        sbRpc<{ count: number; rows: ArticleItem[] }>(env, 'articles_list', {
          p_category: catSlug,
          p_author: authorSlug,
          p_page: page,
          p_size: 12,
        }),
        authorSlug
          ? sbRpc<{ slug: string; name: string; bio: string; avatar_url: string | null }>(env, 'article_author_public', {
              p_slug: authorSlug,
            })
          : Promise.resolve(null),
      ]);

      if (authorSlug && !authorInfo) {
        return htmlResponse(
          injectSeo(shell, {
            title: 'نویسنده پیدا نشد | پناه',
            description: 'این صفحه نویسنده وجود ندارد.',
            canonical: `${SITE}/articles`,
            noindex: true,
          }),
          404,
          'no-cache',
        );
      }

      const rows = list?.rows || [];
      const catName = isCat ? rows[0]?.category_name || catSlug! : '';
      const title = authorInfo
        ? `مقالات ${authorInfo.name} | پناه`
        : isCat
          ? `مقالات ${catName} | پناه`
          : 'مقالات روانشناسی و سلامت روان | پناه';
      const description = authorInfo
        ? authorInfo.bio || `مقالات منتشرشده ${authorInfo.name} در کلینیک روانشناسی پناه.`
        : 'مقالات علمی و معتبر روانشناسی، سلامت روان، روابط، خانواده و خودشناسی؛ بررسی‌شده با هوش مصنوعی و تأییدشده توسط تحریریه علمی پناه.';
      const canonical = `${SITE}${path}${page > 0 ? `?page=${page + 1}` : ''}`;

      const listHtml = `<main dir="rtl"><h1>${esc(title)}</h1><p>${esc(description)}</p><ul>${rows
        .map(
          (r) =>
            `<li><a href="${SITE}/articles/${encodeURIComponent(r.slug)}">${esc(r.title)}</a> — ${esc(r.excerpt)}</li>`,
        )
        .join('')}</ul></main>`;

      return htmlResponse(
        injectSeo(shell, {
          title,
          description,
          canonical,
          image: authorInfo?.avatar_url,
          noindex: hasSearchFilter,
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              name: title,
              description,
              url: canonical,
              inLanguage: 'fa-IR',
            },
          ],
          bodyHtml: listHtml,
        }),
      );
    }

    if (path.startsWith('/articles/')) {
      const slug = decodeURIComponent(path.slice('/articles/'.length));
      const [shell, article] = await Promise.all([
        getShellHtml(request, env),
        sbRpc<ArticleItem>(env, 'article_public', { p_slug: slug }),
      ]);

      if (!article) {
        return htmlResponse(
          injectSeo(shell, {
            title: 'مقاله پیدا نشد | پناه',
            description: 'این مقاله وجود ندارد یا هنوز منتشر نشده است.',
            canonical: `${SITE}/articles`,
            noindex: true,
          }),
          404,
          'no-cache',
        );
      }

      const canonical = `${SITE}/articles/${encodeURIComponent(article.slug)}`;
      const title = `${article.seo_title || article.title} | پناه`;
      const description = article.meta_description || article.excerpt;
      const rendered = renderMarkdown(article.body || '');
      const refsHtml = (article.refs || []).length
        ? `<section><h2>منابع علمی</h2><ol>${(article.refs || [])
            .map((r) => `<li>${esc([r.authors, r.year, r.title].filter(Boolean).join(' — '))}</li>`)
            .join('')}</ol></section>`
        : '';

      const articleHtml = `<main dir="rtl"><article><h1>${esc(article.title)}</h1><p>${esc(article.excerpt)}</p><p>نویسنده: <a href="${SITE}/articles/author/${encodeURIComponent(article.author.slug)}">${esc(article.author.name)}</a></p>${rendered.html}${refsHtml}</article></main>`;

      return htmlResponse(
        injectSeo(shell, {
          title,
          description,
          canonical,
          image: article.cover_url,
          ogType: 'article',
          publishedTime: article.published_at,
          modifiedTime: article.updated_at,
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'پناه', item: `${SITE}/` },
                { '@type': 'ListItem', position: 2, name: 'مقالات روانشناسی', item: `${SITE}/articles` },
                { '@type': 'ListItem', position: 3, name: article.title, item: canonical },
              ],
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: article.title,
              description,
              mainEntityOfPage: canonical,
              url: canonical,
              datePublished: article.published_at,
              dateModified: article.updated_at,
              inLanguage: 'fa-IR',
              wordCount: article.word_count,
              articleSection: article.category_name,
              keywords: (article.tags || []).join('، '),
              ...(article.cover_url ? { image: [article.cover_url] } : {}),
              author: {
                '@type': 'Person',
                name: article.author.name,
                url: `${SITE}/articles/author/${encodeURIComponent(article.author.slug)}`,
                ...(article.author.credentials ? { jobTitle: article.author.credentials } : {}),
              },
              publisher: {
                '@type': 'Organization',
                name: 'پناه',
                url: SITE,
                logo: { '@type': 'ImageObject', url: LOGO },
              },
              citation: (article.refs || []).map((r) => r.url || r.title),
            },
          ],
          bodyHtml: articleHtml,
        }),
      );
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
