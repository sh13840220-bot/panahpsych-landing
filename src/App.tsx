import { SiteDisplay } from './SiteDisplay';
import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { RouteSeo } from './components/RouteSeo';
import { ScrollProgress } from './components/ScrollProgress';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';

const Surveys = lazy(() => import('./surveys/Surveys'));
const Workshops = lazy(() => import('./workshops/Workshops'));
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const CollaborationPage = lazy(() =>
  import('./pages/CollaborationPage').then((m) => ({ default: m.CollaborationPage })),
);
const PsychologyTestsPage = lazy(() =>
  import('./pages/PsychologyTestsPage').then((m) => ({ default: m.PsychologyTestsPage })),
);
const Dass21QuizPage = lazy(() =>
  import('./pages/Dass21QuizPage').then((m) => ({ default: m.Dass21QuizPage })),
);
const Gad7QuizPage = lazy(() =>
  import('./pages/Gad7QuizPage').then((m) => ({ default: m.Gad7QuizPage })),
);
const RosenbergQuizPage = lazy(() =>
  import('./pages/RosenbergQuizPage').then((m) => ({ default: m.RosenbergQuizPage })),
);
const Bdi2QuizPage = lazy(() =>
  import('./pages/Bdi2QuizPage').then((m) => ({ default: m.Bdi2QuizPage })),
);
const MbtiQuizPage = lazy(() =>
  import('./pages/MbtiQuizPage').then((m) => ({ default: m.MbtiQuizPage })),
);
const NeoFfiQuizPage = lazy(() =>
  import('./pages/NeoFfiQuizPage').then((m) => ({ default: m.NeoFfiQuizPage })),
);
const CfiQuizPage = lazy(() =>
  import('./pages/CfiQuizPage').then((m) => ({ default: m.CfiQuizPage })),
);
const BarOnQuizPage = lazy(() =>
  import('./pages/BarOnQuizPage').then((m) => ({ default: m.BarOnQuizPage })),
);
const BaiQuizPage = lazy(() =>
  import('./pages/BaiQuizPage').then((m) => ({ default: m.BaiQuizPage })),
);
const Scl90QuizPage = lazy(() =>
  import('./pages/Scl90QuizPage').then((m) => ({ default: m.Scl90QuizPage })),
);
const NeoQuizPage = lazy(() =>
  import('./pages/NeoQuizPage').then((m) => ({ default: m.NeoQuizPage })),
);
const ArticlesPage = lazy(() =>
  import('./pages/ArticlesPage').then((m) => ({ default: m.ArticlesPage })),
);
const ArticlePage = lazy(() =>
  import('./pages/ArticlePage').then((m) => ({ default: m.ArticlePage })),
);
const ArticleEditorPage = lazy(() =>
  import('./pages/ArticleEditorPage').then((m) => ({ default: m.ArticleEditorPage })),
);
const MyArticlesPage = lazy(() =>
  import('./pages/MyArticlesPage').then((m) => ({ default: m.MyArticlesPage })),
);
const AuthSoonPage = lazy(() =>
  import('./pages/AuthSoonPage').then((m) => ({ default: m.AuthSoonPage })),
);
const AssessmentResultsPage = lazy(() =>
  import('./pages/AssessmentResultsPage').then((m) => ({ default: m.AssessmentResultsPage })),
);
const ClientsSoonPage = lazy(() =>
  import('./pages/ClientsSoonPage').then((m) => ({ default: m.ClientsSoonPage })),
);
const PsychologistLogin = lazy(() => import('./pages/PsychologistLogin'));
const PsychologistChangePassword = lazy(() => import('./pages/PsychologistChangePassword'));
const PsychologistDashboard = lazy(() => import('./pages/PsychologistDashboard'));
const PsychologistProtectedRoute = lazy(() => import('./pages/PsychologistProtectedRoute'));

function RouteFallback() {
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
      </div>
    </main>
  );
}

export default function App() {
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  const paymentReturn = params.has('zibal') || params.has('digipay');
  const forgot = params.get('mode') === 'forgot';
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  useEffect(() => {
    try {
      localStorage.removeItem('panah-selected-font');
    } catch {
      // ignore
    }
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
        <Route path="/surveys/:section?" element={<Surveys />} />
        <Route path="/workshops/:section?" element={<Workshops />} />
        <Route path="/" element={paymentReturn ? <Navigate replace to={'/booking' + search} /> : forgot ? <Navigate replace to="/auth-soon?mode=forgot" /> : <HomePage />} />
        <Route path="/collaboration" element={<CollaborationPage />} />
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
      </SiteDisplay>
      <ScrollToTop />
    </>
  );
}
