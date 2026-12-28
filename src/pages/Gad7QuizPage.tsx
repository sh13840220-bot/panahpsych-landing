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
  text: string;
}

export const GAD7_QUESTIONS: Question[] = [
  { id: 1, text: 'احساس عصبانیت، اضطراب یا دلشوره می‌کردم.' },
  { id: 2, text: 'نمی‌توانستم جلوی نگرانی‌هایم را بگیرم یا آن‌ها را متوقف کنم.' },
  { id: 3, text: 'درباره‌ی موضوعات مختلف بیش از حد نگران می‌شدم.' },
  { id: 4, text: 'در آرام‌گرفتن مشکل داشتم.' },
  { id: 5, text: 'آن‌قدر بی‌قرار بودم که نشستن آرام برایم سخت بود.' },
  { id: 6, text: 'به‌راحتی عصبی یا زودرنج می‌شدم.' },
  { id: 7, text: 'احساس ترس می‌کردم، انگار ممکن بود اتفاق بدی بیفتد.' },
];

export const GAD7_OPTIONS = [
  { value: 0, label: 'اصلاً' },
  { value: 1, label: 'چند روز' },
  { value: 2, label: 'بیشتر روزها (بیش از نیمی از روزها)' },
  { value: 3, label: 'تقریباً هر روز' },
];

const SEVERITY: Array<[number, number, string, string]> = [
  [0, 4, 'حداقلی / طبیعی', 'level-normal'],
  [5, 9, 'خفیف', 'level-mild'],
  [10, 14, 'متوسط', 'level-moderate'],
  [15, 21, 'شدید', 'level-severe'],
];

function getSeverity(score: number) {
  for (const [min, max, label, cls] of SEVERITY) {
    if (score >= min && score <= max) {
      return { label, cls };
    }
  }
  return { label: '', cls: '' };
}

export function Gad7QuizPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const resultSavedRef = useRef(false);
  const [screen, setScreen] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [consent, setConsent] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(GAD7_QUESTIONS.length).fill(null),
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
    if (currentIndex < GAD7_QUESTIONS.length - 1) {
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
    setAnswers(new Array(GAD7_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz',
    optionCount: GAD7_OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(GAD7_OPTIONS[idx].value),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  const totalScore = answers.reduce<number>((sum, v) => sum + (v ?? 0), 0);
  const severity = getSeverity(totalScore);
  const answeredCount = answers.filter((a) => a !== null).length;

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;
    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'GAD-7',
        result: `${totalScore} - ${severity.label}`,
        details: buildStoredAssessmentDetails('GAD7', { score: totalScore, answers }),
      }),
    );
  }, [screen, totalScore, severity.label, answers]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[780px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero testKey="GAD7" isLoggedIn={Boolean(user)} />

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
              {user ? 'شروع آزمون GAD-7' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="GAD7"
              currentIndex={currentIndex}
              totalQuestions={GAD7_QUESTIONS.length}
              answeredCount={answeredCount}
            />

            <div key={currentIndex} className="pnh-question-fade">
              <p className="text-xs font-semibold text-[var(--pnh-text-muted)] mb-2">
                در طول دو هفته گذشته، هر چند وقت یک‌بار مورد زیر شما را آزار داده است؟
              </p>
              <h2 className="question-text">{GAD7_QUESTIONS[currentIndex].text}</h2>

              <div className="options-group">
                {GAD7_OPTIONS.map((opt, idx) => {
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
                        {GAD7_OPTIONS.map((_, dotIdx) => (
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
                {currentIndex === GAD7_QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'سؤال بعد'}
              </button>
            </div>

            <div className="quiz-keyboard-hint">
              <span>کلیدهای ۱ تا ۴ برای انتخاب سریع گزینه · کلید Enter برای ادامه</span>
            </div>
          </Reveal>
        )}

        {screen === 'result' && (
          <Reveal className="dass-card">
            <QuizPrintHeader testKey="GAD7" />

            <h1 className="dass-title">کارنامه و تحلیل علمی اضطراب فراگیر (GAD-7)</h1>
            <p className="dass-subtitle">
              برآورد شدت نگرانی فراگیر و تنش عصبی بر اساس پاسخ‌های دو هفته اخیر شما.
            </p>

            <div className="result-grid">
              <div className="result-item">
                <div className="result-scale-label">نمره کل GAD-7</div>
                <div className="result-score-text">
                  {totalScore.toLocaleString('fa-IR')} از ۲۱
                </div>
                <div className={`level-badge ${severity.cls}`}>{severity.label}</div>
              </div>
            </div>

            <SmartAnalysisCard testType="GAD7" data={{ score: totalScore, answers }} />

            <QuizResultFooter
              ctaTitle="می‌خواهید ریشه‌های نگرانی را با آرامش در جلسه درمان بررسی کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
