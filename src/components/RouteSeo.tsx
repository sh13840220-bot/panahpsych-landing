import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteSeoConfig {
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

const DEFAULT_SEO: RouteSeoConfig = {
  title: 'پناه | کلینیک روانشناسی و مشاوره آنلاین پناه — رزرو وقت روانشناس و تست روانشناسی',
  description:
    'پناه؛ پلتفرم تخصصی مشاوره روانشناسی آنلاین، رزرو نوبت روانشناس و درمانگر متخصص، و آزمون‌های معتبر روانشناسی (MBTI، افسردگی بک، اضطراب GAD-7، DASS-21، NEO و SCL-90). مسیر، به پناه ختم می‌شود.',
  canonicalPath: '/',
};

const ROUTE_SEO_MAP: Record<string, RouteSeoConfig> = {
  '/': DEFAULT_SEO,
  '/workshops': {
    title: 'کارگاه‌های روان‌شناسی | پناه',
    description: 'کارگاه آموزشی خود را در پناه برگزار کنید یا در کارگاه‌های روان‌شناسی ثبت‌نام کنید.',
    canonicalPath: '/workshops',
  },
  '/surveys': {
    title: 'پرسشنامه‌های دانشجویی | پناه',
    description: 'برای پژوهش خود پرسشنامه بسازید یا رایگان در پژوهش‌های دانشجویی شرکت کنید و پناه‌کوین بگیرید.',
    canonicalPath: '/surveys',
  },
  '/booking': {
    title: 'رزرو وقت روانشناس و مشاوره آنلاین | پناه',
    description:
      'رزرو آنلاین نوبت مشاوره روانشناسی با درمانگران و روانشناسان متخصص در کلینیک روانشناسی پناه. انتخاب زمان دلخواه و پرداخت امن.',
    canonicalPath: '/booking',
    breadcrumbName: 'رزرو وقت روانشناس',
  },
  '/assessments': {
    title: 'تست‌های روانشناسی آنلاین معتبر با تفسیر دقیق | پناه',
    description:
      'مجموعه کامل آزمون‌های استاندارد روانشناسی در پناه: تست شخصیت MBTI، تست افسردگی بک (BDI-II)، تست اضطراب GAD-7 و بک (BAI)، DASS-21، نئو (NEO)، عزت‌نفس روزنبرگ، هوش هیجانی بار-آن و SCL-90.',
    canonicalPath: '/assessments',
    breadcrumbName: 'آزمون‌های روانشناسی',
  },
  '/tests-soon': {
    title: 'تست‌های روانشناسی آنلاین معتبر با تفسیر دقیق | پناه',
    description:
      'مجموعه کامل آزمون‌های استاندارد روانشناسی در پناه با نمره‌گذاری علمی و ذخیره در داشبورد شخصی.',
    canonicalPath: '/assessments',
    breadcrumbName: 'آزمون‌های روانشناسی',
  },
  '/assessments/mbti': {
    title: 'تست شخصیت‌شناسی MBTI آنلاین | پناه',
    description:
      'انجام تست شخصیت‌شناسی MBTI آنلاین در پناه با تحلیل دقیق تیپ شخصیتی و ذخیره نتیجه در حساب کاربری.',
    canonicalPath: '/assessments/mbti',
    breadcrumbName: 'تست شخصیت MBTI',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/bdi-ii': {
    title: 'تست افسردگی بک (BDI-II) آنلاین | پناه',
    description:
      'انجام آنلاین تست استاندارد افسردگی بک (BDI-II) در پناه برای ارزیابی شدت علائم افسردگی با نمره‌گذاری علمی.',
    canonicalPath: '/assessments/bdi-ii',
    breadcrumbName: 'تست افسردگی بک (BDI-II)',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/gad-7': {
    title: 'تست اضطراب فراگیر (GAD-7) آنلاین | پناه',
    description:
      'ارزیابی سریع و علمی اضطراب فراگیر با تست استاندارد GAD-7 در پلتفرم روانشناسی پناه.',
    canonicalPath: '/assessments/gad-7',
    breadcrumbName: 'تست اضطراب GAD-7',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/dass-21': {
    title: 'تست افسردگی، اضطراب و استرس (DASS-21) آنلاین | پناه',
    description:
      'انجام تست معتبر DASS-21 در پناه برای سنجش هم‌زمان میزان افسردگی، اضطراب و استرس.',
    canonicalPath: '/assessments/dass-21',
    breadcrumbName: 'تست DASS-21',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/bai': {
    title: 'تست اضطراب بک (BAI) آنلاین | پناه',
    description:
      'انجام تست استاندارد اضطراب بک (Beck Anxiety Inventory) به‌صورت آنلاین در کلینیک روانشناسی پناه.',
    canonicalPath: '/assessments/bai',
    breadcrumbName: 'تست اضطراب بک (BAI)',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/beck-anxiety': {
    title: 'تست اضطراب بک (BAI) آنلاین | پناه',
    description:
      'انجام تست استاندارد اضطراب بک (Beck Anxiety Inventory) به‌صورت آنلاین در کلینیک روانشناسی پناه.',
    canonicalPath: '/assessments/bai',
    breadcrumbName: 'تست اضطراب بک (BAI)',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/scl-90': {
    title: 'تست سلامت روان SCL-90-R آنلاین | پناه',
    description:
      'انجام آزمون جامع ۹۰ سوالی سلامت روان SCL-90-R در پناه برای بررسی ۹ بعد علائم روانشناختی.',
    canonicalPath: '/assessments/scl-90',
    breadcrumbName: 'تست SCL-90-R',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/scl90': {
    title: 'تست سلامت روان SCL-90-R آنلاین | پناه',
    description:
      'انجام آزمون جامع ۹۰ سوالی سلامت روان SCL-90-R در پناه برای بررسی ۹ بعد علائم روانشناختی.',
    canonicalPath: '/assessments/scl-90',
    breadcrumbName: 'تست SCL-90-R',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/scl-90-r': {
    title: 'تست سلامت روان SCL-90-R آنلاین | پناه',
    description:
      'انجام آزمون جامع ۹۰ سوالی سلامت روان SCL-90-R در پناه برای بررسی ۹ بعد علائم روانشناختی.',
    canonicalPath: '/assessments/scl-90',
    breadcrumbName: 'تست SCL-90-R',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/neo-ffi': {
    title: 'تست شخصیت نئو فرم کوتاه (NEO-FFI) آنلاین | پناه',
    description:
      'سنجش پنج عامل بزرگ شخصیت (Big Five) با آزمون ۶۰ سوالی NEO-FFI در پلتفرم روانشناسی پناه.',
    canonicalPath: '/assessments/neo-ffi',
    breadcrumbName: 'تست شخصیت NEO-FFI',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/neo': {
    title: 'تست شخصیت نئو کامل (NEO-PI-R) ۲۴۰ سوالی آنلاین | پناه',
    description:
      'انجام آزمون جامع ۲۴۰ سوالی شخصیت نئو (NEO-PI-R) در پناه برای تحلیل عمیق پنج عامل و ۳۰ زیرمقیاس شخصیتی.',
    canonicalPath: '/assessments/neo',
    breadcrumbName: 'تست شخصیت NEO-PI-R',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/neo-240': {
    title: 'تست شخصیت نئو کامل (NEO-PI-R) ۲۴۰ سوالی آنلاین | پناه',
    description:
      'انجام آزمون جامع ۲۴۰ سوالی شخصیت نئو (NEO-PI-R) در پناه برای تحلیل عمیق پنج عامل و ۳۰ زیرمقیاس شخصیتی.',
    canonicalPath: '/assessments/neo',
    breadcrumbName: 'تست شخصیت NEO-PI-R',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/neo-pir': {
    title: 'تست شخصیت نئو کامل (NEO-PI-R) ۲۴۰ سوالی آنلاین | پناه',
    description:
      'انجام آزمون جامع ۲۴۰ سوالی شخصیت نئو (NEO-PI-R) در پناه برای تحلیل عمیق پنج عامل و ۳۰ زیرمقیاس شخصیتی.',
    canonicalPath: '/assessments/neo',
    breadcrumbName: 'تست شخصیت NEO-PI-R',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/rosenberg': {
    title: 'تست عزت‌نفس روزنبرگ (Rosenberg) آنلاین | پناه',
    description:
      'سنجش علمی سطح عزت‌نفس با آزمون معتبر روزنبرگ در پلتفرم روانشناسی پناه.',
    canonicalPath: '/assessments/rosenberg',
    breadcrumbName: 'تست عزت‌نفس روزنبرگ',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/bar-on': {
    title: 'تست هوش هیجانی بار-آن (Bar-On EQ-i) آنلاین | پناه',
    description:
      'ارزیابی جامع هوش هیجانی و مهارت‌های عاطفی و اجتماعی با آزمون استاندارد بار-آن در پناه.',
    canonicalPath: '/assessments/bar-on',
    breadcrumbName: 'تست هوش هیجانی بار-آن',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/baron': {
    title: 'تست هوش هیجانی بار-آن (Bar-On EQ-i) آنلاین | پناه',
    description:
      'ارزیابی جامع هوش هیجانی و مهارت‌های عاطفی و اجتماعی با آزمون استاندارد بار-آن در پناه.',
    canonicalPath: '/assessments/bar-on',
    breadcrumbName: 'تست هوش هیجانی بار-آن',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/assessments/cfi': {
    title: 'تست انعطاف‌پذیری شناختی (CFI) آنلاین | پناه',
    description:
      'سنجش میزان انعطاف‌پذیری شناختی و توانایی سازگاری با شرایط جدید با آزمون استاندارد CFI در پناه.',
    canonicalPath: '/assessments/cfi',
    breadcrumbName: 'تست انعطاف‌پذیری شناختی CFI',
    parentBreadcrumb: { name: 'آزمون‌های روانشناسی', path: '/assessments' },
  },
  '/collaboration': {
    title: 'همکاری روانشناسان و درمانگران با پناه | پناه',
    description:
      'شرایط و فرم درخواست همکاری روانشناسان و مشاوران متخصص با پلتفرم روانشناسی پناه.',
    canonicalPath: '/collaboration',
    breadcrumbName: 'همکاری با پناه',
  },
  '/articles': {
    title: 'مقالات روانشناسی و سلامت روان | پناه',
    description:
      'مقالات علمی و معتبر روانشناسی، سلامت روان، روابط، خانواده و خودشناسی؛ نوشته متخصصان و نویسندگان پناه و بررسی‌شده توسط تحریریه علمی.',
    canonicalPath: '/articles',
    breadcrumbName: 'مقالات روانشناسی',
  },
  '/articles-soon': {
    title: 'مقالات و دانستنی‌های روانشناسی | پناه',
    description:
      'مقالات تخصصی روانشناسی، سلامت روان، روابط و خودشناسی در کلینیک روانشناسی پناه.',
    canonicalPath: '/articles',
    breadcrumbName: 'مقالات روانشناسی',
  },
  '/auth-soon': {
    title: 'ورود و ثبت‌نام | پناه',
    description: 'ورود به حساب کاربری در پلتفرم روانشناسی پناه.',
    canonicalPath: '/auth-soon',
    noindex: true,
  },
  '/dashboard': {
    title: 'داشبورد کاربری | پناه',
    description: 'مدیریت جلسات مشاوره و نتایج آزمون‌های روانشناسی در داشبورد پناه.',
    canonicalPath: '/dashboard',
    noindex: true,
  },
  '/assessment-results': {
    title: 'نتایج آزمون‌های روانشناسی | پناه',
    description: 'مشاهده نتایج آزمون‌های روانشناسی انجام‌شده در پناه.',
    canonicalPath: '/assessment-results',
    noindex: true,
  },
  '/darmangar': {
    title: 'ورود درمانگران | پناه',
    description: 'ورود اختصاصی روانشناسان و درمانگران پناه.',
    canonicalPath: '/darmangar',
    noindex: true,
  },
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

  useEffect(() => {
    const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
    // Article detail/author/category/editor pages set their own SEO via applySeo().
    if (normalizedPath === '/articles' || normalizedPath.startsWith('/articles/')) return;
    const isPrivatePsychologistRoute = normalizedPath.startsWith('/ravanshenas/');
    const config: RouteSeoConfig = isPrivatePsychologistRoute
      ? {
          title: 'پنل درمانگران | پناه',
          description: 'پنل اختصاصی درمانگران پناه.',
          canonicalPath: normalizedPath,
          noindex: true,
        }
      : normalizedPath.startsWith('/workshops/')
        ? { ...ROUTE_SEO_MAP['/workshops'], canonicalPath: normalizedPath, noindex:true }
      : normalizedPath.startsWith('/surveys/')
        ? { ...ROUTE_SEO_MAP['/surveys'], canonicalPath: normalizedPath, noindex:true }
        : ROUTE_SEO_MAP[normalizedPath] ?? DEFAULT_SEO;
    applySeo(config);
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
    document.head.querySelectorAll('script[data-article-ld],meta[property^="article:"]').forEach(node => node.remove());
    const posting = extraJsonLd as { '@type'?: string; datePublished?: string; dateModified?: string } | undefined;
    const isPost = posting?.['@type'] === 'BlogPosting';
    upsertMeta('property', 'og:type', isPost ? 'article' : 'website');
    if (isPost && posting.datePublished) upsertMeta('property','article:published_time',posting.datePublished);
    if (isPost && posting.dateModified) upsertMeta('property','article:modified_time',posting.dateModified);
    upsertMeta('property','og:image:alt',config.imageAlt || (image === DEFAULT_IMAGE ? 'نشان پناه' : config.title));
    upsertMeta('name','twitter:image:alt',config.imageAlt || (image === DEFAULT_IMAGE ? 'نشان پناه' : config.title));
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

export type { RouteSeoConfig };
