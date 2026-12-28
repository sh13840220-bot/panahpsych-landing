import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Reveal } from '../components/Reveal';
import { SmartAnalysisCard } from '../components/SmartAnalysisCard';
import { saveAssessmentResult } from '../lib/saveAssessmentResult';
import { useQuizDraft } from '../assessments/useQuizDraft';
import {
  BreathingBreakCard,
  QuizBackLink,
  QuizIntroHero,
  QuizPrintHeader,
  QuizProgressStudio,
  QuizResultFooter,
  useQuizKeyboardShortcuts,
} from '../assessments/QuizShell';
import { Alert } from '../ui';

export type BaiSubscale = 'somatic' | 'cognitive' | 'fear';

export interface BaiQuestion {
  id: number;
  text: string;
  subscale: BaiSubscale;
}

export const BAI_QUESTIONS: BaiQuestion[] = [
  { id: 1, text: 'کرختی و گزگز کردن (مورمور شدن دست و پا)', subscale: 'somatic' },
  { id: 2, text: 'احساس داغی و گرگرفتگی', subscale: 'somatic' },
  { id: 3, text: 'لرزش در پاها', subscale: 'somatic' },
  { id: 4, text: 'ناتوانی در رسیدن به آرامش و ریلکس شدن', subscale: 'cognitive' },
  { id: 5, text: 'ترس از وقوع حوادث بد و ناگوار', subscale: 'fear' },
  { id: 6, text: 'سرگیجه، منگی و سیاهی رفتن چشم‌ها', subscale: 'somatic' },
  { id: 7, text: 'تپش قلب شدید یا نفس‌نفس زدن', subscale: 'somatic' },
  { id: 8, text: 'حالت متغیر و بی‌ثباتی روانی/حرکتی', subscale: 'cognitive' },
  { id: 9, text: 'احساس وحشت‌زدگی و هراس شدید', subscale: 'fear' },
  { id: 10, text: 'احساس عصبی بودن و کلافگی', subscale: 'cognitive' },
  { id: 11, text: 'احساس خفگی و تنگی در گلو', subscale: 'somatic' },
  { id: 12, text: 'لرزش دست‌ها', subscale: 'somatic' },
  { id: 13, text: 'لرزش و رعشه در کل بدن', subscale: 'somatic' },
  { id: 14, text: 'ترس از دست دادن کنترل رفتار', subscale: 'fear' },
  { id: 15, text: 'به سختی نفس کشیدن و تنگی نفس', subscale: 'somatic' },
  { id: 16, text: 'ترس از مردن', subscale: 'fear' },
  { id: 17, text: 'احساس ترسیدگی (حالت مداوم ترس)', subscale: 'fear' },
  { id: 18, text: 'سوءهاضمه، دل‌پیچه و ناراحتی در ناحیه شکم', subscale: 'somatic' },
  { id: 19, text: 'احساس ضعف شدید یا از حال رفتن (غش کردن)', subscale: 'somatic' },
  { id: 20, text: 'سرخ شدن صورت', subscale: 'somatic' },
  { id: 21, text: 'عرق کردن زیاد (نه در اثر گرما)', subscale: 'somatic' },
];

export const BAI_OPTIONS = [
  { val: 0, label: 'اصلاً (این علامت را نداشته‌ام)' },
  { val: 1, label: 'خفیف (وجود داشته اما زیاد ناراحتم نکرده است)' },
  { val: 2, label: 'متوسط (ناخوشایند بوده اما قابل تحمل است)' },
  { val: 3, label: 'شدید (بسیار شدید و آزاردهنده بوده است)' },
];

export const SUBSCALE_META: Record<
  BaiSubscale,
  { title: string; desc: string; max: number; count: number }
> = {
  somatic: {
    title: 'علائم بدنی و فیزیولوژیک (Somatic)',
    desc: '۱۳ گویه: تپش قلب، لرزش، تنفس، سرگیجه، تعریق، سوءهاضمه و گرگرفتگی',
    max: 39,
    count: 13,
  },
  cognitive: {
    title: 'علائم ذهنی و شناختی (Cognitive)',
    desc: '۳ گویه: ناتوانی در آرامش، بی‌ثباتی، عصبی‌بودن و کلافگی',
    max: 9,
    count: 3,
  },
  fear: {
    title: 'علائم ترس و هراس (Panic / Fear)',
    desc: '۵ گویه: ترس از مرگ، حوادث ناگوار، از دست دادن کنترل و وحشت‌زدگی',
    max: 15,
    count: 5,
  },
};

function getBaiSeverity(score: number) {
  if (score <= 7) return { level: 'حداقل / طبیعی', cls: 'level-normal' };
  if (score <= 15) return { level: 'اضطراب خفیف', cls: 'level-mild' };
  if (score <= 25) return { level: 'اضطراب متوسط', cls: 'level-moderate' };
  return { level: 'اضطراب شدید', cls: 'level-extreme' };
}

export function BaiQuizPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const resultSavedRef = useRef(false);

  const [screen, setScreen] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [showBreak, setShowBreak] = useState(false);
  const [notice, setNotice] = useState('');
  const [consent, setConsent] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(BAI_QUESTIONS.length).fill(null),
  );

  const { savedDraft, persistDraft, clearDraft } = useQuizDraft<number | null>(
    'BAI',
    user?.id,
    BAI_QUESTIONS.length,
    Boolean(user),
  );

  const handleStart = () => {
    if (!user) {
      navigate(`/auth-soon?redirect=${encodeURIComponent(location.pathname)}`, {
        state: { from: location.pathname },
      });
      return;
    }
    if (!consent) return;
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeDraft = () => {
    if (!savedDraft) return;
    setAnswers(savedDraft.answers);
    setCurrentIndex(savedDraft.currentIndex);
    setConsent(true);
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (val: number) => {
    setNotice('');
    const updated = [...answers];
    updated[currentIndex] = val;
    setAnswers(updated);
    persistDraft(updated, currentIndex);

    if (currentIndex < BAI_QUESTIONS.length - 1) {
      window.setTimeout(() => {
        setCurrentIndex((prev) => (prev < BAI_QUESTIONS.length - 1 ? prev + 1 : prev));
      }, 240);
    }
  };

  const handleNext = () => {
    if (answers[currentIndex] === null) {
      setNotice('لطفاً شدت این علامت را از میان ۴ گزینه انتخاب کنید.');
      return;
    }
    setNotice('');
    if (currentIndex < BAI_QUESTIONS.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      persistDraft(answers, nextIdx);
    } else {
      const unanswered = answers.findIndex((a) => a === null);
      if (unanswered !== -1) {
        setNotice(`علامت شماره ${(unanswered + 1).toLocaleString('fa-IR')} هنوز بی‌پاسخ مانده است.`);
        setCurrentIndex(unanswered);
        return;
      }
      clearDraft();
      setScreen('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    setNotice('');
    if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
  };

  const handleRestart = () => {
    resultSavedRef.current = false;
    clearDraft();
    setShowBreak(false);
    setNotice('');
    setCurrentIndex(0);
    setAnswers(new Array(BAI_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz' && !showBreak,
    optionCount: BAI_OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(BAI_OPTIONS[idx].val),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  const totalScore = answers.reduce<number>((sum, v) => sum + (v ?? 0), 0);
  const severity = getBaiSeverity(totalScore);

  let scoreSomatic = 0;
  let scoreCognitive = 0;
  let scoreFear = 0;
  BAI_QUESTIONS.forEach((q, idx) => {
    const val = answers[idx] ?? 0;
    if (q.subscale === 'somatic') scoreSomatic += val;
    else if (q.subscale === 'cognitive') scoreCognitive += val;
    else scoreFear += val;
  });

  const answeredCount = answers.filter((a) => a !== null).length;
  const currentQ = BAI_QUESTIONS[currentIndex];

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;
    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'BAI (اضطراب بک)',
        result: `نمره کل: ${totalScore} از ۶۳ (${severity.level}) | بدنی: ${scoreSomatic}/۳۹، شناختی: ${scoreCognitive}/۹، هراس: ${scoreFear}/۱۵`,
        details: buildStoredAssessmentDetails('BAI', {
          score: totalScore,
          somatic: scoreSomatic,
          cognitive: scoreCognitive,
          fear: scoreFear,
          answers,
        }),
      }),
    );
  }, [screen, totalScore, severity.level, scoreSomatic, scoreCognitive, scoreFear, answers]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[820px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero
              testKey="BAI"
              isLoggedIn={Boolean(user)}
              savedDraftCount={savedDraft?.answers.filter((a) => a !== null).length || 0}
              onResumeDraft={handleResumeDraft}
              onDiscardDraft={clearDraft}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(Object.keys(SUBSCALE_META) as BaiSubscale[]).map((k) => (
                  <div
                    key={k}
                    className="p-3.5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-1"
                  >
                    <div className="text-xs font-extrabold text-[var(--pnh-text)]">
                      {SUBSCALE_META[k].title}
                    </div>
                    <div className="text-[11.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                      {SUBSCALE_META[k].desc}
                    </div>
                  </div>
                ))}
              </div>
            </QuizIntroHero>

            <label className="dass-consent-label mt-5">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                توضیحات آزمون را مطالعه کردم و می‌پذیرم که این پرسشنامه ابزار غربالگری است، نه تشخیص پزشکی یا بالینی.
              </span>
            </label>

            <button
              type="button"
              className="btn-primary-pill mt-5 w-full"
              onClick={handleStart}
              disabled={!consent}
            >
              {user ? 'شروع پرسشنامه اضطراب بک (۲۱ علامت)' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="BAI"
              currentIndex={currentIndex}
              totalQuestions={BAI_QUESTIONS.length}
              answeredCount={answeredCount}
              sectionLabel={`بخش ${Math.min(3, Math.floor(currentIndex / 7) + 1).toLocaleString('fa-IR')} از ۳`}
              onOpenBreak={() => setShowBreak(true)}
            />

            {showBreak ? (
              <BreathingBreakCard
                answeredCount={answeredCount}
                totalQuestions={BAI_QUESTIONS.length}
                onContinue={() => setShowBreak(false)}
              />
            ) : (
              <>
                {notice && (
                  <Alert tone="warning" className="mb-4">
                    {notice}
                  </Alert>
                )}

                <div key={currentIndex} className="pnh-question-fade">
                  <p className="text-xs font-semibold text-[var(--pnh-text-muted)] mb-2">
                    در طول یک هفته گذشته تا امروز، چقدر از علامت زیر احساس ناراحتی کرده‌اید؟
                  </p>
                  <h2 className="question-text">{currentQ.text}</h2>

                  <div className="options-group">
                    {BAI_OPTIONS.map((opt, idx) => {
                      const isSelected = answers[currentIndex] === opt.val;
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          className={`option-btn ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectOption(opt.val)}
                        >
                          <span className="option-radio">
                            {isSelected ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : null}
                          </span>
                          <span className="option-label">{opt.label}</span>
                          <span className="option-scale-dots" aria-hidden="true">
                            {BAI_OPTIONS.map((_, dotIdx) => (
                              <span
                                key={dotIdx}
                                className={`option-scale-dot ${dotIdx <= idx ? 'filled' : ''}`}
                              />
                            ))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="quiz-nav-row">
                  <button
                    type="button"
                    className="btn-outline-pill"
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                  >
                    علامت قبلی
                  </button>
                  <button type="button" className="btn-primary-pill" onClick={handleNext}>
                    {currentIndex === BAI_QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'علامت بعدی'}
                  </button>
                </div>

                <div className="quiz-keyboard-hint">
                  <span>کلیدهای ۱ تا ۴ برای انتخاب سریع گزینه · کلیدهای جهت‌دار برای جابه‌جایی</span>
                </div>

                {/* Quick question jump map */}
                <div className="mt-6 p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
                  <div className="flex justify-between text-xs font-bold text-[var(--pnh-text-muted)] mb-2.5">
                    <span>وضعیت پاسخ‌گویی به علائم:</span>
                    <span>
                      {answeredCount.toLocaleString('fa-IR')} از ۲۱ پاسخ داده شده
                    </span>
                  </div>
                  <div className="grid grid-cols-7 sm:grid-cols-11 gap-1.5">
                    {BAI_QUESTIONS.map((q, idx) => {
                      const isAnswered = answers[idx] !== null;
                      const isCurrent = idx === currentIndex;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`h-8 rounded-[8px] text-xs font-bold cursor-pointer border transition-colors ${
                            isCurrent
                              ? 'bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] border-transparent'
                              : isAnswered
                                ? 'bg-[var(--pnh-success-bg)] text-[var(--pnh-success)] border-[var(--pnh-success-border)]'
                                : 'bg-[var(--pnh-surface)] text-[var(--pnh-text-muted)] border-[var(--pnh-border)]'
                          }`}
                        >
                          {q.id.toLocaleString('fa-IR')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </Reveal>
        )}

        {screen === 'result' && (
          <Reveal className="dass-card">
            <QuizPrintHeader testKey="BAI" />

            <h1 className="dass-title">کارنامه جامع اضطراب بک (BAI)</h1>
            <p className="dass-subtitle">
              بررسی تفکیکی علائم بدنی، تنش ذهنی و هراس در طول یک هفته گذشته.
            </p>

            <div className="result-grid">
              <div className="result-item">
                <div className="result-scale-label">نمره کل اضطراب بک</div>
                <div className="result-score-text">
                  {totalScore.toLocaleString('fa-IR')} از ۶۳
                </div>
                <div className={`level-badge ${severity.cls}`}>{severity.level}</div>
              </div>
              <div className="result-item">
                <div className="result-scale-label">بُعد بدنی و فیزیولوژیک</div>
                <div className="result-score-text">
                  {scoreSomatic.toLocaleString('fa-IR')} از ۳۹
                </div>
              </div>
              <div className="result-item">
                <div className="result-scale-label">بُعد ذهنی / هراس</div>
                <div className="result-score-text text-lg">
                  ذهنی {scoreCognitive.toLocaleString('fa-IR')}/۹ · هراس{' '}
                  {scoreFear.toLocaleString('fa-IR')}/۱۵
                </div>
              </div>
            </div>

            <SmartAnalysisCard
              testType="BAI"
              data={{
                score: totalScore,
                somatic: scoreSomatic,
                cognitive: scoreCognitive,
                fear: scoreFear,
                answers,
              }}
            />

            {/* Calm Psychoeducation: Stress vs Anxiety Table */}
            <div className="mt-6 p-5 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[var(--pnh-text)] flex items-center gap-2 m-0">
                <BookOpen className="w-4 h-4 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                <span>تفاوت علمی استرس و اضطراب (آموزش روان‌شناختی)</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs sm:text-sm text-start">
                  <thead>
                    <tr className="bg-[var(--pnh-surface-muted)] border-b border-[var(--pnh-border)]">
                      <th className="p-2.5 font-extrabold text-[var(--pnh-text)]">ویژگی</th>
                      <th className="p-2.5 font-extrabold text-[var(--pnh-text)]">استرس (Stress)</th>
                      <th className="p-2.5 font-extrabold text-[var(--pnh-text)]">اضطراب (Anxiety)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--pnh-divider)]">
                    <tr>
                      <td className="p-2.5 font-bold text-[var(--pnh-text)]">منبع و محرک</td>
                      <td className="p-2.5 text-[var(--pnh-text-muted)]">علت بیرونی و مشخص (ضرب‌الاجل، امتحان، فشار کاری)</td>
                      <td className="p-2.5 text-[var(--pnh-text-muted)]">منشأ مبهم یا پیش‌بینی تهدید آینده بدون تناسب با خطر عینی</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-[var(--pnh-text)]">کارکرد</td>
                      <td className="p-2.5 text-[var(--pnh-text-muted)]">در سطح خفیف می‌تواند هوشیاری و آمادگی عمل ایجاد کند</td>
                      <td className="p-2.5 text-[var(--pnh-text-muted)]">موجب تنش ممتد، فرسایش بدنی یا رفتارهای اجتنابی می‌شود</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-[var(--pnh-text)]">مدت بقا</td>
                      <td className="p-2.5 text-[var(--pnh-text-muted)]">پس از رفع موقعیت فشارآور به‌تدریج فروکش می‌کند</td>
                      <td className="p-2.5 text-[var(--pnh-text-muted)]">ممکن است حتی در نبود خطر فوری نیز در ذهن و بدن ادامه یابد</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <QuizResultFooter
              ctaTitle="می‌خواهید الگوی اضطراب بدنی و ذهنی خود را با درمانگر بررسی کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
