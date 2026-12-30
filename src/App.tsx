import { SiteDisplay } from './SiteDisplay';
import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RouteSeo } from './components/RouteSeo';
import { ScrollProgress } from './components/ScrollProgress';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { ClientsSoonPage } from './pages/ClientsSoonPage';
import { useAuth } from './context/AuthContext';
import { routeLoaders, scheduleIdleSectionWarmup } from './lib/routePrefetch';

const Workshops = lazy(routeLoaders.Workshops);
const Surveys = lazy(routeLoaders.Surveys);
const DashboardPage = lazy(routeLoaders.DashboardPage);
const CollaborationPage = lazy(routeLoaders.CollaborationPage);
const TherapistIntake = lazy(routeLoaders.TherapistIntake);
const PsychologyTestsPage = lazy(routeLoaders.PsychologyTestsPage);
const Dass21QuizPage = lazy(routeLoaders.Dass21QuizPage);
const Gad7QuizPage = lazy(routeLoaders.Gad7QuizPage);
const RosenbergQuizPage = lazy(routeLoaders.RosenbergQuizPage);
const Bdi2QuizPage = lazy(routeLoaders.Bdi2QuizPage);
const MbtiQuizPage = lazy(routeLoaders.MbtiQuizPage);
const NeoFfiQuizPage = lazy(routeLoaders.NeoFfiQuizPage);
const CfiQuizPage = lazy(routeLoaders.CfiQuizPage);
const BarOnQuizPage = lazy(routeLoaders.BarOnQuizPage);
const BaiQuizPage = lazy(routeLoaders.BaiQuizPage);
const Scl90QuizPage = lazy(routeLoaders.Scl90QuizPage);
const NeoQuizPage = lazy(routeLoaders.NeoQuizPage);
const ArticlesPage = lazy(routeLoaders.ArticlesPage);
const ArticlePage = lazy(routeLoaders.ArticlePage);
const ArticleEditorPage = lazy(routeLoaders.ArticleEditorPage);
const MyArticlesPage = lazy(routeLoaders.MyArticlesPage);
const AuthSoonPage = lazy(routeLoaders.AuthSoonPage);
const AssessmentResultsPage = lazy(routeLoaders.AssessmentResultsPage);
const PsychologistLogin = lazy(routeLoaders.PsychologistLogin);
const PsychologistChangePassword = lazy(routeLoaders.PsychologistChangePassword);
const PsychologistDashboard = lazy(routeLoaders.PsychologistDashboard);
const PsychologistProtectedRoute = lazy(routeLoaders.PsychologistProtectedRoute);

function RouteFallback() {
  const [slow, setSlow] = React.useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <main
      dir="rtl"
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
      {footer.show && <Footer isShort={footer.isShort} showPushPrompt={footer.showPushPrompt} />}
      </SiteDisplay>
      <ScrollToTop />
    </>
  );
}
