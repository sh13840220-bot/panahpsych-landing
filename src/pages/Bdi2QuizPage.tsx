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

export interface BdiQuestion {
  id: number;
  text: string;
  options: string[];
}

export const BDI2_QUESTIONS: BdiQuestion[] = [
  {
    id: 1,
    text: 'در دو هفته‌ی اخیر، میزان غم و اندوه من چقدر بوده است؟',
    options: [
      'اصلاً غمگین نیستم',
      'گاهی غمگینم',
      'بیشتر اوقات غمگینم',
      'آن‌قدر غمگینم که تحملش برایم بسیار دشوار است',
    ],
  },
  {
    id: 2,
    text: 'در دو هفته‌ی اخیر، چقدر نسبت به آینده احساس ناامیدی داشته‌ام؟',
    options: [
      'نسبت به آینده ناامید نیستم',
      'گاهی نسبت به آینده نگران یا ناامیدم',
      'انتظار ندارم اوضاع بهتر شود',
      'احساس می‌کنم آینده کاملاً ناامیدکننده است',
    ],
  },
  {
    id: 3,
    text: 'در دو هفته‌ی اخیر، چقدر خودم را شکست‌خورده می‌دانسته‌ام؟',
    options: [
      'احساس شکست‌خوردگی ندارم',
      'بیش از گذشته احساس شکست داشته‌ام',
      'وقتی به گذشته نگاه می‌کنم شکست‌های زیادی می‌بینم',
      'احساس می‌کنم در همه چیز شکست خورده‌ام',
    ],
  },
  {
    id: 4,
    text: 'در دو هفته‌ی اخیر، میزان رضایت من از زندگی چقدر تغییر کرده است؟',
    options: [
      'از زندگی به اندازه قبل راضی‌ام',
      'مثل گذشته از چیزها لذت نمی‌برم',
      'تقریباً از هیچ چیز رضایت ندارم',
      'از زندگی کاملاً ناراضی‌ام',
    ],
  },
  {
    id: 5,
    text: 'در دو هفته‌ی اخیر، احساس گناه در من چقدر بوده است؟',
    options: [
      'احساس گناه خاصی ندارم',
      'گاهی احساس گناه می‌کنم',
      'اغلب احساس می‌کنم کارهای گذشته‌ام سزاوار سرزنش‌اند',
      'تقریباً همیشه خودم را مقصر می‌دانم',
    ],
  },
  {
    id: 6,
    text: 'در دو هفته‌ی اخیر، چقدر احساس می‌کردم مجازات می‌شوم یا سزاوار مجازاتم؟',
    options: [
      'احساس نمی‌کنم در حال مجازات شدن باشم',
      'گاهی چنین احساسی دارم',
      'انتظار دارم مجازات شوم',
      'احساس می‌کنم در حال مجازات شدن هستم',
    ],
  },
  {
    id: 7,
    text: 'در دو هفته‌ی اخیر، نگرش من نسبت به خودم چگونه بوده است؟',
    options: [
      'از خودم مثل گذشته راضی‌ام',
      'اعتمادم به خودم کمتر شده است',
      'از خودم ناامیدم',
      'از خودم بیزارم',
    ],
  },
  {
    id: 8,
    text: 'در دو هفته‌ی اخیر، چقدر خودم را سرزنش کرده‌ام؟',
    options: [
      'بیشتر از معمول خودم را سرزنش نمی‌کنم',
      'بیشتر از گذشته از خودم انتقاد می‌کنم',
      'اغلب خودم را به خاطر اشتباه‌هایم سرزنش می‌کنم',
      'برای هر اتفاق بدی خودم را مقصر می‌دانم',
    ],
  },
  {
    id: 9,
    text: 'در دو هفته‌ی اخیر، آیا به آسیب‌زدن به خود یا خودکشی فکر کرده‌ام؟',
    options: [
      'چنین فکری نداشته‌ام',
      'گاهی به این فکرها رسیده‌ام ولی قصد انجامشان را ندارم',
      'اغلب به خودکشی فکر می‌کنم',
      'قصد یا برنامه‌ای برای خودکشی دارم',
    ],
  },
  {
    id: 10,
    text: 'در دو هفته‌ی اخیر، میزان گریه‌کردن من چگونه بوده است؟',
    options: [
      'بیشتر از معمول گریه نمی‌کنم',
      'بیشتر از گذشته گریه می‌کنم',
      'برای کوچک‌ترین چیزها گریه می‌کنم',
      'می‌خواهم گریه کنم اما دیگر نمی‌توانم',
    ],
  },
  {
    id: 11,
    text: 'در دو هفته‌ی اخیر، چقدر تحریک‌پذیر یا بی‌حوصله بوده‌ام؟',
    options: [
      'بیشتر از معمول تحریک‌پذیر نیستم',
      'کمی زودرنج‌تر از گذشته‌ام',
      'بخش زیادی از زمان تحریک‌پذیرم',
      'تقریباً همیشه تحریک‌پذیرم',
    ],
  },
  {
    id: 12,
    text: 'در دو هفته‌ی اخیر، علاقه‌ام به دیگران و فعالیت‌ها چقدر بوده است؟',
    options: [
      'علاقه‌ام مثل گذشته است',
      'کمی کمتر از گذشته علاقه دارم',
      'بیشتر علاقه‌ام را از دست داده‌ام',
      'تقریباً هیچ علاقه‌ای ندارم',
    ],
  },
  {
    id: 13,
    text: 'در دو هفته‌ی اخیر، در تصمیم‌گیری چقدر مشکل داشته‌ام؟',
    options: [
      'مثل گذشته تصمیم می‌گیرم',
      'تصمیم‌گیری را بیشتر به تعویق می‌اندازم',
      'تصمیم‌گیری برایم بسیار دشوار شده است',
      'دیگر تقریباً نمی‌توانم تصمیم بگیرم',
    ],
  },
  {
    id: 14,
    text: 'در دو هفته‌ی اخیر، درباره‌ی ظاهر یا ارزشمندی خودم چه احساسی داشته‌ام؟',
    options: [
      'احساس نمی‌کنم ظاهر یا ارزشمندی‌ام بدتر شده باشد',
      'نگرانم که جذابیت یا ارزشمندی‌ام کمتر شده باشد',
      'احساس می‌کنم تغییر منفی قابل‌توجهی کرده‌ام',
      'مطمئنم زشت یا بی‌ارزش شده‌ام',
    ],
  },
  {
    id: 15,
    text: 'در دو هفته‌ی اخیر، توان و انرژی من چگونه بوده است؟',
    options: [
      'تقریباً به اندازه گذشته انرژی دارم',
      'انرژی‌ام کمتر از گذشته است',
      'برای انجام بسیاری از کارها انرژی کافی ندارم',
      'برای انجام بیشتر کارها انرژی ندارم',
    ],
  },
  {
    id: 16,
    text: 'در دو هفته‌ی اخیر، الگوی خواب من چقدر تغییر کرده است؟',
    options: [
      'خوابم تقریباً مثل گذشته است',
      'کمی بیشتر یا کمتر از گذشته می‌خوابم',
      'تغییر خوابم واضح و آزاردهنده شده است',
      'تقریباً بیشتر/کمتر از معمول می‌خوابم و این تغییر شدید است',
    ],
  },
  {
    id: 17,
    text: 'در دو هفته‌ی اخیر، میزان خستگی من چگونه بوده است؟',
    options: [
      'بیشتر از معمول خسته نیستم',
      'زودتر از گذشته خسته می‌شوم',
      'از انجام بسیاری از کارها خسته می‌شوم',
      'برای انجام بیشتر کارها بیش از حد خسته‌ام',
    ],
  },
  {
    id: 18,
    text: 'در دو هفته‌ی اخیر، اشتهای من چقدر تغییر کرده است؟',
    options: [
      'اشتهایم تقریباً مثل گذشته است',
      'اشتهایم کمی بیشتر یا کمتر شده است',
      'اشتهایم به‌طور محسوسی تغییر کرده است',
      'تقریباً اشتهایم را از دست داده‌ام یا بسیار زیاد شده است',
    ],
  },
  {
    id: 19,
    text: 'در دو هفته‌ی اخیر، تمرکز کردن چقدر برایم دشوار بوده است؟',
    options: [
      'مثل گذشته می‌توانم تمرکز کنم',
      'تمرکز کردن کمی دشوارتر شده است',
      'تمرکز کردن برایم بسیار دشوار است',
      'تقریباً نمی‌توانم روی چیزی تمرکز کنم',
    ],
  },
  {
    id: 20,
    text: 'در دو هفته‌ی اخیر، علاقه یا میل جنسی من چقدر تغییر کرده است؟',
    options: [
      'تغییری نسبت به گذشته احساس نمی‌کنم',
      'کمی کمتر شده است',
      'به‌طور محسوسی کمتر شده است',
      'تقریباً کاملاً از بین رفته است',
    ],
  },
  {
    id: 21,
    text: 'در دو هفته‌ی اخیر، عملکرد و فعالیت روزمره‌ام چقدر تحت تأثیر قرار گرفته است؟',
    options: [
      'فعالیت روزمره‌ام تقریباً مثل گذشته است',
      'کارها را با سختی بیشتری انجام می‌دهم',
      'بسیاری از فعالیت‌ها را به‌سختی انجام می‌دهم',
      'تقریباً نمی‌توانم فعالیت‌های معمولم را انجام دهم',
    ],
  },
];

const SEVERITY: Array<[number, number, string, string]> = [
  [0, 13, 'حداقل / طبیعی', 'level-normal'],
  [14, 19, 'خفیف', 'level-mild'],
  [20, 28, 'متوسط', 'level-moderate'],
  [29, 63, 'شدید', 'level-extreme'],
];

function getSeverity(score: number) {
  for (const [min, max, label, cls] of SEVERITY) {
    if (score >= min && score <= max) {
      return { label, cls };
    }
  }
  return { label: '', cls: '' };
}

export function Bdi2QuizPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const resultSavedRef = useRef(false);

  const [screen, setScreen] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [showBreak, setShowBreak] = useState(false);
  const [consent, setConsent] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(BDI2_QUESTIONS.length).fill(null),
  );

  const { savedDraft, persistDraft, clearDraft } = useQuizDraft<number | null>(
    'BDI2',
    user?.id,
    BDI2_QUESTIONS.length,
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
    if (currentIndex < BDI2_QUESTIONS.length - 1) {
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
    setAnswers(new Array(BDI2_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz' && !showBreak,
    optionCount: 4,
    onSelectIndex: (idx) => handleSelectOption(idx),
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
        testType: 'BDI-II',
        result: `${totalScore} - ${severity.label}`,
        details: buildStoredAssessmentDetails('BDI2', { score: totalScore, answers }),
      }),
    );
  }, [screen, totalScore, severity.label, answers]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[780px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero
              testKey="BDI2"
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
              {user ? 'شروع آزمون افسردگی بک (BDI-II)' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="BDI2"
              currentIndex={currentIndex}
              totalQuestions={BDI2_QUESTIONS.length}
              answeredCount={answeredCount}
              sectionLabel={`بخش ${Math.min(3, Math.floor(currentIndex / 7) + 1).toLocaleString('fa-IR')} از ۳`}
              onOpenBreak={() => setShowBreak(true)}
            />

            {showBreak ? (
              <BreathingBreakCard
                answeredCount={answeredCount}
                totalQuestions={BDI2_QUESTIONS.length}
                onContinue={() => setShowBreak(false)}
              />
            ) : (
              <>
                <div key={currentIndex} className="pnh-question-fade">
                  <h2 className="question-text">{BDI2_QUESTIONS[currentIndex].text}</h2>

                  <div className="options-group">
                    {BDI2_QUESTIONS[currentIndex].options.map((optText, valIndex) => {
                      const isSelected = answers[currentIndex] === valIndex;
                      return (
                        <button
                          key={valIndex}
                          type="button"
                          className={`option-btn ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectOption(valIndex)}
                        >
                          <span className="option-radio">
                            {isSelected ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : null}
                          </span>
                          <span className="option-label">{optText}</span>
                          <span className="option-scale-dots" aria-hidden="true">
                            {[0, 1, 2, 3].map((dotIdx) => (
                              <span
                                key={dotIdx}
                                className={`option-scale-dot ${dotIdx <= valIndex ? 'filled' : ''}`}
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
                    {currentIndex === BDI2_QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'سؤال بعد'}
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
            <QuizPrintHeader testKey="BDI2" />

            <h1 className="dass-title">کارنامه و تحلیل علمی افسردگی بک (BDI-II)</h1>
            <p className="dass-subtitle">
              بررسی تفکیکی نشانه‌های شناختی-عاطفی و جسمانی-زیستی در دو هفته اخیر شما.
            </p>

            <div className="result-grid">
              <div className="result-item">
                <div className="result-scale-label">نمره کل BDI-II</div>
                <div className="result-score-text">
                  {totalScore.toLocaleString('fa-IR')} از ۶۳
                </div>
                <div className={`level-badge ${severity.cls}`}>{severity.label}</div>
              </div>
            </div>

            <SmartAnalysisCard testType="BDI2" data={{ score: totalScore, answers }} />

            <QuizResultFooter
              ctaTitle="می‌خواهید این کارنامه را در فضای امن با درمانگر پناه بررسی کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
