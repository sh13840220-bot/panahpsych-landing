import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export interface RouteSeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
  breadcrumbName?: string;
  imageAlt?: string;
  parentBreadcrumb?: { name: string; path: string };
}

const SITE_URL = 'https://panahpsych.ir';
const DEFAULT_IMAGE = `${SITE_URL}/logo.webp`;

const HOME_SEO: RouteSeoConfig = {
  title: 'پناه | کلینیک روانشناسی و مشاوره آنلاین پناه — رزرو وقت روانشناس و تست روانشناسی',
  description:
    'پناه؛ پلتفرم تخصصی مشاوره روانشناسی آنلاین، رزرو نوبت روانشناس و درمانگر متخصص، و آزمون‌های معتبر روانشناسی (MBTI، افسردگی بک، اضطراب GAD-7، DASS-21، NEO و SCL-90). مسیر، به پناه ختم می‌شود.',
  canonicalPath: '/',
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertBreadcrumbJsonLd(config: RouteSeoConfig) {
  const existing = document.getElementById('pnh-route-ld');
  if (!config.breadcrumbName || config.noindex) {
    existing?.remove();
    return;
  }

  const items: Array<{ '@type': string; position: number; name: string; item: string }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'پناه',
      item: `${SITE_URL}/`,
    },
  ];

  if (config.parentBreadcrumb) {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: config.parentBreadcrumb.name,
      item: `${SITE_URL}${config.parentBreadcrumb.path}`,
    });
  }

  items.push({
    '@type': 'ListItem',
    position: items.length + 1,
    name: config.breadcrumbName,
    item: `${SITE_URL}${config.canonicalPath}`,
  });

  const payload = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };

  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'pnh-route-ld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function RouteSeo() {
  const { pathname } = useLocation();
  const initialMountRef = useRef(true);

  useEffect(() => {
    const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
    // Initial visit to / already has complete static SEO metadata in index.html.
    if (normalizedPath === '/') {
      if (initialMountRef.current) {
        initialMountRef.current = false;
        return;
      }
      applySeo(HOME_SEO);
      return;
    }
    initialMountRef.current = false;

    // Article detail/author/category/editor pages set their own SEO via applySeo().
    if (normalizedPath === '/articles' || normalizedPath.startsWith('/articles/')) return;

    if (normalizedPath.startsWith('/ravanshenas/')) {
      applySeo({
        title: 'پنل درمانگران | پناه',
        description: 'پنل اختصاصی درمانگران پناه.',
        canonicalPath: normalizedPath,
        noindex: true,
      });
      return;
    }

    let cancelled = false;
    void import('./routeSeoData').then(({ ROUTE_SEO_MAP, DEFAULT_SEO }) => {
      if (cancelled) return;
      const config: RouteSeoConfig = normalizedPath.startsWith('/workshops/')
        ? { ...ROUTE_SEO_MAP['/workshops'], canonicalPath: normalizedPath, noindex: true }
        : normalizedPath.startsWith('/surveys/')
          ? { ...ROUTE_SEO_MAP['/surveys'], canonicalPath: normalizedPath, noindex: true }
          : ROUTE_SEO_MAP[normalizedPath] ?? DEFAULT_SEO;
      applySeo(config);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}

export function applySeo(config: RouteSeoConfig, image = DEFAULT_IMAGE, extraJsonLd?: object) {
  const canonicalUrl = `${SITE_URL}${config.canonicalPath === '/' ? '/' : config.canonicalPath}`;

  document.title = config.title;
  upsertMeta('name', 'description', config.description);
  upsertMeta(
    'name',
    'robots',
    config.noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  );
  upsertCanonical(canonicalUrl);

  // React takes ownership of article metadata after the server-rendered first response.
  document.head.querySelectorAll('script[data-article-ld],meta[property^="article:"]').forEach((node) => node.remove());
  const posting = extraJsonLd as { '@type'?: string; datePublished?: string; dateModified?: string } | undefined;
  const isPost = posting?.['@type'] === 'BlogPosting';
  upsertMeta('property', 'og:type', isPost ? 'article' : 'website');
  if (isPost && posting.datePublished) upsertMeta('property', 'article:published_time', posting.datePublished);
  if (isPost && posting.dateModified) upsertMeta('property', 'article:modified_time', posting.dateModified);
  upsertMeta('property', 'og:image:alt', config.imageAlt || (image === DEFAULT_IMAGE ? 'نشان پناه' : config.title));
  upsertMeta('name', 'twitter:image:alt', config.imageAlt || (image === DEFAULT_IMAGE ? 'نشان پناه' : config.title));
  upsertMeta('property', 'og:title', config.title);
  upsertMeta('property', 'og:description', config.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', image);

  upsertMeta('name', 'twitter:title', config.title);
  upsertMeta('name', 'twitter:description', config.description);
  upsertMeta('name', 'twitter:image', image);

  upsertBreadcrumbJsonLd(config);
  const extra = document.getElementById('pnh-page-ld');
  if (!extraJsonLd || config.noindex) extra?.remove();
  else {
    const s = extra ?? Object.assign(document.createElement('script'), { id: 'pnh-page-ld', type: 'application/ld+json' });
    s.textContent = JSON.stringify(extraJsonLd);
    document.head.appendChild(s);
  }
}
