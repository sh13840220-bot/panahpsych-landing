import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Reveal } from '../components/Reveal';
import { SmartAnalysisCard } from '../components/SmartAnalysisCard';
import { saveAssessmentResult } from '../lib/saveAssessmentResult';
import {
  QuizBackLink,
  QuizIntroHero,
  QuizPrintHeader,
  QuizProgressStudio,
  QuizResultFooter,
  useQuizKeyboardShortcuts,
} from '../assessments/QuizShell';

export interface Question {
  id: number;
  reverse: boolean;
  text: string;
}

export const ROSENBERG_QUESTIONS: Question[] = [
  { id: 1, reverse: false, text: 'در مجموع، از خودم راضی هستم.' },
  { id: 2, reverse: true, text: 'گاهی فکر می‌کنم اصلاً آدم بی‌ارزشی هستم.' },
  { id: 3, reverse: false, text: 'احساس می‌کنم ویژگی‌های خوب زیادی دارم.' },
  { id: 4, reverse: false, text: 'می‌توانم کارها را به‌خوبی اکثر افراد دیگر انجام دهم.' },
  { id: 5, reverse: true, text: 'احساس می‌کنم چیز زیادی برای افتخارکردن ندارم.' },
  { id: 6, reverse: true, text: 'گاهی واقعاً احساس بی‌فایده‌بودن می‌کنم.' },
  { id: 7, reverse: false, text: 'احساس می‌کنم انسان باارزشی هستم، دست‌کم هم‌سطح دیگران.' },
  { id: 8, reverse: true, text: 'ای‌کاش می‌توانستم احترام بیشتری برای خودم قائل باشم.' },
  { id: 9, reverse: true, text: 'در مجموع، تمایل دارم فکر کنم که آدم شکست‌خورده‌ای هستم.' },
  { id: 10, reverse: false, text: 'نگرش مثبتی نسبت به خودم دارم.' },
];

export const ROSENBERG_OPTIONS = [
  { value: 0, label: 'کاملاً مخالفم' },
  { value: 1, label: 'مخالفم' },
  { value: 2, label: 'موافقم' },
  { value: 3, label: 'کاملاً موافقم' },
];

function getLevel(score: number) {
  if (score <= 14) return { label: 'پایین', cls: 'level-moderate' };
  if (score <= 25) return { label: 'متعادل / سالم', cls: 'level-mild' };
  return { label: 'بالا و مستحکم', cls: 'level-normal' };
}

export function RosenbergQuizPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const resultSavedRef = useRef(false);
  const [screen, setScreen] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [consent, setConsent] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(ROSENBERG_QUESTIONS.length).fill(null),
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

  const handleSelectOption = (value: number) => {
    const updated = [...answers];
    updated[currentIndex] = value;
    setAnswers(updated);
  };

  const handleNext = () => {
    if (answers[currentIndex] === null) return;
    if (currentIndex < ROSENBERG_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setScreen('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
  };

  const handleRestart = () => {
    resultSavedRef.current = false;
    setCurrentIndex(0);
    setAnswers(new Array(ROSENBERG_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz',
    optionCount: ROSENBERG_OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(ROSENBERG_OPTIONS[idx].value),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  let totalScore = 0;
  ROSENBERG_QUESTIONS.forEach((q, i) => {
    const raw = answers[i] ?? 0;
    totalScore += q.reverse ? 3 - raw : raw;
  });

  const levelInfo = getLevel(totalScore);
  const answeredCount = answers.filter((a) => a !== null).length;

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;
    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'عزت نفس روزنبرگ',
        result: `نمره ${totalScore} از ۳۰ - سطح ${levelInfo.label}`,
        details: buildStoredAssessmentDetails('ROSENBERG', { score: totalScore, answers }),
      }),
    );
  }, [screen, totalScore, levelInfo.label, answers]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[780px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero testKey="ROSENBERG" isLoggedIn={Boolean(user)} />

            <label className="dass-consent-label mt-5">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                می‌پذیرم که این آزمون جنبه‌ی غربالگری و خودشناسی دارد و نتیجه‌ی آن را به‌عنوان تشخیص قطعی تلقی نمی‌کنم.
              </span>
            </label>

            <button
              type="button"
              className="btn-primary-pill mt-5 w-full"
              onClick={handleStart}
              disabled={!consent}
            >
              {user ? 'شروع آزمون عزت‌نفس روزنبرگ' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="ROSENBERG"
              currentIndex={currentIndex}
              totalQuestions={ROSENBERG_QUESTIONS.length}
              answeredCount={answeredCount}
            />

            <div key={currentIndex} className="pnh-question-fade">
              <p className="text-xs font-semibold text-[var(--pnh-text-muted)] mb-2">
                تا چه اندازه با عبارت زیر در مورد خودتان موافق هستید؟
              </p>
              <h2 className="question-text">{ROSENBERG_QUESTIONS[currentIndex].text}</h2>

              <div className="options-group">
                {ROSENBERG_OPTIONS.map((opt, idx) => {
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
                        {ROSENBERG_OPTIONS.map((_, dotIdx) => (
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
                {currentIndex === ROSENBERG_QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'سؤال بعد'}
              </button>
            </div>

            <div className="quiz-keyboard-hint">
              <span>کلیدهای ۱ تا ۴ برای انتخاب سریع گزینه · کلید Enter برای ادامه</span>
            </div>
          </Reveal>
        )}

        {screen === 'result' && (
          <Reveal className="dass-card">
            <QuizPrintHeader testKey="ROSENBERG" />

            <h1 className="dass-title">کارنامه و تحلیل علمی عزت‌نفس شما</h1>
            <p className="dass-subtitle">
              برخلاف آزمون‌های سنجش اضطراب یا افسردگی، در مقیاس روزنبرگ نمره‌ی <strong>بالاتر</strong> به معنای خودارزشمندی <strong>مطلوب‌تر</strong> است.
            </p>

            <div className="result-grid">
              <div className="result-item">
                <div className="result-scale-label">نمره کل عزت‌نفس (RSES)</div>
                <div className="result-score-text">
                  {totalScore.toLocaleString('fa-IR')} از ۳۰
                </div>
                <div className={`level-badge ${levelInfo.cls}`}>{levelInfo.label}</div>
              </div>
            </div>

            <SmartAnalysisCard testType="ROSENBERG" data={{ score: totalScore, answers }} />

            <QuizResultFooter
              ctaTitle="می‌خواهید روی تصویر از خود و آرام‌سازی منتقد درونی کار کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
