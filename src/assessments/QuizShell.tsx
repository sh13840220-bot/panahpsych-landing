import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock3,
  FileText,
  History,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import { ASSESSMENT_BY_KEY, type AssessmentKey } from './catalog';
import {
  AssessmentSceneIllustration,
  BreathingRingArt,
  QuizAtmosphereCanvas,
  TestEmblemIcon,
} from './AssessmentArt';
import { Alert } from '../ui';
import '../styles/quiz.css';

/* ============================================================================
   Shared Calming Quiz Workspace Primitives
   - Consistent Japandi aesthetic, zero emojis, keyboard-friendly
   - Anti-fatigue ambient progress companion & optional breathing micro-breaks
   - Accurate therapist booking CTA (/booking) & print-ready report headers
   ============================================================================ */

export const QuizBackLink: React.FC = () => (
  <div className="mb-5 no-print">
    <Link to="/assessments" className="back-link">
      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>بازگشت به فهرست آزمون‌های روان‌شناختی</span>
    </Link>
  </div>
);

export interface QuizIntroHeroProps {
  testKey: AssessmentKey;
  subtitle?: string;
  disclaimerText?: string;
  isLoggedIn: boolean;
  savedDraftCount?: number;
  onResumeDraft?: () => void;
  onDiscardDraft?: () => void;
  children?: React.ReactNode;
}

export const QuizIntroHero: React.FC<QuizIntroHeroProps> = ({
  testKey,
  subtitle,
  disclaimerText,
  isLoggedIn,
  savedDraftCount = 0,
  onResumeDraft,
  onDiscardDraft,
  children,
}) => {
  const meta = ASSESSMENT_BY_KEY[testKey];

  return (
    <div className="space-y-5">
      {/* Serene Japandi Header with Editorial Illustration */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-5 items-center pb-5 border-b border-[var(--pnh-divider)]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-xs font-bold text-[var(--pnh-primary-text)]">
              <TestEmblemIcon testKey={testKey} className="w-4 h-4" />
              <span>{meta.categoryLabel}</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] text-[11.5px] font-bold text-[var(--pnh-text-muted)]">
              {meta.abbreviation}
            </span>
          </div>

          <h1 className="dass-title !mb-1">{meta.title}</h1>

          <p className="dass-subtitle !mb-0">
            {subtitle || meta.description}
          </p>
        </div>

        <div className="hidden md:flex items-center justify-center p-3 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
          <AssessmentSceneIllustration theme={meta.sceneTheme} className="w-full max-w-[200px] h-auto" />
        </div>
      </div>

      {/* Metadata Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-xs font-semibold text-[var(--pnh-text)]">
          <Clock3 className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
          <span>زمان تقریبی: {meta.durationLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-xs font-semibold text-[var(--pnh-text)]">
          <FileText className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
          <span>{meta.questionsLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-xs font-semibold text-[var(--pnh-text)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
          <span>تحلیل علمی و نموداری رایگان</span>
        </span>
      </div>

      {/* Therapist Sharing & Psychological Safety Reassurance */}
      <div className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] flex items-start gap-3">
        <div className="w-9 h-9 rounded-[12px] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
          <strong className="block text-[var(--pnh-text)]">
            همراهی آرام برای شناخت بهتر خود و آماده‌سازی جلسه درمان
          </strong>
          <p className="m-0 text-[var(--pnh-text-muted)]">
            {meta.clinicalPurpose}. نتیجه این ارزیابی به‌صورت محرمانه در پرونده شما ثبت می‌شود و برای درمانگری که از او نوبت ویزیت می‌گیرید قابل مشاهده است.
          </p>
        </div>
      </div>

      {/* Custom test-specific intro body (dimensions, stats, etc.) */}
      {children}

      {/* Screening Disclaimer */}
      <Alert tone="warning">
        {disclaimerText ||
          'این آزمون یک ابزار استاندارد غربالگری و خودشناسی است و نتیجه آن به‌تنهایی جایگزین مصاحبه بالینی و تشخیص تخصصی روان‌شناس یا روان‌پزشک نیست.'}
      </Alert>

      {/* Auth prompt if logged out */}
      {!isLoggedIn && (
        <Alert tone="info">
          <span className="inline-flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              برای شرکت در آزمون، دریافت تحلیل علمی اختصاصی و ثبت نتیجه در پرونده کاربری، ابتدا باید{' '}
              <strong>وارد حساب کاربری</strong> خود شوید.
            </span>
          </span>
        </Alert>
      )}

      {/* Optional Resume Draft Card */}
      {isLoggedIn && savedDraftCount > 0 && onResumeDraft && (
        <div className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-success-bg)]/60 border border-[var(--pnh-success-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[var(--pnh-text)]">
            <History className="w-4 h-4 text-[var(--pnh-success)] shrink-0" aria-hidden="true" />
            <span>
              پیش‌نویس ناتمام قبلی شما ({savedDraftCount.toLocaleString('fa-IR')} از{' '}
              {meta.questionCount.toLocaleString('fa-IR')} سؤال پاسخ‌داده‌شده) ذخیره شده است.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResumeDraft}
              className="btn-primary-pill !min-h-[38px] !px-4 !py-1.5 text-xs"
            >
              ادامه از جای قبلی
            </button>
            {onDiscardDraft && (
              <button
                type="button"
                onClick={onDiscardDraft}
                className="btn-outline-pill !min-h-[38px] !px-3.5 !py-1.5 text-xs"
              >
                شروع از ابتدا
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export interface QuizProgressStudioProps {
  testKey: AssessmentKey;
  currentIndex: number;
  totalQuestions: number;
  answeredCount: number;
  sectionLabel?: string;
  onOpenBreak?: () => void;
}

/**
 * Calming, anti-fatigue progress header with estimated remaining time,
 * evolving botanical dawn SVG companion, and one-click mindful breathing pause.
 */
export const QuizProgressStudio: React.FC<QuizProgressStudioProps> = ({
  testKey,
  currentIndex,
  totalQuestions,
  answeredCount,
  sectionLabel,
  onOpenBreak,
}) => {
  const meta = ASSESSMENT_BY_KEY[testKey];
  const progressRatio = totalQuestions > 0 ? (currentIndex + 1) / totalQuestions : 0;
  const pct = Math.round(progressRatio * 100);
  const remainingQuestions = Math.max(0, totalQuestions - answeredCount);
  const remainingMinutes = Math.max(
    1,
    Math.ceil((remainingQuestions / Math.max(1, totalQuestions)) * meta.estimatedMinutes),
  );

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-[var(--pnh-text)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--pnh-primary-text)]">
              <TestEmblemIcon testKey={testKey} className="w-4 h-4" />
              <span>
                سؤال {(currentIndex + 1).toLocaleString('fa-IR')} از{' '}
                {totalQuestions.toLocaleString('fa-IR')}
              </span>
            </span>
            <span className="text-[var(--pnh-text-muted)] font-semibold">
              ({pct.toLocaleString('fa-IR')}٪)
            </span>
            {sectionLabel && (
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[11px] font-semibold text-[var(--pnh-text-muted)]">
                {sectionLabel}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-[var(--pnh-text-muted)]">
            <span className="inline-flex items-center gap-1">
              <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>حدود {remainingMinutes.toLocaleString('fa-IR')} دقیقه باقی‌مانده</span>
            </span>
            {meta.supportsDraft && (
              <span>· پاسخ‌ها به‌صورت خودکار ذخیره می‌شوند</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <QuizAtmosphereCanvas
            progressRatio={progressRatio}
            className="hidden sm:block w-[124px] h-[38px]"
          />
          {onOpenBreak && totalQuestions >= 20 && (
            <button
              type="button"
              onClick={onOpenBreak}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] text-xs font-semibold text-[var(--pnh-text-muted)] hover:text-[var(--pnh-text)] hover:border-[var(--pnh-primary)] cursor-pointer transition-colors pnh-focus-ring"
              title="استراحت کوتاه تنفسی برای آرامش ذهن"
            >
              <Wind className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
              <span>مکث تنفسی</span>
            </button>
          )}
        </div>
      </div>

      {/* Smooth Progress Track */}
      <div className="progress-bar-bg !mb-0">
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export interface BreathingBreakCardProps {
  answeredCount: number;
  totalQuestions: number;
  onContinue: () => void;
}

/**
 * Optional serene mindful pause card offered at gentle milestones on longer tests
 * to prevent cognitive fatigue and improve psychometric answer quality.
 */
export const BreathingBreakCard: React.FC<BreathingBreakCardProps> = ({
  answeredCount,
  totalQuestions,
  onContinue,
}) => {
  const pct = Math.round((answeredCount / Math.max(1, totalQuestions)) * 100);

  return (
    <div className="pnh-question-fade py-8 px-4 sm:px-8 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] text-center flex flex-col items-center gap-5">
      <BreathingRingArt className="w-28 h-28" />

      <div className="space-y-2 max-w-md">
        <span className="inline-block px-3 py-1 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-xs font-bold text-[var(--pnh-primary-text)]">
          مکث آرامش · {pct.toLocaleString('fa-IR')}٪ مسیر طی شد
        </span>
        <h2 className="text-lg sm:text-xl font-extrabold text-[var(--pnh-text)] m-0">
          یک نفس عمیق بکشید؛ نیازی به عجله نیست
        </h2>
        <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] leading-7 m-0">
          تا اینجا به {answeredCount.toLocaleString('fa-IR')} سؤال از{' '}
          {totalQuestions.toLocaleString('fa-IR')} سؤال با دقت پاسخ داده‌اید. چند ثانیه به نقطه‌ای دورتر نگاه کنید، شانه‌ها را رها کنید، یک دم آرام و بازدم طولانی بکشید و هر زمان آماده بودید ادامه دهید.
        </p>
      </div>

      <button type="button" onClick={onContinue} className="btn-primary-pill min-w-[200px]">
        آماده‌ام، ادامه آزمون
      </button>
    </div>
  );
};

/**
 * Keyboard shortcut hook for smoother, less fatiguing answering on desktop:
 * - Keys 1..N select option 0..N-1
 * - Enter / ArrowLeft advances (when current question is answered)
 * - ArrowRight goes back to previous question
 */
export function useQuizKeyboardShortcuts(opts: {
  enabled: boolean;
  optionCount: number;
  onSelectIndex: (optionIdx: number) => void;
  onNext: () => void;
  onPrev: () => void;
  canNext: boolean;
  canPrev: boolean;
}) {
  const { enabled, optionCount, onSelectIndex, onNext, onPrev, canNext, canPrev } = opts;

  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const num = Number(e.key);
      if (Number.isInteger(num) && num >= 1 && num <= optionCount) {
        e.preventDefault();
        onSelectIndex(num - 1);
        return;
      }
      if (e.key === 'Enter' && canNext) {
        // Avoid double-triggering if focus is already on a button
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowRight' && canPrev) {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowLeft' && canNext) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enabled, optionCount, onSelectIndex, onNext, onPrev, canNext, canPrev]);
}

export const QuizPrintHeader: React.FC<{ testKey: AssessmentKey }> = ({ testKey }) => {
  const meta = ASSESSMENT_BY_KEY[testKey];
  return (
    <div className="print-header-brand">
      <div>
        <h2 className="text-lg font-extrabold text-[var(--pnh-text)] m-0">
          پناه | گزارش علمی ارزیابی روان‌شناختی
        </h2>
        <p className="text-xs text-[var(--pnh-text-muted)] m-0 mt-1">
          {meta.title} — {meta.citation}
        </p>
      </div>
      <div className="text-xs text-[var(--pnh-text-muted)] text-end">
        <div>تاریخ ارزیابی: {new Date().toLocaleDateString('fa-IR')}</div>
        <div className="mt-0.5">panahpsych.ir</div>
      </div>
    </div>
  );
};

export interface QuizResultFooterProps {
  ctaTitle?: string;
  ctaDescription?: string;
  onRestart: () => void;
}

export const QuizResultFooter: React.FC<QuizResultFooterProps> = ({
  ctaTitle = 'می‌خواهید این کارنامه را در جلسه با درمانگر بررسی کنید؟',
  ctaDescription = 'نتیجه این آزمون به‌صورت خودکار در پرونده شما ثبت شده است و درمانگر انتخابی‌تان می‌تواند از آن برای شروع دقیق‌تر جلسه استفاده کند.',
  onRestart,
}) => (
  <>
    <div className="dass-cta-box no-print">
      <h3 className="text-base sm:text-lg font-extrabold text-[var(--pnh-text)] m-0">{ctaTitle}</h3>
      <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] max-w-lg leading-relaxed m-0">
        {ctaDescription}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Link to="/booking" className="btn-primary-pill no-underline">
          رزرو نوبت با درمانگر پناه
        </Link>
        <Link to="/assessment-results" className="btn-outline-pill no-underline">
          مشاهده آرشیو کارنامه‌های من
        </Link>
      </div>
    </div>

    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 no-print">
      <button type="button" className="btn-outline-pill" onClick={() => window.print()}>
        <Printer className="w-4 h-4" aria-hidden="true" />
        <span>چاپ / ذخیره PDF کارنامه</span>
      </button>
      <button type="button" className="btn-outline-pill" onClick={onRestart}>
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
        <span>اجرای مجدد آزمون</span>
      </button>
    </div>
  </>
);
