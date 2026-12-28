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

export interface Question {
  id: number;
  scale: 'D' | 'A' | 'S';
  text: string;
}

export const QUESTIONS: Question[] = [
  { id: 1, scale: 'S', text: 'به سختی می‌توانستم آرام بگیرم و از فشار روانی رها شوم.' },
  { id: 2, scale: 'A', text: 'متوجه خشکی دهانم می‌شدم.' },
  { id: 3, scale: 'D', text: 'انگار اصلاً نمی‌توانستم هیچ احساس مثبتی را تجربه کنم.' },
  { id: 4, scale: 'A', text: 'دچار مشکل تنفسی می‌شدم (مثلاً نفس‌نفس‌زدن یا تنگی نفس بدون هیچ فعالیت بدنی).' },
  { id: 5, scale: 'D', text: 'برایم سخت بود که انگیزه‌ای برای انجام کارها پیدا کنم.' },
  { id: 6, scale: 'S', text: 'تمایل داشتم نسبت به موقعیت‌ها واکنش بیش از حد نشان دهم.' },
  { id: 7, scale: 'A', text: 'دچار لرزش می‌شدم (مثلاً در دست‌هایم).' },
  { id: 8, scale: 'S', text: 'احساس می‌کردم انرژی عصبی زیادی مصرف می‌کنم.' },
  { id: 9, scale: 'A', text: 'نگران موقعیت‌هایی بودم که ممکن بود دچار وحشت‌زدگی بشوم و جلوی دیگران خجالت بکشم.' },
  { id: 10, scale: 'D', text: 'احساس می‌کردم چیزی برای امیدوار بودن به آن ندارم.' },
  { id: 11, scale: 'S', text: 'خودم را در حالت بی‌قراری و آشفتگی می‌یافتم.' },
  { id: 12, scale: 'S', text: 'آرام‌شدن برایم دشوار بود.' },
  { id: 13, scale: 'D', text: 'احساس دلتنگی و غمگینی می‌کردم.' },
  { id: 14, scale: 'S', text: 'نسبت به هر چیزی که مانع ادامه‌ی کارم می‌شد، بی‌تحمل بودم.' },
  { id: 15, scale: 'A', text: 'احساس می‌کردم نزدیک به یک حمله‌ی وحشت‌زدگی هستم.' },
  { id: 16, scale: 'D', text: 'نمی‌توانستم نسبت به هیچ چیزی مشتاق و پرانرژی باشم.' },
  { id: 17, scale: 'D', text: 'احساس می‌کردم به‌عنوان یک انسان، ارزش چندانی ندارم.' },
  { id: 18, scale: 'S', text: 'احساس می‌کردم نسبتاً زودرنج شده‌ام.' },
  { id: 19, scale: 'A', text: 'بدون هیچ فعالیت بدنی، متوجه ضربان قلبم می‌شدم (مثلاً افزایش ضربان یا جاافتادن یک ضربان).' },
  { id: 20, scale: 'A', text: 'بدون دلیل موجه، احساس ترس می‌کردم.' },
  { id: 21, scale: 'D', text: 'احساس می‌کردم زندگی بی‌معناست.' },
];

export const OPTIONS = [
  { value: 0, label: 'اصلاً شامل حال من نمی‌شد' },
  { value: 1, label: 'تا حدی شامل حال من می‌شد، یا گاهی' },
  { value: 2, label: 'تا حد زیادی شامل حال من می‌شد، یا اغلب اوقات' },
  { value: 3, label: 'خیلی زیاد شامل حال من می‌شد، یا بیشتر اوقات' },
];

const SEVERITY: Record<'D' | 'A' | 'S', Array<[number, number, string, string]>> = {
  D: [
    [0, 9, 'طبیعی', 'level-normal'],
    [10, 13, 'خفیف', 'level-mild'],
    [14, 20, 'متوسط', 'level-moderate'],
    [21, 27, 'شدید', 'level-severe'],
    [28, 999, 'بسیار شدید', 'level-extreme'],
  ],
  A: [
    [0, 7, 'طبیعی', 'level-normal'],
    [8, 9, 'خفیف', 'level-mild'],
    [10, 14, 'متوسط', 'level-moderate'],
    [15, 19, 'شدید', 'level-severe'],
    [20, 999, 'بسیار شدید', 'level-extreme'],
  ],
  S: [
    [0, 14, 'طبیعی', 'level-normal'],
    [15, 18, 'خفیف', 'level-mild'],
    [19, 25, 'متوسط', 'level-moderate'],
    [26, 33, 'شدید', 'level-severe'],
    [34, 999, 'بسیار شدید', 'level-extreme'],
  ],
};

const SCALE_LABEL: Record<'D' | 'A' | 'S', string> = {
  D: 'افسردگی',
  A: 'اضطراب',
  S: 'استرس',
};

function getSeverity(scale: 'D' | 'A' | 'S', score: number) {
  for (const [min, max, label, cls] of SEVERITY[scale]) {
    if (score >= min && score <= max) {
      return { label, cls };
    }
  }
  return { label: '', cls: '' };
}

export function Dass21QuizPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const resultSavedRef = useRef(false);
  const [screen, setScreen] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [showBreak, setShowBreak] = useState(false);
  const [consent, setConsent] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(QUESTIONS.length).fill(null));

  const { savedDraft, persistDraft, clearDraft } = useQuizDraft<number | null>(
    'DASS21',
    user?.id,
    QUESTIONS.length,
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

  const handleSelectOption = (value: number) => {
    const updated = [...answers];
    updated[currentIndex] = value;
    setAnswers(updated);
    persistDraft(updated, currentIndex);
  };

  const handleNext = () => {
    if (answers[currentIndex] === null) return;
    if (currentIndex < QUESTIONS.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      persistDraft(answers, nextIdx);
    } else {
      clearDraft();
      setScreen('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
  };

  const handleRestart = () => {
    resultSavedRef.current = false;
    clearDraft();
    setShowBreak(false);
    setCurrentIndex(0);
    setAnswers(new Array(QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz' && !showBreak,
    optionCount: OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(OPTIONS[idx].value),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  const raw = { D: 0, A: 0, S: 0 };
  QUESTIONS.forEach((q, i) => {
    raw[q.scale] += answers[i] ?? 0;
  });
  const finalScores = { D: raw.D * 2, A: raw.A * 2, S: raw.S * 2 };
  const answeredCount = answers.filter((a) => a !== null).length;

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;

    const dSev = getSeverity('D', finalScores.D).label;
    const aSev = getSeverity('A', finalScores.A).label;
    const sSev = getSeverity('S', finalScores.S).label;

    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'DASS-21',
        result: `افسردگی: ${finalScores.D} (${dSev}) | اضطراب: ${finalScores.A} (${aSev}) | استرس: ${finalScores.S} (${sSev})`,
        details: buildStoredAssessmentDetails('DASS21', { ...finalScores, answers }),
      }),
    );
  }, [screen, finalScores.D, finalScores.A, finalScores.S, answers]);

  return (
    <main className="dass21-page container">
      <div className="max-w-[780px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero
              testKey="DASS21"
              isLoggedIn={Boolean(user)}
              savedDraftCount={savedDraft?.answers.filter((a) => a !== null).length || 0}
              onResumeDraft={handleResumeDraft}
              onDiscardDraft={clearDraft}
            />

            <label className="dass-consent-label mt-5">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                می‌پذیرم که این آزمون جنبه‌ی غربالگری دارد و نتیجه‌ی آن را به‌عنوان تشخیص قطعی تلقی نمی‌کنم.
              </span>
            </label>

            <button
              type="button"
              className="btn-primary-pill mt-5 w-full"
              onClick={handleStart}
              disabled={!consent}
            >
              {user ? 'شروع آزمون DASS-21' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="DASS21"
              currentIndex={currentIndex}
              totalQuestions={QUESTIONS.length}
              answeredCount={answeredCount}
              sectionLabel={`بخش ${Math.min(3, Math.floor(currentIndex / 7) + 1).toLocaleString('fa-IR')} از ۳`}
              onOpenBreak={() => setShowBreak(true)}
            />

            {showBreak ? (
              <BreathingBreakCard
                answeredCount={answeredCount}
                totalQuestions={QUESTIONS.length}
                onContinue={() => setShowBreak(false)}
              />
            ) : (
              <>
                <div key={currentIndex} className="pnh-question-fade">
                  <p className="text-xs font-semibold text-[var(--pnh-text-muted)] mb-2">
                    این جمله تا چه اندازه در روزهای اخیر برای شما صادق بوده است؟
                  </p>
                  <h2 className="question-text">{QUESTIONS[currentIndex].text}</h2>

                  <div className="options-group">
                    {OPTIONS.map((opt, idx) => {
                      const isSelected = answers[currentIndex] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          className={`option-btn ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectOption(opt.value)}
                        >
                          <span className="option-radio">
                            {isSelected ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : null}
                          </span>
                          <span className="option-label">{opt.label}</span>
                          <span className="option-scale-dots" aria-hidden="true">
                            {OPTIONS.map((_, dotIdx) => (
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
                  <button
                    type="button"
                    className="btn-primary-pill"
                    onClick={handleNext}
                    disabled={answers[currentIndex] === null}
                  >
                    {currentIndex === QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'سؤال بعد'}
                  </button>
                </div>

                <div className="quiz-keyboard-hint">
                  <span>کلیدهای ۱ تا ۴ برای انتخاب سریع گزینه · کلید Enter برای ادامه</span>
                </div>
              </>
            )}
          </Reveal>
        )}

        {screen === 'result' && (
          <Reveal className="dass-card">
            <QuizPrintHeader testKey="DASS21" />

            <h1 className="dass-title">کارنامه سه‌بعدی DASS-21 شما</h1>
            <p className="dass-subtitle">
              نمرات استاندارد دو برابر شده (دامنه ۰ تا ۴۲ برای هر محور) بر پایه کلید رسمی لاوی‌باند.
            </p>

            <div className="result-grid">
              {(['D', 'A', 'S'] as const).map((scale) => {
                const score = finalScores[scale];
                const { label, cls } = getSeverity(scale, score);
                return (
                  <div key={scale} className="result-item">
                    <div className="result-scale-label">{SCALE_LABEL[scale]}</div>
                    <div className="result-score-text">{score.toLocaleString('fa-IR')} از ۴۲</div>
                    <div className={`level-badge ${cls}`}>{label}</div>
                  </div>
                );
              })}
            </div>

            <SmartAnalysisCard testType="DASS21" data={{ ...finalScores, answers }} />

            <QuizResultFooter
              ctaTitle="می‌خواهید در این مسیر همراه تخصصی کنار خود داشته باشید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
