import { hasStoredSupabaseSession } from '../context/AuthContext';
import { fetchPublicCached } from './publicCache';

function prefetchArticlesPublicData(): void {
  void fetchPublicCached({
    key: 'article_categories',
    apiPath: '/api/public/articles/categories',
    rpcName: 'article_categories_list',
    rpcArgs: {},
    ttlMs: 5 * 60_000,
    persistSession: true,
  }).catch(() => {});
  void fetchPublicCached({
    key: 'articles_list:::::new:0:12',
    apiPath: '/api/public/articles?category=&tag=&q=&author=&sort=new&page=0&size=12',
    rpcName: 'articles_list',
    rpcArgs: {
      p_category: null,
      p_tag: null,
      p_q: null,
      p_author: null,
      p_sort: 'new',
      p_page: 0,
      p_size: 12,
    },
    ttlMs: 120_000,
  }).catch(() => {});
}

function prefetchSurveysPublicData(): void {
  void fetchPublicCached({
    key: 'survey_home:anon:',
    apiPath: '/api/public/surveys',
    rpcName: 'survey_home',
    rpcArgs: { sid: null },
    ttlMs: 60_000,
  }).catch(() => {});
}

function prefetchWorkshopsPublicData(): void {
  void fetchPublicCached({
    key: 'workshop_home:anon:',
    apiPath: '/api/public/workshops',
    rpcName: 'workshop_home',
    rpcArgs: { wid: null },
    ttlMs: 60_000,
  }).catch(() => {});
}

// Centralized lazy module loaders so React.lazy and route prefetch share identical chunks.
export const routeLoaders = {
  Workshops: () => import('../workshops/Workshops'),
  Surveys: () => import('../surveys/Surveys'),
  DashboardPage: () => import('../pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
  CollaborationPage: () =>
    import('../pages/CollaborationPage').then((m) => ({ default: m.CollaborationPage })),
  TherapistIntake: () => import('../pages/TherapistIntake'),
  PsychologyTestsPage: () =>
    import('../pages/PsychologyTestsPage').then((m) => ({ default: m.PsychologyTestsPage })),
  Dass21QuizPage: () =>
    import('../pages/Dass21QuizPage').then((m) => ({ default: m.Dass21QuizPage })),
  Gad7QuizPage: () => import('../pages/Gad7QuizPage').then((m) => ({ default: m.Gad7QuizPage })),
  RosenbergQuizPage: () =>
    import('../pages/RosenbergQuizPage').then((m) => ({ default: m.RosenbergQuizPage })),
  Bdi2QuizPage: () => import('../pages/Bdi2QuizPage').then((m) => ({ default: m.Bdi2QuizPage })),
  MbtiQuizPage: () => import('../pages/MbtiQuizPage').then((m) => ({ default: m.MbtiQuizPage })),
  NeoFfiQuizPage: () =>
    import('../pages/NeoFfiQuizPage').then((m) => ({ default: m.NeoFfiQuizPage })),
  CfiQuizPage: () => import('../pages/CfiQuizPage').then((m) => ({ default: m.CfiQuizPage })),
  BarOnQuizPage: () =>
    import('../pages/BarOnQuizPage').then((m) => ({ default: m.BarOnQuizPage })),
  BaiQuizPage: () => import('../pages/BaiQuizPage').then((m) => ({ default: m.BaiQuizPage })),
  Scl90QuizPage: () =>
    import('../pages/Scl90QuizPage').then((m) => ({ default: m.Scl90QuizPage })),
  NeoQuizPage: () => import('../pages/NeoQuizPage').then((m) => ({ default: m.NeoQuizPage })),
  ArticlesPage: () => import('../pages/ArticlesPage').then((m) => ({ default: m.ArticlesPage })),
  ArticlePage: () => import('../pages/ArticlePage').then((m) => ({ default: m.ArticlePage })),
  ArticleEditorPage: () =>
    import('../pages/ArticleEditorPage').then((m) => ({ default: m.ArticleEditorPage })),
  MyArticlesPage: () =>
    import('../pages/MyArticlesPage').then((m) => ({ default: m.MyArticlesPage })),
  AuthSoonPage: () => import('../pages/AuthSoonPage').then((m) => ({ default: m.AuthSoonPage })),
  AssessmentResultsPage: () =>
    import('../pages/AssessmentResultsPage').then((m) => ({ default: m.AssessmentResultsPage })),
  BookingFlow: () => import('../booking/BookingFlow').then((m) => ({ default: m.BookingFlow })),
  PsychologistLogin: () => import('../pages/PsychologistLogin'),
  PsychologistChangePassword: () => import('../pages/PsychologistChangePassword'),
  PsychologistDashboard: () => import('../pages/PsychologistDashboard'),
  PsychologistProtectedRoute: () => import('../pages/PsychologistProtectedRoute'),
} as const;

type LoaderKey = keyof typeof routeLoaders;

const warmedLoaders = new Set<LoaderKey>();

export function prefetchChunk(key: LoaderKey): void {
  if (warmedLoaders.has(key)) return;
  warmedLoaders.add(key);
  routeLoaders[key]().catch(() => {
    warmedLoaders.delete(key);
  });
}

const EXACT_ROUTE_MAP: Record<string, LoaderKey[]> = {
  '/collaboration': ['CollaborationPage'],
  '/assessments': ['PsychologyTestsPage'],
  '/tests-soon': ['PsychologyTestsPage'],
  '/assessments/gad-7': ['Gad7QuizPage'],
  '/assessments/rosenberg': ['RosenbergQuizPage'],
  '/assessments/bdi-ii': ['Bdi2QuizPage'],
  '/assessments/mbti': ['MbtiQuizPage'],
  '/assessments/neo-ffi': ['NeoFfiQuizPage'],
  '/assessments/neo': ['NeoQuizPage'],
  '/assessments/neo-240': ['NeoQuizPage'],
  '/assessments/neo-pir': ['NeoQuizPage'],
  '/assessments/cfi': ['CfiQuizPage'],
  '/assessments/bar-on': ['BarOnQuizPage'],
  '/assessments/baron': ['BarOnQuizPage'],
  '/assessments/bai': ['BaiQuizPage'],
  '/assessments/beck-anxiety': ['BaiQuizPage'],
  '/assessments/scl-90': ['Scl90QuizPage'],
  '/assessments/scl90': ['Scl90QuizPage'],
  '/assessments/scl-90-r': ['Scl90QuizPage'],
  '/assessments/dass-21': ['Dass21QuizPage'],
  '/workshops': ['Workshops'],
  '/workshops/new': ['Workshops'],
  '/surveys': ['Surveys'],
  '/articles': ['ArticlesPage'],
  '/articles/write': ['ArticleEditorPage'],
  '/articles/mine': ['MyArticlesPage'],
  '/auth-soon': ['AuthSoonPage'],
  '/dashboard': ['DashboardPage'],
  '/assessment-results': ['AssessmentResultsPage'],
  '/darmangar': ['PsychologistLogin'],
};

export function prefetchRoute(rawPath: string): void {
  if (!rawPath) return;
  const [pathname, search] = rawPath.split('?');
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  if (path === '/collaboration' && search?.includes('apply=1')) {
    prefetchChunk('TherapistIntake');
    return;
  }

  if (path === '/booking') {
    if (hasStoredSupabaseSession()) {
      prefetchChunk('BookingFlow');
    } else {
      prefetchChunk('AuthSoonPage');
    }
    return;
  }

  if (path === '/articles' || path.startsWith('/articles/category/') || path.startsWith('/articles/author/')) {
    prefetchChunk('ArticlesPage');
    prefetchArticlesPublicData();
    return;
  }

  if (path.startsWith('/articles/write')) {
    prefetchChunk('ArticleEditorPage');
    return;
  }

  if (path === '/articles/mine') {
    prefetchChunk('MyArticlesPage');
    return;
  }

  if (path.startsWith('/articles/')) {
    prefetchChunk('ArticlePage');
    return;
  }

  if (path === '/workshops' || path.startsWith('/workshops/')) {
    prefetchChunk('Workshops');
    if (!hasStoredSupabaseSession()) {
      prefetchWorkshopsPublicData();
    }
    return;
  }

  if (path === '/surveys' || path.startsWith('/surveys/')) {
    prefetchChunk('Surveys');
    if (!hasStoredSupabaseSession()) {
      prefetchSurveysPublicData();
    }
    return;
  }

  const keys = EXACT_ROUTE_MAP[path];
  if (keys) {
    for (const k of keys) prefetchChunk(k);
  }
}

let idleWarmupScheduled = false;
let fontsPrefetched = false;

function prefetchSecondaryFonts(): void {
  if (fontsPrefetched || typeof document === 'undefined') return;
  fontsPrefetched = true;
  const fonts = [
    '/fonts/AbarLow-SemiBold.woff2',
    '/fonts/AbarLow-ExtraBold.woff2',
    '/fonts/AbarLow-Black.woff2',
    '/fonts/AbarMid-ExtraBold.woff2',
    '/fonts/AbarMid-Black.woff2',
  ];
  for (const href of fonts) {
    if (document.head.querySelector(`link[href="${href}"]`)) continue;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = 'anonymous';
    link.href = href;
    document.head.appendChild(link);
  }
}

/**
 * Gently warms section chunks, Edge-cached public lists, and secondary font weights
 * strictly after window.load + short idle delay so first-visit paint/LCP stays fast
 * while clicking or tapping any section (desktop or mobile) feels instant.
 */
export function scheduleIdleSectionWarmup(): void {
  if (idleWarmupScheduled || typeof window === 'undefined') return;
  idleWarmupScheduled = true;

  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (conn?.saveData || conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g') {
    return;
  }

  const runQueue = () => {
    if (location.pathname === '/collaboration') {
      if (new URLSearchParams(location.search).get('apply') !== '1') {
        prefetchChunk('TherapistIntake');
      }
      prefetchSecondaryFonts();
      return;
    }

    const loggedIn = hasStoredSupabaseSession();
    const tasks: Array<() => void> = [
      () => prefetchChunk('CollaborationPage'),
      () => prefetchChunk('PsychologyTestsPage'),
      () => {
        prefetchChunk('ArticlesPage');
        prefetchArticlesPublicData();
      },
      () => {
        prefetchChunk('Surveys');
        if (!loggedIn) prefetchSurveysPublicData();
      },
      () => {
        prefetchChunk('Workshops');
        if (!loggedIn) prefetchWorkshopsPublicData();
      },
      () => {
        prefetchChunk('TherapistIntake');
        if (loggedIn) {
          prefetchChunk('BookingFlow');
          prefetchChunk('DashboardPage');
        } else {
          prefetchChunk('AuthSoonPage');
        }
      },
      () => prefetchSecondaryFonts(),
    ];

    let idx = 0;
    const next = () => {
      if (idx >= tasks.length || document.hidden) return;
      const fn = tasks[idx++];
      try {
        fn();
      } catch {
        // ignore prefetch errors
      }
      if (idx < tasks.length) {
        if (typeof window.requestIdleCallback === 'function') {
          window.setTimeout(() => window.requestIdleCallback(next, { timeout: 900 }), 140);
        } else {
          window.setTimeout(next, 140);
        }
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(next, { timeout: 1200 });
    } else {
      window.setTimeout(next, 350);
    }
  };

  const delayMs = location.pathname === '/collaboration' ? 300 : 850;
  if (document.readyState === 'complete') {
    window.setTimeout(runQueue, delayMs);
  } else {
    window.addEventListener('load', () => window.setTimeout(runQueue, delayMs), { once: true });
  }
}

export function bindPrefetch(path: string) {
  const trigger = () => {
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (connection?.saveData || connection?.effectiveType?.endsWith('2g')) return;
    prefetchRoute(path);
  };
  return {
    onMouseEnter: trigger,
    onFocus: trigger,
    onTouchStart: trigger,
  } as const;
}
