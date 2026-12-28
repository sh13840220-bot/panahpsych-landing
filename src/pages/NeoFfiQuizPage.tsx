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

export interface NeoQuestion {
  id: number;
  factor: 'N' | 'E' | 'O' | 'A' | 'C';
  reverse: boolean;
  text: string;
}

export const NEO_QUESTIONS: NeoQuestion[] = [
  { id: 1, factor: 'N', reverse: false, text: 'در موقعیت‌های پراسترس معمولاً خیلی زود نگران می‌شوم.' },
  { id: 2, factor: 'E', reverse: false, text: 'از بودن در جمع و تعامل با آدم‌های مختلف انرژی می‌گیرم.' },
  { id: 3, factor: 'O', reverse: false, text: 'از تجربه کردن ایده‌ها، سبک‌ها یا دیدگاه‌های تازه لذت می‌برم.' },
  { id: 4, factor: 'A', reverse: false, text: 'معمولاً سعی می‌کنم احساسات و نیازهای دیگران را در نظر بگیرم.' },
  { id: 5, factor: 'C', reverse: false, text: 'برای کارهای مهمم برنامه می‌ریزم و معمولاً طبق برنامه پیش می‌روم.' },
  { id: 6, factor: 'N', reverse: true, text: 'حتی وقتی شرایط سخت می‌شود، معمولاً آرامش خودم را حفظ می‌کنم.' },
  { id: 7, factor: 'E', reverse: true, text: 'اغلب ترجیح می‌دهم در جمع ساکت بمانم و وارد تعامل نشوم.' },
  { id: 8, factor: 'O', reverse: false, text: 'موضوعات پیچیده و فکری می‌توانند برای مدت طولانی ذهنم را درگیر کنند.' },
  { id: 9, factor: 'A', reverse: false, text: 'وقتی با کسی اختلاف دارم، سعی می‌کنم قبل از قضاوت حرفش را بفهمم.' },
  { id: 10, factor: 'C', reverse: false, text: 'اگر کاری را شروع کنم، معمولاً تلاش می‌کنم آن را تا پایان انجام دهم.' },

  { id: 11, factor: 'N', reverse: false, text: 'گاهی بدون دلیل مشخص احساس بی‌قراری یا تنش می‌کنم.' },
  { id: 12, factor: 'E', reverse: false, text: 'شروع کردن گفت‌وگو با افراد جدید معمولاً برایم راحت است.' },
  { id: 13, factor: 'O', reverse: false, text: 'از هنر، موسیقی، ادبیات یا تجربه‌های زیبایی‌شناختی لذت می‌برم.' },
  { id: 14, factor: 'A', reverse: false, text: 'اگر کسی به کمک نیاز داشته باشد، معمولاً سعی می‌کنم تا جایی که بتوانم کمکش کنم.' },
  { id: 15, factor: 'C', reverse: false, text: 'کارهایم را طوری مرتب می‌کنم که بدانم چه چیزی باید اول انجام شود.' },
  { id: 16, factor: 'N', reverse: false, text: 'انتقاد یا شکست می‌تواند مدت زیادی ذهنم را درگیر کند.' },
  { id: 17, factor: 'E', reverse: false, text: 'در محیط‌های پرتحرک و اجتماعی معمولاً احساس راحتی می‌کنم.' },
  { id: 18, factor: 'O', reverse: true, text: 'معمولاً به روش‌های آشنا بیشتر از تجربه‌های تازه اعتماد دارم.' },
  { id: 19, factor: 'A', reverse: true, text: 'وقتی کسی با من مخالفت می‌کند، معمولاً سریع حالت دفاعی می‌گیرم.' },
  { id: 20, factor: 'C', reverse: false, text: 'قبل از تحویل دادن کار، معمولاً آن را دوباره بررسی می‌کنم.' },

  { id: 21, factor: 'N', reverse: false, text: 'گاهی احساس می‌کنم اتفاق بدی قرار است بیفتد، حتی وقتی دلیل مشخصی ندارم.' },
  { id: 22, factor: 'E', reverse: true, text: 'بعد از مدت زیادی معاشرت، معمولاً ترجیح می‌دهم مدتی کاملاً تنها باشم.' },
  { id: 23, factor: 'O', reverse: false, text: 'از یاد گرفتن چیزهایی که خارج از علایق همیشگی من هستند استقبال می‌کنم.' },
  { id: 24, factor: 'A', reverse: false, text: 'برایم مهم است که حتی در اختلاف نظر، با دیگران محترمانه رفتار کنم.' },
  { id: 25, factor: 'C', reverse: false, text: 'معمولاً کارهای ضروری را به آخرین لحظه موکول نمی‌کنم.' },
  { id: 26, factor: 'N', reverse: false, text: 'خلق‌وخویم گاهی خیلی سریع تحت تأثیر اتفاقات روز قرار می‌گیرد.' },
  { id: 27, factor: 'E', reverse: false, text: 'وقتی هیجان‌زده می‌شوم، معمولاً آن را راحت با دیگران نشان می‌دهم.' },
  { id: 28, factor: 'O', reverse: false, text: 'از فکر کردن به اینکه آینده می‌تواند چه شکل‌های متفاوتی داشته باشد لذت می‌برم.' },
  { id: 29, factor: 'A', reverse: true, text: 'گاهی برای رسیدن به خواسته‌ام حاضر می‌شوم احساسات دیگران را نادیده بگیرم.' },
  { id: 30, factor: 'C', reverse: false, text: 'وقتی هدفی تعیین می‌کنم، معمولاً پیگیر می‌مانم تا به آن برسم.' },

  { id: 31, factor: 'N', reverse: true, text: 'در بیشتر روزها از نظر عاطفی احساس ثبات می‌کنم.' },
  { id: 32, factor: 'E', reverse: false, text: 'معمولاً ترجیح می‌دهم به‌جای ماندن در خانه، در فعالیتی بیرون از خانه شرکت کنم.' },
  { id: 33, factor: 'O', reverse: false, text: 'از دیدن یک مسئله از چند زاویه‌ی متفاوت لذت می‌برم.' },
  { id: 34, factor: 'A', reverse: false, text: 'اگر اشتباهی از من سر بزند، معمولاً می‌توانم مسئولیتش را بپذیرم.' },
  { id: 35, factor: 'C', reverse: false, text: 'داشتن محیط مرتب به من کمک می‌کند بهتر کار کنم.' },
  { id: 36, factor: 'N', reverse: false, text: 'گاهی احساسات من آن‌قدر شدید می‌شوند که تمرکز روی کارهای روزمره سخت می‌شود.' },
  { id: 37, factor: 'E', reverse: false, text: 'در گروه‌ها معمولاً راحت نظر خودم را بیان می‌کنم.' },
  { id: 38, factor: 'O', reverse: true, text: 'موضوعات انتزاعی و نظری معمولاً حوصله‌ام را سر می‌برند.' },
  { id: 39, factor: 'A', reverse: false, text: 'معمولاً به دیگران فرصت می‌دهم توضیح خودشان را کامل کنند.' },
  { id: 40, factor: 'C', reverse: true, text: 'گاهی آن‌قدر کارها را عقب می‌اندازم که مجبور می‌شوم با عجله تمامشان کنم.' },

  { id: 41, factor: 'N', reverse: false, text: 'در برابر مشکلات کوچک هم ممکن است بیشتر از حد لازم مضطرب شوم.' },
  { id: 42, factor: 'E', reverse: true, text: 'اغلب ترجیح می‌دهم دیگران شروع‌کننده‌ی تعامل اجتماعی باشند.' },
  { id: 43, factor: 'O', reverse: false, text: 'اگر با فرهنگی متفاوت یا سبک زندگی جدیدی آشنا شوم، دوست دارم درباره‌اش بیشتر بدانم.' },
  { id: 44, factor: 'A', reverse: true, text: 'اگر از کسی ناراحت باشم، ممکن است مدت زیادی رفتارم را نسبت به او سرد کنم.' },
  { id: 45, factor: 'C', reverse: false, text: 'وقتی مسئولیتی قبول می‌کنم، معمولاً می‌توان روی انجام شدنش حساب کرد.' },
  { id: 46, factor: 'N', reverse: true, text: 'حتی در شرایط نامطمئن هم معمولاً می‌توانم نگرانی‌هایم را مدیریت کنم.' },
  { id: 47, factor: 'E', reverse: false, text: 'آشنایی با افراد جدید معمولاً برایم جذاب است.' },
  { id: 48, factor: 'O', reverse: true, text: 'در تصمیم‌گیری، معمولاً چیزهای عملی و آشنا را به ایده‌های تازه ترجیح می‌دهم.' },
  { id: 49, factor: 'A', reverse: false, text: 'اگر بتوانم جلوی یک سوءتفاهم را بگیرم، ترجیح می‌دهم با گفت‌وگو مسئله را حل کنم.' },
  { id: 50, factor: 'C', reverse: false, text: 'حتی وقتی انگیزه ندارم، معمولاً می‌توانم خودم را وادار کنم کار مهمم را انجام دهم.' },

  { id: 51, factor: 'N', reverse: false, text: 'گاهی نگرانی‌هایم بیشتر از چیزی می‌شوند که واقعاً ارزشش را دارند.' },
  { id: 52, factor: 'E', reverse: true, text: 'معمولاً در جمع‌های بزرگ ترجیح می‌دهم بیشتر شنونده باشم.' },
  { id: 53, factor: 'O', reverse: false, text: 'تغییر دیدگاه و یاد گرفتن چیزی که قبلاً نمی‌دانستم برایم لذت‌بخش است.' },
  { id: 54, factor: 'A', reverse: false, text: 'معمولاً تلاش می‌کنم در برخورد با دیگران منصف باشم.' },
  { id: 55, factor: 'C', reverse: false, text: 'برای رسیدن به هدف‌های بلندمدت می‌توانم مدتی منظم و پیوسته تلاش کنم.' },
  { id: 56, factor: 'N', reverse: true, text: 'معمولاً اجازه نمی‌دهم نگرانی‌هایم کنترل رفتار روزمره‌ام را به دست بگیرند.' },
  { id: 57, factor: 'E', reverse: false, text: 'وقتی در یک جمع دوستانه هستم، معمولاً فعالانه در گفت‌وگو شرکت می‌کنم.' },
  { id: 58, factor: 'O', reverse: true, text: 'معمولاً ترجیح می‌دهم همان روش‌های امتحان‌شده را ادامه دهم تا اینکه روش تازه‌ای امتحان کنم.' },
  { id: 59, factor: 'A', reverse: true, text: 'در بحث‌ها گاهی برایم مهم‌تر است که حرف خودم را ثابت کنم تا اینکه به توافق برسیم.' },
  { id: 60, factor: 'C', reverse: true, text: 'اگر کارها فوریت نداشته باشند، ممکن است مرتب انجام دادنشان را عقب بیندازم.' }
];

export const NEO_OPTIONS = [
  { value: 1, label: 'کاملاً مخالفم' },
  { value: 2, label: 'مخالفم' },
  { value: 3, label: 'نه موافقم نه مخالف' },
  { value: 4, label: 'موافقم' },
  { value: 5, label: 'کاملاً موافقم' }
];

export const FACTORS: Record<string, { title: string; short: string; low: string; high: string }> = {
  N: { title: 'روان‌رنجورخویی (Neuroticism)', short: 'N', low: 'ثبات هیجانی بیشتر', high: 'حساسیت هیجانی بیشتر' },
  E: { title: 'برون‌گرایی (Extraversion)', short: 'E', low: 'درون‌گرایی بیشتر', high: 'برون‌گرایی بیشتر' },
  O: { title: 'گشودگی به تجربه (Openness)', short: 'O', low: 'عمل‌گرایی و ترجیح آشنایی', high: 'کنجکاوی و گشودگی بیشتر' },
  A: { title: 'توافق‌پذیری (Agreeableness)', short: 'A', low: 'قاطعیت و رقابت بیشتر', high: 'همکاری و همدلی بیشتر' },
  C: { title: 'وظیفه‌شناسی (Conscientiousness)', short: 'C', low: 'انعطاف و خودجوشی بیشتر', high: 'نظم و هدفمندی بیشتر' }
};

export function NeoFfiQuizPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const resultSavedRef = useRef(false);
  const [screen, setScreen] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [showBreak, setShowBreak] = useState(false);
  const [shownMilestones, setShownMilestones] = useState<number[]>([]);
  const [consent, setConsent] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(NEO_QUESTIONS.length).fill(null),
  );

  const { savedDraft, persistDraft, clearDraft } = useQuizDraft<number | null>(
    'NEOFFI',
    user?.id,
    NEO_QUESTIONS.length,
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
    if (currentIndex < NEO_QUESTIONS.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      persistDraft(answers, nextIdx);
      if (nextIdx > 0 && nextIdx % 20 === 0 && !shownMilestones.includes(nextIdx)) {
        setShownMilestones((prev) => [...prev, nextIdx]);
        setShowBreak(true);
      }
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
    setShownMilestones([]);
    setCurrentIndex(0);
    setAnswers(new Array(NEO_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz' && !showBreak,
    optionCount: NEO_OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(NEO_OPTIONS[idx].value),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  // Compute NEO scores
  const scores: Record<'N' | 'E' | 'O' | 'A' | 'C', number> = { N: 0, E: 0, O: 0, A: 0, C: 0 };
  const counts: Record<'N' | 'E' | 'O' | 'A' | 'C', number> = { N: 0, E: 0, O: 0, A: 0, C: 0 };

  NEO_QUESTIONS.forEach((q, i) => {
    let v = answers[i];
    if (v === null) v = 3;
    if (q.reverse) v = 6 - v;
    scores[q.factor] += v;
    counts[q.factor]++;
  });

  const answeredCount = answers.filter((a) => a !== null).length;

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;
    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'NEO-FFI',
        result: `N: ${scores.N} | E: ${scores.E} | O: ${scores.O} | A: ${scores.A} | C: ${scores.C}`,
        details: buildStoredAssessmentDetails('NEOFFI', { scores }),
      }),
    );
  }, [screen, scores.N, scores.E, scores.O, scores.A, scores.C]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[820px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero
              testKey="NEOFFI"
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
                می‌پذیرم که نتیجه‌ی این آزمون برای خودشناسی است و تشخیص قطعی ویژگی‌های شخصیتی یا اختلال روان‌شناختی محسوب نمی‌شود.
              </span>
            </label>

            <button
              type="button"
              className="btn-primary-pill mt-5 w-full"
              onClick={handleStart}
              disabled={!consent}
            >
              {user ? 'شروع آزمون ۵ عامل بزرگ شخصیت (NEO-FFI)' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="NEOFFI"
              currentIndex={currentIndex}
              totalQuestions={NEO_QUESTIONS.length}
              answeredCount={answeredCount}
              sectionLabel={`بخش ${Math.min(3, Math.floor(currentIndex / 20) + 1).toLocaleString('fa-IR')} از ۳`}
              onOpenBreak={() => setShowBreak(true)}
            />

            {showBreak ? (
              <BreathingBreakCard
                answeredCount={answeredCount}
                totalQuestions={NEO_QUESTIONS.length}
                onContinue={() => setShowBreak(false)}
              />
            ) : (
              <>
                <div key={currentIndex} className="pnh-question-fade">
                  <p className="text-xs font-semibold text-[var(--pnh-text-muted)] mb-2">
                    عبارت زیر تا چه اندازه درباره ویژگی‌های معمول شما صدق می‌کند؟
                  </p>
                  <h2 className="question-text">{NEO_QUESTIONS[currentIndex].text}</h2>

                  <div className="options-group">
                    {NEO_OPTIONS.map((opt, idx) => {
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
                            {NEO_OPTIONS.map((_, dotIdx) => (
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
                    {currentIndex === NEO_QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'سؤال بعد'}
                  </button>
                </div>

                <div className="quiz-keyboard-hint">
                  <span>کلیدهای ۱ تا ۵ برای انتخاب سریع گزینه · کلید Enter برای ادامه</span>
                </div>
              </>
            )}
          </Reveal>
        )}

        {screen === 'result' && (
          <Reveal className="dass-card">
            <QuizPrintHeader testKey="NEOFFI" />

            <h1 className="dass-title">پروفایل پنج‌عاملی شخصیت شما (NEO-FFI)</h1>
            <p className="dass-subtitle">
              نمره هر عامل بر روی طیف ۱۲ تا ۶۰ و در تعامل با چهار عامل دیگر تفسیر می‌شود؛ هیچ عاملی به تنهایی برچسب خوب یا بد ندارد.
            </p>

            <div className="result-grid">
              {(['N', 'E', 'O', 'A', 'C'] as const).map((key) => {
                const maxPossible = counts[key] * 5;
                const pct = Math.round(((scores[key] - 12) / 48) * 100);
                const level = pct < 38 ? 'پایین' : pct <= 62 ? 'متوسط' : 'بالا';
                return (
                  <div key={key} className="result-item">
                    <div className="result-scale-label">{FACTORS[key].title}</div>
                    <div className="result-score-text">
                      {scores[key].toLocaleString('fa-IR')} از {maxPossible.toLocaleString('fa-IR')}
                    </div>
                    <div className="level-badge level-normal">
                      {level} · {pct.toLocaleString('fa-IR')}٪
                    </div>
                  </div>
                );
              })}
            </div>

            <SmartAnalysisCard testType="NEOFFI" data={{ scores }} />

            <QuizResultFooter
              ctaTitle="می‌خواهید تعامل صفات شخصیتی خود را با درمانگر بررسی کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
