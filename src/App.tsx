import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { ScrollProgress } from './components/ScrollProgress';
import { ScrollToTop } from './components/ScrollToTop';
import { SiteDisplay } from './SiteDisplay';
import { HomePage } from './pages/HomePage';

// Keep routes people have not opened out of the initial homepage payload.
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const CollaborationPage = lazy(() => import('./pages/CollaborationPage').then((module) => ({ default: module.CollaborationPage })));
const PsychologyTestsPage = lazy(() => import('./pages/PsychologyTestsPage').then((module) => ({ default: module.PsychologyTestsPage })));
const Dass21QuizPage = lazy(() => import('./pages/Dass21QuizPage').then((module) => ({ default: module.Dass21QuizPage })));
const Gad7QuizPage = lazy(() => import('./pages/Gad7QuizPage').then((module) => ({ default: module.Gad7QuizPage })));
const RosenbergQuizPage = lazy(() => import('./pages/RosenbergQuizPage').then((module) => ({ default: module.RosenbergQuizPage })));
const Bdi2QuizPage = lazy(() => import('./pages/Bdi2QuizPage').then((module) => ({ default: module.Bdi2QuizPage })));
const MbtiQuizPage = lazy(() => import('./pages/MbtiQuizPage').then((module) => ({ default: module.MbtiQuizPage })));
const NeoFfiQuizPage = lazy(() => import('./pages/NeoFfiQuizPage').then((module) => ({ default: module.NeoFfiQuizPage })));
const CfiQuizPage = lazy(() => import('./pages/CfiQuizPage').then((module) => ({ default: module.CfiQuizPage })));
const BarOnQuizPage = lazy(() => import('./pages/BarOnQuizPage').then((module) => ({ default: module.BarOnQuizPage })));
const BaiQuizPage = lazy(() => import('./pages/BaiQuizPage').then((module) => ({ default: module.BaiQuizPage })));
const Scl90QuizPage = lazy(() => import('./pages/Scl90QuizPage').then((module) => ({ default: module.Scl90QuizPage })));
const NeoQuizPage = lazy(() => import('./pages/NeoQuizPage').then((module) => ({ default: module.NeoQuizPage })));
const ArticlesSoonPage = lazy(() => import('./pages/ArticlesSoonPage').then((module) => ({ default: module.ArticlesSoonPage })));
const AuthSoonPage = lazy(() => import('./pages/AuthSoonPage').then((module) => ({ default: module.AuthSoonPage })));
const AssessmentResultsPage = lazy(() => import('./pages/AssessmentResultsPage').then((module) => ({ default: module.AssessmentResultsPage })));
const ClientsSoonPage = lazy(() => import('./pages/ClientsSoonPage').then((module) => ({ default: module.ClientsSoonPage })));
const PsychologistLogin = lazy(() => import('./pages/PsychologistLogin'));
const PsychologistChangePassword = lazy(() => import('./pages/PsychologistChangePassword'));
const PsychologistDashboard = lazy(() => import('./pages/PsychologistDashboard'));
const PsychologistProtectedRoute = lazy(() => import('./pages/PsychologistProtectedRoute'));

export default function App() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const paymentReturn = params.has('zibal') || params.has('digipay');
  const forgot = params.get('mode') === 'forgot';
  useEffect(() => {
    try {
      localStorage.removeItem('panah-selected-font');
    } catch {
      // ignore
    }
  }, []);

  return (
    <>
      <ScrollProgress />
      <Header />
      <SiteDisplay>
        <Suspense fallback={<main className="soon-container" role="status">در حال بارگذاری…</main>}>
          <Routes>
            <Route path="/booking" element={<ClientsSoonPage />} />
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
            <Route path="/articles-soon" element={<ArticlesSoonPage />} />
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
