import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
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

export type CfiFactor = 'alternatives' | 'control' | 'justification';

export interface CfiQuestion {
  id: number;
  text: string;
  factor: CfiFactor;
  reverse: boolean;
}

export const CFI_QUESTIONS: CfiQuestion[] = [
  { id: 1, text: 'من در درک موقعیت‌ها، توانایی خوبی دارم.', factor: 'control', reverse: false },
  { id: 2, text: 'هنگامی که با موقعیت‌های دشوار روبرو می‌شوم، تصمیم‌گیری برایم مشکل است.', factor: 'control', reverse: true },
  { id: 3, text: 'هنگام تصمیم‌گیری، چندین گزینه را در نظر می‌گیرم.', factor: 'alternatives', reverse: false },
  { id: 4, text: 'وقتی با موقعیت‌های سخت روبرو می‌شوم، احساس می‌کنم کنترل خودم را از دست می‌دهم.', factor: 'control', reverse: true },
  { id: 5, text: 'دوست دارم به موقعیت‌های سخت، از جهات مختلف نگاه کنم.', factor: 'alternatives', reverse: false },
  { id: 6, text: 'قبل از نتیجه‌گیری در مورد علل یک رفتار، به دنبال اطلاعات بیشتری می‌گردم.', factor: 'alternatives', reverse: false },
  { id: 7, text: 'هر زمان که با موقعیت‌های سخت روبرو هستم، آنقدر مضطرب می‌شوم که نمی‌توانم به راه‌حلی برای حل آن موقعیت فکر کنم.', factor: 'control', reverse: true },
  { id: 8, text: 'من سعی می‌کنم از دیدگاه افراد دیگر، به مسایل فکر کنم.', factor: 'justification', reverse: false },
  { id: 9, text: 'درک اینکه روش‌های بسیار متعددی برای کنار آمدن با موقعیت‌های سخت وجود دارد، برایم دشوار است.', factor: 'control', reverse: true },
  { id: 10, text: 'من خوب می‌توانم خودم را به جای دیگران قرار دهم.', factor: 'justification', reverse: false },
  { id: 11, text: 'وقتی با موقعیت‌های سخت روبرو می‌شوم، واقعاً نمی‌دانم چه کاری باید انجام دهم.', factor: 'control', reverse: true },
  { id: 12, text: 'مهم است که به موقعیت‌های سخت از زوایای زیادی نگاه کرد.', factor: 'alternatives', reverse: false },
  { id: 13, text: 'وقتی در موقعیت‌های دشواری هستم، قبل از تصمیم‌گیری در مورد نحوه‌ی مقابله با وضعیت به وجود آمده، چندین گزینه را در نظر می‌گیرم.', factor: 'alternatives', reverse: false },
  { id: 14, text: 'من اغلب از دیدگاه‌های مختلف، به یک موقعیت نگاه می‌کنم.', factor: 'alternatives', reverse: false },
  { id: 15, text: 'می‌توانم بر مشکلاتی که در زندگی با آن روبرو می‌شوم، غلبه کنم.', factor: 'control', reverse: false },
  { id: 16, text: 'هنگام نتیجه‌گیری در مورد علل یک رفتار، تمام اطلاعات و واقعیت‌های موجود را در نظر می‌گیرم.', factor: 'alternatives', reverse: false },
  { id: 17, text: 'احساس می‌کنم که در موقعیت‌های سخت، توانایی تغییر مسایل را ندارم.', factor: 'control', reverse: true },
  { id: 18, text: 'وقتی با موقعیت‌های سخت روبرو می‌شوم، صبر کرده و سعی می‌کنم به چندین راه‌حل برای حل آن موقعیت فکر کنم.', factor: 'alternatives', reverse: false },
  { id: 19, text: 'می‌توانم برای رفع موقعیت دشواری که با آن روبرو می‌شوم، به بیش از یک راه‌حل فکر کنم.', factor: 'alternatives', reverse: false },
  { id: 20, text: 'چندین گزینه را قبل از واکنش نشان دادن به موقعیت‌های دشوار، در نظر می‌گیرم.', factor: 'alternatives', reverse: false },
];

export const CFI_OPTIONS = [
  { val: 1, label: 'بسیار مخالفم' },
  { val: 2, label: 'مخالفم' },
  { val: 3, label: 'تا حدودی مخالفم' },
  { val: 4, label: 'نظری ندارم' },
  { val: 5, label: 'تا حدودی موافقم' },
  { val: 6, label: 'موافقم' },
  { val: 7, label: 'بسیار موافقم' },
];

export const FACTOR_CONFIG: Record<
  CfiFactor,
  { label: string; max: number; desc: string; count: number }
> = {
  alternatives: {
    label: 'ادراک گزینه‌های مختلف (خلق راهکارها)',
    max: 70,
    desc: 'توانایی در نظر گرفتن چندین راهکار و زاویه دید منعطف در برخورد با مسائل',
    count: 10,
  },
  control: {
    label: 'ادراک کنترل‌پذیری (مهار موقعیت دشوار)',
    max: 56,
    desc: 'باور به توانایی مدیریت، تسلط و جهت‌دهی سازنده به شرایط دشوار',
    count: 8,
  },
  justification: {
    label: 'ادراک توجیه رفتار (دیدگاه‌گیری و همدلی)',
    max: 14,
    desc: 'توانایی درک دیدگاه، انگیزه‌ها و دلایل رفتاری سایر افراد بدون پیش‌داوری',
    count: 2,
  },
};

function getCfiLevel(score: number) {
  if (score >= 105) return { label: 'سطح بالا (تاب‌آوری و انعطاف شناختی مطلوب)', cls: 'level-normal' };
  if (score >= 70) return { label: 'سطح متوسط (انعطاف‌پذیری در حد هنجار)', cls: 'level-mild' };
  return { label: 'سطح پایین (نیازمند تقویت انعطاف‌پذیری شناختی)', cls: 'level-moderate' };
}

export function CfiQuizPage() {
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
    new Array(CFI_QUESTIONS.length).fill(null),
  );

  const { savedDraft, persistDraft, clearDraft } = useQuizDraft<number | null>(
    'CFI',
    user?.id,
    CFI_QUESTIONS.length,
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

    if (currentIndex < CFI_QUESTIONS.length - 1) {
      window.setTimeout(() => {
        setCurrentIndex((prev) => (prev < CFI_QUESTIONS.length - 1 ? prev + 1 : prev));
      }, 240);
    }
  };

  const handleNext = () => {
    if (answers[currentIndex] === null) {
      setNotice('لطفاً یکی از گزینه‌های طیف ۷ درجه‌ای را انتخاب فرمایید.');
      return;
    }
    setNotice('');
    if (currentIndex < CFI_QUESTIONS.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      persistDraft(answers, nextIdx);
    } else {
      const unanswered = answers.findIndex((a) => a === null);
      if (unanswered !== -1) {
        setNotice(`گویه شماره ${(unanswered + 1).toLocaleString('fa-IR')} هنوز بی‌پاسخ مانده است.`);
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
    setAnswers(new Array(CFI_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz' && !showBreak,
    optionCount: CFI_OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(CFI_OPTIONS[idx].val),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  let totalScore = 0;
  let scoreAlternatives = 0;
  let scoreControl = 0;
  let scoreJustification = 0;

  CFI_QUESTIONS.forEach((q, i) => {
    const raw = answers[i] ?? 4;
    const itemScore = q.reverse ? 8 - raw : raw;
    totalScore += itemScore;
    if (q.factor === 'alternatives') scoreAlternatives += itemScore;
    else if (q.factor === 'control') scoreControl += itemScore;
    else scoreJustification += itemScore;
  });

  const levelInfo = getCfiLevel(totalScore);
  const answeredCount = answers.filter((a) => a !== null).length;
  const currentQ = CFI_QUESTIONS[currentIndex];

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;
    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'انعطاف‌پذیری شناختی (CFI)',
        result: `نمره کل ${totalScore} از ۱۴۰ (${levelInfo.label}) | گزینه‌ها: ${scoreAlternatives}/۷۰ | کنترل: ${scoreControl}/۵۶ | توجیه رفتار: ${scoreJustification}/۱۴`,
        details: buildStoredAssessmentDetails('CFI', {
          score: totalScore,
          alternatives: scoreAlternatives,
          control: scoreControl,
          justification: scoreJustification,
        }),
      }),
    );
  }, [screen, totalScore, levelInfo.label, scoreAlternatives, scoreControl, scoreJustification]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[820px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero
              testKey="CFI"
              isLoggedIn={Boolean(user)}
              savedDraftCount={savedDraft?.answers.filter((a) => a !== null).length || 0}
              onResumeDraft={handleResumeDraft}
              onDiscardDraft={clearDraft}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(Object.keys(FACTOR_CONFIG) as CfiFactor[]).map((k) => (
                  <div
                    key={k}
                    className="p-3.5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-1"
                  >
                    <div className="text-xs font-extrabold text-[var(--pnh-text)]">
                      {FACTOR_CONFIG[k].label}
                    </div>
                    <div className="text-[11.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                      {FACTOR_CONFIG[k].desc}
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
                با آگاهی از هدف پژوهشی و خودشناسی آزمون، آماده پاسخ‌دهی صادقانه به ۲۰ گویه هستم.
              </span>
            </label>

            <button
              type="button"
              className="btn-primary-pill mt-5 w-full"
              onClick={handleStart}
              disabled={!consent}
            >
              {user ? 'شروع آزمون انعطاف‌پذیری شناختی (CFI)' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="CFI"
              currentIndex={currentIndex}
              totalQuestions={CFI_QUESTIONS.length}
              answeredCount={answeredCount}
              sectionLabel={`بخش ${Math.min(2, Math.floor(currentIndex / 10) + 1).toLocaleString('fa-IR')} از ۲`}
              onOpenBreak={() => setShowBreak(true)}
            />

            {showBreak ? (
              <BreathingBreakCard
                answeredCount={answeredCount}
                totalQuestions={CFI_QUESTIONS.length}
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
                    میزان موافقت خود با عبارت زیر را در طیف ۷ درجه‌ای انتخاب کنید:
                  </p>
                  <h2 className="question-text">{currentQ.text}</h2>

                  <div className="options-group">
                    {CFI_OPTIONS.map((opt, idx) => {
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
                            {CFI_OPTIONS.map((_, dotIdx) => (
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
                    سؤال قبل
                  </button>
                  <button type="button" className="btn-primary-pill" onClick={handleNext}>
                    {currentIndex === CFI_QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'سؤال بعد'}
                  </button>
                </div>

                <div className="quiz-keyboard-hint">
                  <span>کلیدهای ۱ تا ۷ برای انتخاب سریع گزینه · کلیدهای جهت‌دار برای جابه‌جایی</span>
                </div>

                <div className="mt-6 p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
                  <div className="flex justify-between text-xs font-bold text-[var(--pnh-text-muted)] mb-2.5">
                    <span>وضعیت پاسخ به گویه‌ها:</span>
                    <span>
                      {answeredCount.toLocaleString('fa-IR')} از ۲۰ پاسخ داده شده
                    </span>
                  </div>
                  <div className="grid grid-cols-10 gap-1.5">
                    {CFI_QUESTIONS.map((q, idx) => {
                      const isAns = answers[idx] !== null;
                      const isCurrent = idx === currentIndex;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`h-8 rounded-[8px] text-xs font-bold cursor-pointer border transition-colors ${
                            isCurrent
                              ? 'bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] border-transparent'
                              : isAns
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
            <QuizPrintHeader testKey="CFI" />

            <h1 className="dass-title">کارنامه تفصیلی انعطاف‌پذیری شناختی (CFI)</h1>
            <p className="dass-subtitle">
              در این آزمون نمرات بالاتر به معنای توانمندی بیشتر در خلق راه‌حل‌ها و حفظ حس کنترل در شرایط دشوار است.
            </p>

            <div className="result-grid">
              <div className="result-item">
                <div className="result-scale-label">نمره کل CFI</div>
                <div className="result-score-text">
                  {totalScore.toLocaleString('fa-IR')} از ۱۴۰
                </div>
                <div className={`level-badge ${levelInfo.cls}`}>{levelInfo.label}</div>
              </div>
              <div className="result-item">
                <div className="result-scale-label">ادراک گزینه‌های مختلف</div>
                <div className="result-score-text">
                  {scoreAlternatives.toLocaleString('fa-IR')} از ۷۰
                </div>
              </div>
              <div className="result-item">
                <div className="result-scale-label">کنترل‌پذیری / دیدگاه‌گیری</div>
                <div className="result-score-text text-lg">
                  کنترل {scoreControl.toLocaleString('fa-IR')}/۵۶ · دیدگاه{' '}
                  {scoreJustification.toLocaleString('fa-IR')}/۱۴
                </div>
              </div>
            </div>

            <SmartAnalysisCard
              testType="CFI"
              data={{
                score: totalScore,
                alternatives: scoreAlternatives,
                control: scoreControl,
                justification: scoreJustification,
              }}
            />

            <QuizResultFooter
              ctaTitle="تمایل دارید مهارت‌های بازسازی شناختی را همراه با درمانگر تمرین کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
