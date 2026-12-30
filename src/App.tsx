import { SiteDisplay } from './SiteDisplay';
import React, { Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RouteSeo } from './components/RouteSeo';
import { ScrollProgress } from './components/ScrollProgress';
import { ScrollToTop } from './components/ScrollToTop';
import { FloatingSupportWidget } from './components/FloatingSupportWidget';
import { HomePage } from './pages/HomePage';
import { useAuth } from './context/AuthContext';
import { lazyRoute, routeLoaders, scheduleIdleSectionWarmup } from './lib/routePrefetch';

const ClientsSoonPage = lazyRoute(routeLoaders.ClientsSoonPage);

const Workshops = lazyRoute(routeLoaders.Workshops);
const Surveys = lazyRoute(routeLoaders.Surveys);
const DashboardPage = lazyRoute(routeLoaders.DashboardPage);
const CollaborationPage = lazyRoute(routeLoaders.CollaborationPage);
const TherapistIntake = lazyRoute(routeLoaders.TherapistIntake);
const PsychologyTestsPage = lazyRoute(routeLoaders.PsychologyTestsPage);
const Dass21QuizPage = lazyRoute(routeLoaders.Dass21QuizPage);
const Gad7QuizPage = lazyRoute(routeLoaders.Gad7QuizPage);
const RosenbergQuizPage = lazyRoute(routeLoaders.RosenbergQuizPage);
const Bdi2QuizPage = lazyRoute(routeLoaders.Bdi2QuizPage);
const MbtiQuizPage = lazyRoute(routeLoaders.MbtiQuizPage);
const NeoFfiQuizPage = lazyRoute(routeLoaders.NeoFfiQuizPage);
const CfiQuizPage = lazyRoute(routeLoaders.CfiQuizPage);
const BarOnQuizPage = lazyRoute(routeLoaders.BarOnQuizPage);
const BaiQuizPage = lazyRoute(routeLoaders.BaiQuizPage);
const Scl90QuizPage = lazyRoute(routeLoaders.Scl90QuizPage);
const NeoQuizPage = lazyRoute(routeLoaders.NeoQuizPage);
const ArticlesPage = lazyRoute(routeLoaders.ArticlesPage);
const ArticlePage = lazyRoute(routeLoaders.ArticlePage);
const ArticleEditorPage = lazyRoute(routeLoaders.ArticleEditorPage);
const MyArticlesPage = lazyRoute(routeLoaders.MyArticlesPage);
const AuthSoonPage = lazyRoute(routeLoaders.AuthSoonPage);
const AssessmentResultsPage = lazyRoute(routeLoaders.AssessmentResultsPage);
const PsychologistLogin = lazyRoute(routeLoaders.PsychologistLogin);
const PsychologistChangePassword = lazyRoute(routeLoaders.PsychologistChangePassword);
const PsychologistDashboard = lazyRoute(routeLoaders.PsychologistDashboard);
const PsychologistProtectedRoute = lazyRoute(routeLoaders.PsychologistProtectedRoute);

class RouteErrorBoundary extends React.Component {
  declare props: { children: React.ReactNode };
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    if (document.documentElement.classList.contains('pnh-booting')) {
      window.dispatchEvent(new Event('panah:boot-error'));
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <main
          dir="rtl"
          className="min-h-[60vh] flex items-center justify-center pt-[120px] px-4"
        >
          <section className="max-w-md w-full rounded-[var(--pnh-radius-lg)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] p-6 text-center space-y-4">
            <h1 className="text-lg font-bold text-[var(--pnh-text)]">
              بارگذاری این بخش با اختلال شبکه مواجه شد
            </h1>
            <p className="text-sm text-[var(--pnh-text-muted)]">
              لطفاً اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.
            </p>
            <button
              type="button"
              onClick={() => location.reload()}
              className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-[var(--pnh-radius-pill)] bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] text-sm font-bold cursor-pointer"
            >
              تلاش مجدد
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

function RouteFallback() {
  const [slow, setSlow] = React.useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <main
      dir="rtl"
      data-route-pending=""
      className="min-h-[60vh] flex items-center justify-center pt-[120px] px-4"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3 text-[var(--pnh-text-muted)]">
        <span className="w-7 h-7 rounded-full border-2 border-[var(--pnh-border)] border-t-[var(--pnh-primary)] animate-spin" />
        <span className="text-sm font-medium">در حال بارگذاری…</span>
        {slow && <button type="button" onClick={() => location.reload()}>تلاش مجدد</button>}
      </div>
    </main>
  );
}

function getFooterConfig(pathname: string, search: string, hasUser: boolean): {
  show: boolean;
  isShort: boolean;
  showPushPrompt: boolean;
} {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  if (
    (path === '/booking' && hasUser) ||
    path === '/darmangar' ||
    path.startsWith('/ravanshenas/') ||
    (path === '/collaboration' && new URLSearchParams(search).get('apply') === '1')
  ) {
    return { show: false, isShort: false, showPushPrompt: false };
  }
  const isSurvey = path === '/surveys' || path.startsWith('/surveys/');
  const isNeoFull =
    path === '/assessments/neo' ||
    path === '/assessments/neo-240' ||
    path === '/assessments/neo-pir';
  const isShort =
    path === '/tests-soon' ||
    path === '/assessments' ||
    (path.startsWith('/assessments/') && !isNeoFull);
  const isArticleEditor = path === '/articles/write' || path.startsWith('/articles/write/');
  return { show: true, isShort, showPushPrompt: !isSurvey && !isArticleEditor };
}

export default function App() {
  const { pathname, search, state } = useLocation();
  const { user } = useAuth();
  const params = new URLSearchParams(search);
  const paymentReturn = params.has('zibal') || params.has('digipay');
  const forgot = params.get('mode') === 'forgot';
  const footer = getFooterConfig(pathname, search, Boolean(user));

  useEffect(() => {
    if (pathname.startsWith('/articles/write/') && state?.savedFromEditor) return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  useEffect(() => {
    try {
      localStorage.removeItem('panah-selected-font');
    } catch {
      // ignore
    }
    scheduleIdleSectionWarmup();
  }, []);

  return (
    <>
      <RouteSeo />
      <ScrollProgress />
      <Header />
      <SiteDisplay>
      <RouteErrorBoundary key={pathname + search}>
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/booking" element={<ClientsSoonPage />} />
        <Route path="/workshops/:section?" element={<Workshops />} />
        <Route path="/surveys/:section?" element={<Surveys />} />
        <Route path="/" element={paymentReturn ? <Navigate replace to={'/booking' + search} /> : forgot ? <Navigate replace to="/auth-soon?mode=forgot" /> : <HomePage />} />
        <Route path="/collaboration" element={params.get('apply') === '1' ? <TherapistIntake /> : <CollaborationPage />} />
        <Route path="/tests-soon" element={<PsychologyTestsPage />} />
        <Route path="/assessments" element={<PsychologyTestsPage />} />
        <Route path="/assessments/gad-7" element={<Gad7QuizPage />} />
        <Route path="/assessments/rosenberg" element={<RosenbergQuizPage />} />
        <Route path="/assessments/bdi-ii" element={<Bdi2QuizPage />} />
        <Route path="/assessments/mbti" element={<MbtiQuizPage />} />
        <Route path="/assessments/neo-ffi" element={<NeoFfiQuizPage />} />
        <Route path="/assessments/neo" element={<NeoQuizPage />} />
        <Route path="/assessments/neo-240" element={<NeoQuizPage />} />
        <Route path="/assessments/neo-pir" element={<NeoQuizPage />} />
        <Route path="/assessments/cfi" element={<CfiQuizPage />} />
        <Route path="/assessments/bar-on" element={<BarOnQuizPage />} />
        <Route path="/assessments/baron" element={<BarOnQuizPage />} />
        <Route path="/assessments/bai" element={<BaiQuizPage />} />
        <Route path="/assessments/beck-anxiety" element={<BaiQuizPage />} />
        <Route path="/assessments/scl-90" element={<Scl90QuizPage />} />
        <Route path="/assessments/scl90" element={<Scl90QuizPage />} />
        <Route path="/assessments/scl-90-r" element={<Scl90QuizPage />} />
        <Route path="/assessments/dass-21" element={<Dass21QuizPage />} />
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/articles/write" element={<ArticleEditorPage />} />
        <Route path="/articles/write/:id" element={<ArticleEditorPage />} />
        <Route path="/articles/mine" element={<MyArticlesPage />} />
        <Route path="/articles/category/:category" element={<ArticlesPage />} />
        <Route path="/articles/author/:author" element={<ArticlesPage />} />
        <Route path="/articles/:slug" element={<ArticlePage />} />
        <Route path="/articles-soon" element={<Navigate to="/articles" replace />} />
        <Route path="/auth-soon" element={<AuthSoonPage />} />
        <Route path="/darmangar" element={<PsychologistLogin />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/assessment-results" element={<AssessmentResultsPage />} />

        {/* ورود جداگانه‌ی روانشناسان */}
        <Route path="/ravanshenas/login" element={<Navigate to="/darmangar" replace />} />
        <Route
          path="/ravanshenas/change-password"
          element={<PsychologistChangePassword />}
        />
        <Route
          path="/ravanshenas/dashboard"
          element={
            <PsychologistProtectedRoute>
              <PsychologistDashboard />
            </PsychologistProtectedRoute>
          }
        />
      </Routes>
      </Suspense>
      </RouteErrorBoundary>
      {footer.show && <Footer isShort={footer.isShort} showPushPrompt={footer.showPushPrompt} />}
      </SiteDisplay>
      <ScrollToTop />
      <FloatingSupportWidget />
    </>
  );
}
