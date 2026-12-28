import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, Layers } from 'lucide-react';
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

/* =========================================================================
   ۱. بانک اطلاعاتی ۹۰ گویه استاندارد پرسشنامه هوش هیجانی بار-آن (Bar-On EQ-i)
   شامل ۱۵ خرده‌مقیاس در ۵ حیطه کلی
   ========================================================================= */
export type BarOnScaleKey =
  | 'ES' | 'AS' | 'SR' | 'SA' | 'IN'
  | 'EM' | 'IR' | 'RE'
  | 'PS' | 'RT' | 'FL'
  | 'ST' | 'IC'
  | 'OP' | 'HA';

export type BarOnCompositeKey = 'intrapersonal' | 'interpersonal' | 'adaptability' | 'stress' | 'generalMood';

export interface BarOnQuestion {
  id: number;
  text: string;
  scale: BarOnScaleKey;
  reverse: boolean;
}

export const BARON_QUESTIONS: BarOnQuestion[] = [
  { id: 1,  text: 'به نظر من برای غلبه بر مشکلات باید گام به گام پیش رفت.', scale: 'PS', reverse: false },
  { id: 2,  text: 'لذت بردن از زندگی برایم مشکل است.', scale: 'HA', reverse: true },
  { id: 3,  text: 'شغلی را ترجیح می‌دهم که حتی‌الامکان، من تصمیم گیرنده باشم.', scale: 'IN', reverse: false },
  { id: 4,  text: 'می‌توانم بدون تنش زاید، با مشکلات مقابله کنم.', scale: 'ST', reverse: false },
  { id: 5,  text: 'می‌توانم برای معنی دادن به زندگی تا حد امکان تلاش کنم.', scale: 'SA', reverse: false },
  { id: 6,  text: 'نسبت به هیجان‌هایم آگاهی دارم.', scale: 'ES', reverse: false },
  { id: 7,  text: 'سعی می‌کنم بدون خیال‌پردازی، واقعیت امور را در نظر بگیرم.', scale: 'RT', reverse: false },
  { id: 8,  text: 'به راحتی با دیگران دوست می‌شوم.', scale: 'IR', reverse: false },
  { id: 9,  text: 'معتقدم توانایی تسلط بر شرایط دشوار را دارم.', scale: 'OP', reverse: false },
  { id: 10, text: 'بیشتر مواقع به خودم اطمینان دارم.', scale: 'SR', reverse: false },
  { id: 11, text: 'کنترل خشم برایم مشکل است.', scale: 'IC', reverse: true },
  { id: 12, text: 'شروع دوباره برایم سخت است.', scale: 'FL', reverse: true },
  { id: 13, text: 'کمک کردن به دیگران را دوست دارم.', scale: 'RE', reverse: false },
  { id: 14, text: 'بخوبی می‌توانم احساسات دیگران را درک کنم.', scale: 'EM', reverse: false },
  { id: 15, text: 'هنگامی که از دیگران خشمگین می‌شوم، نمی‌توانم با آن‌ها در این مورد بحث کنم.', scale: 'AS', reverse: true },
  { id: 16, text: 'هنگام رویارویی با یک موقعیت دشوار، دوست دارم تا حد ممکن در مورد آن اطلاعات جمع‌آوری کنم.', scale: 'PS', reverse: false },
  { id: 17, text: 'خندیدن برایم سخت است.', scale: 'HA', reverse: true },
  { id: 18, text: 'هنگام کار کردن با دیگران، بیشتر پیرو افکار آن‌ها هستم تا خودم.', scale: 'IN', reverse: true },
  { id: 19, text: 'نمی‌توانم بخوبی فشارها را تحمل کنم.', scale: 'ST', reverse: true },
  { id: 20, text: 'در چند سال گذشته کمتر کاری را به نتیجه رسانده‌ام.', scale: 'SA', reverse: true },
  { id: 21, text: 'به سختی می‌توانم احساسات عمیقم را با دیگران در میان بگذارم.', scale: 'ES', reverse: true },
  { id: 22, text: 'دیگران نمی‌فهمند که من چه فکری دارم.', scale: 'RT', reverse: true },
  { id: 23, text: 'به خوبی با دیگران همراهی می‌کنم.', scale: 'IR', reverse: false },
  { id: 24, text: 'به اغلب کارهایی که انجام می‌دهم خوش‌بین هستم.', scale: 'OP', reverse: false },
  { id: 25, text: 'برای خودم احترام قائل هستم.', scale: 'SR', reverse: false },
  { id: 26, text: 'عصبی بودنم مشکل ایجاد می‌کند.', scale: 'IC', reverse: true },
  { id: 27, text: 'به سختی می‌توانم فکرم را در مورد مسائل تغییر دهم.', scale: 'FL', reverse: true },
  { id: 28, text: 'کمک به دیگران مرا کسل نمی‌کند، بخصوص اگر شایستگی آن را داشته باشم.', scale: 'RE', reverse: false },
  { id: 29, text: 'دوستانم می‌توانند مسائل خصوصی خودشان را با من در میان بگذارند.', scale: 'EM', reverse: false },
  { id: 30, text: 'می‌توانم مخالفتم را با دیگران ابراز نمایم.', scale: 'AS', reverse: false },
  { id: 31, text: 'هنگام مواجهه با یک مشکل، اولین کاری که انجام می‌دهم دست نگه داشتن و فکر کردن است.', scale: 'PS', reverse: false },
  { id: 32, text: 'فرد با نشاطی هستم.', scale: 'HA', reverse: false },
  { id: 33, text: 'ترجیح می‌دهم دیگران برایم تصمیم بگیرند.', scale: 'IN', reverse: true },
  { id: 34, text: 'احساس می‌کنم کنترل اضطراب برایم مشکل است.', scale: 'ST', reverse: true },
  { id: 35, text: 'از کارهایی که انجام می‌دهم راضی نیستم.', scale: 'SA', reverse: true },
  { id: 36, text: 'به سختی می‌فهمم چه احساسی دارم.', scale: 'ES', reverse: true },
  { id: 37, text: 'تمایل دارم با آن چه در اطرافم می‌گذرد روبه‌رو نشوم و از برخورد با آن‌ها طفره می‌روم.', scale: 'RT', reverse: true },
  { id: 38, text: 'روابط صمیمی با دوستانم برای هر دو طرفمان اهمیت دارد.', scale: 'IR', reverse: false },
  { id: 39, text: 'حتی در موقعیت‌های دشوار، معمولاً برای ادامه کار انگیزه دارم.', scale: 'OP', reverse: false },
  { id: 40, text: 'نمی‌توانم خودم را این‌طور که هستم بپذیرم.', scale: 'SR', reverse: true },
  { id: 41, text: 'دیگران به من می‌گویند هنگام بحث، آرام‌تر صحبت کنم.', scale: 'IC', reverse: true },
  { id: 42, text: 'به آسانی با شرایط جدید سازگار می‌شوم.', scale: 'FL', reverse: false },
  { id: 43, text: 'به کودک گمشده کمک می‌کنم، حتی اگر همان موقع جای دیگری کار داشته باشم.', scale: 'RE', reverse: false },
  { id: 44, text: 'به اتفاقی که برای دیگران می‌افتد، توجه دارم.', scale: 'EM', reverse: false },
  { id: 45, text: '"نه گفتن" برایم مشکل است.', scale: 'AS', reverse: true },
  { id: 46, text: 'هنگام تلاش برای حل یک مشکل، راه‌حل‌های ممکن را در نظر می‌آورم، سپس بهترین را انتخاب می‌کنم.', scale: 'PS', reverse: false },
  { id: 47, text: 'از زندگی‌ام راضیم.', scale: 'HA', reverse: false },
  { id: 48, text: 'تصمیم‌گیری برایم مشکل است.', scale: 'IN', reverse: true },
  { id: 49, text: 'می‌دانم در شرایط دشوار چگونه آرامشم را حفظ کنم.', scale: 'ST', reverse: false },
  { id: 50, text: 'هیچ چیز در من علاقه ایجاد نمی‌کند.', scale: 'SA', reverse: true },
  { id: 51, text: 'از احساسی که دارم آگاهم.', scale: 'ES', reverse: false },
  { id: 52, text: 'در تصورات و خیال‌پردازی‌هایم غرق می‌شوم.', scale: 'RT', reverse: true },
  { id: 53, text: 'با دیگران رابطه خوبی دارم.', scale: 'IR', reverse: false },
  { id: 54, text: 'معمولاً انتظار دارم مشکلات به خوبی ختم شوند، هر چند گاهی چنین نمی‌شود.', scale: 'OP', reverse: false },
  { id: 55, text: 'از اندام و ظاهر خود راضی هستم.', scale: 'SR', reverse: false },
  { id: 56, text: 'کم‌صبر هستم.', scale: 'IC', reverse: true },
  { id: 57, text: 'می‌توانم عادات قبلی‌ام را تغییر دهم.', scale: 'FL', reverse: false },
  { id: 58, text: 'اگر لازم باشد با زیر پا گذاشتن قانون از موقعیتی فرار کنم، این کار را انجام می‌دهم.', scale: 'RE', reverse: true },
  { id: 59, text: 'نسبت به احساسات دیگران حساس هستم.', scale: 'EM', reverse: false },
  { id: 60, text: 'می‌توانم به راحتی افکارم را به دیگران بگویم.', scale: 'AS', reverse: false },
  { id: 61, text: 'هنگام حل مسائل، به سختی می‌توانم در مورد انتخاب بهترین راه‌حل تصمیم‌گیری کنم.', scale: 'PS', reverse: true },
  { id: 62, text: 'اهل شوخی هستم.', scale: 'HA', reverse: false },
  { id: 63, text: 'در انجام دادن کارها و امور مختلف به دیگران وابسته‌ام.', scale: 'IN', reverse: true },
  { id: 64, text: 'رویارویی با مسائل ناخوشایند برایم مشکل است.', scale: 'ST', reverse: true },
  { id: 65, text: 'حتی‌الامکان کارهایی را به عهده می‌گیرم که برایم لذت‌بخش هستند.', scale: 'SA', reverse: false },
  { id: 66, text: 'حتی هنگام آشفتگی از آنچه در من اتفاق می‌افتد، آگاهم.', scale: 'ES', reverse: false },
  { id: 67, text: 'تمایل به مبالغه‌گویی دارم.', scale: 'RT', reverse: true },
  { id: 68, text: 'به نظر دیگران، من فردی اجتماعی هستم.', scale: 'IR', reverse: false },
  { id: 69, text: 'به توانایی‌ام برای مقابله با دشوارترین مسائل اطمینان دارم.', scale: 'OP', reverse: false },
  { id: 70, text: 'از شیوه نگرش و فکرم راضی هستم.', scale: 'SR', reverse: false },
  { id: 71, text: 'بدجوری خشمگین می‌شوم.', scale: 'IC', reverse: true },
  { id: 72, text: 'معمولاً ایجاد تغییر در زندگی روزانه برایم سخت است.', scale: 'FL', reverse: true },
  { id: 73, text: 'قادر هستم احترام به دیگران را حفظ کنم.', scale: 'RE', reverse: false },
  { id: 74, text: 'دیدن رنج دیگران برایم سخت است.', scale: 'EM', reverse: false },
  { id: 75, text: 'به نظر دیگران، من نمی‌توانم احساسات و افکارم را بروز دهم.', scale: 'AS', reverse: true },
  { id: 76, text: 'هنگام روبه‌رو شدن با شرایط دشوار سعی می‌کنم در مورد راه‌حل‌های ممکن فکر کنم.', scale: 'PS', reverse: false },
  { id: 77, text: 'افسرده هستم.', scale: 'HA', reverse: true },
  { id: 78, text: 'فکر می‌کنم من به دیگران بیشتر احتیاج دارم تا دیگران به من.', scale: 'IN', reverse: true },
  { id: 79, text: 'مضطرب هستم.', scale: 'ST', reverse: true },
  { id: 80, text: 'در مورد آنچه می‌خواهم در زندگی انجام دهم، فکر مشخص و خوبی ندارم.', scale: 'SA', reverse: true },
  { id: 81, text: 'به سختی می‌توانم از امور برداشت صحیحی داشته باشم.', scale: 'RT', reverse: true },
  { id: 82, text: 'به سختی می‌توانم احساساتم را بیان کنم.', scale: 'ES', reverse: true },
  { id: 83, text: 'با دوستانم رابطه صمیمی برقرار می‌کنم.', scale: 'IR', reverse: false },
  { id: 84, text: 'قبل از شروع کارهای جدید معمولاً احساس می‌کنم شکست خواهم خورد.', scale: 'OP', reverse: true },
  { id: 85, text: 'هنگام بررسی نقاط ضعف و قوتم باز هم در مورد خودم احساس خوبی دارم.', scale: 'SR', reverse: false },
  { id: 86, text: 'هنگام عصبانیت زود از کوره در می‌روم.', scale: 'IC', reverse: true },
  { id: 87, text: 'اگر مجبور به ترک وطنم باشم، سازگاری برایم دشوار خواهد بود.', scale: 'FL', reverse: true },
  { id: 88, text: 'به نظر من پایبندی یک شهروند به قانون مهم است.', scale: 'RE', reverse: false },
  { id: 89, text: 'از جریحه‌دار کردن احساسات دیگران خودداری می‌کنم.', scale: 'EM', reverse: false },
  { id: 90, text: 'مشکل می‌توانم از حق خودم دفاع کنم.', scale: 'AS', reverse: true }
];

export const BARON_OPTIONS = [
  { val: 1, label: '۱. کاملاً مخالفم' },
  { val: 2, label: '۲. مخالفم' },
  { val: 3, label: '۳. نظری ندارم' },
  { val: 4, label: '۴. موافقم' },
  { val: 5, label: '۵. کاملاً موافقم' }
];

export const SCALES_INFO: Record<BarOnScaleKey, { name: string; comp: BarOnCompositeKey; desc: string }> = {
  ES: { name: 'خودآگاهی هیجانی', comp: 'intrapersonal', desc: 'شناخت و آگاهی از احساسات و حالات درونی خود' },
  AS: { name: 'جرئت‌ورزی / خودابرازی', comp: 'intrapersonal', desc: 'ابراز احساسات، نظرات و دفاع از حقوق خود' },
  SR: { name: 'عزت‌نفس / احترام به خود', comp: 'intrapersonal', desc: 'پذیرش خود و احساس ارزشمندی درونی' },
  SA: { name: 'خودشکوفایی', comp: 'intrapersonal', desc: 'تلاش برای تحقق حداکثر استعدادها و اهداف فردی' },
  IN: { name: 'استقلال', comp: 'intrapersonal', desc: 'خودمختاری فکری و عدم وابستگی شدید به دیگران' },

  EM: { name: 'همدلی', comp: 'interpersonal', desc: 'درک، حساسیت و اهمیت قائل شدن برای احساسات دیگران' },
  IR: { name: 'روابط بین‌فردی', comp: 'interpersonal', desc: 'توانایی ایجاد و حفظ روابط رضایت‌بخش و صمیمانه' },
  RE: { name: 'مسئولیت‌پذیری اجتماعی', comp: 'interpersonal', desc: 'تعهد به جامعه، احترام به قانون و یاری‌رسانی' },

  PS: { name: 'حل مسئله', comp: 'adaptability', desc: 'برخورد منطقی و گام‌به‌گام با چالش‌های زندگی' },
  RT: { name: 'واقع‌گرایی (آزمون واقعیت)', comp: 'adaptability', desc: 'دیدن امور همان‌گونه که هستند بدون خیال‌پردازی' },
  FL: { name: 'انعطاف‌پذیری', comp: 'adaptability', desc: 'تطبیق آسان افکار و رفتار با تغییر شرایط' },

  ST: { name: 'تحمل فشار روانی', comp: 'stress', desc: 'کنترل اضطراب و حفظ آرامش در موقعیت‌های تنش‌زا' },
  IC: { name: 'کنترل تکانه', comp: 'stress', desc: 'مهار خشم و مقاومت در برابر واکنش‌های ناگهانی' },

  OP: { name: 'خوش‌بینی', comp: 'generalMood', desc: 'نگاه مثبت، امیدوارانه و سازنده به آینده' },
  HA: { name: 'شادکامی', comp: 'generalMood', desc: 'احساس رضایت از زندگی و نشاط درونی' }
};

export const COMPOSITES_INFO: Record<BarOnCompositeKey, { name: string; max: number; desc: string }> = {
  intrapersonal: { name: 'مؤلفه درون‌فردی', max: 150, desc: 'مهارت‌های خودآگاهی، عزت‌نفس و خودمختاری' },
  interpersonal: { name: 'مؤلفه بین‌فردی', max: 90, desc: 'مهارت‌های همدلی، ارتباطات و تعهد اجتماعی' },
  adaptability: { name: 'مؤلفه سازگاری و انطباق', max: 90, desc: 'توانایی واکنش به تغییرات، واقع‌گرایی و حل مسائل' },
  stress: { name: 'مؤلفه مدیریت استرس', max: 60, desc: 'تحمل فشار روانی و کنترل تکانه' },
  generalMood: { name: 'مؤلفه خلق عمومی', max: 60, desc: 'خوش‌بینی، شادابی و رضایت درونی از زندگی' },
};

function getBarOnLevel(score: number) {
  if (score >= 380) return { label: 'بسیار بالا (توانمندی هیجانی-اجتماعی برجسته)', cls: 'level-normal' };
  if (score >= 320) return { label: 'بالا و کارآمد', cls: 'level-normal' };
  if (score >= 250) return { label: 'متوسط / بهنجار', cls: 'level-mild' };
  return { label: 'نیازمند توسعه هدفمند', cls: 'level-moderate' };
}

export function BarOnQuizPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const resultSavedRef = useRef(false);

  const [screen, setScreen] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [showBreak, setShowBreak] = useState(false);
  const [shownMilestones, setShownMilestones] = useState<number[]>([]);
  const [notice, setNotice] = useState('');
  const [consent, setConsent] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(BARON_QUESTIONS.length).fill(null),
  );

  const { savedDraft, persistDraft, clearDraft } = useQuizDraft<number | null>(
    'BARON',
    user?.id,
    BARON_QUESTIONS.length,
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

  const advanceTo = (nextIdx: number, latestAnswers: (number | null)[]) => {
    setCurrentIndex(nextIdx);
    persistDraft(latestAnswers, nextIdx);
    if (nextIdx > 0 && nextIdx % 25 === 0 && !shownMilestones.includes(nextIdx)) {
      setShownMilestones((prev) => [...prev, nextIdx]);
      setShowBreak(true);
    }
  };

  const handleSelectOption = (val: number) => {
    setNotice('');
    const updated = [...answers];
    updated[currentIndex] = val;
    setAnswers(updated);
    persistDraft(updated, currentIndex);

    if (currentIndex < BARON_QUESTIONS.length - 1) {
      const targetNext = currentIndex + 1;
      window.setTimeout(() => {
        advanceTo(targetNext, updated);
      }, 240);
    }
  };

  const handleNext = () => {
    if (answers[currentIndex] === null) {
      setNotice('لطفاً یکی از ۵ گزینه را برای این سؤال انتخاب نمایید.');
      return;
    }
    setNotice('');
    if (currentIndex < BARON_QUESTIONS.length - 1) {
      advanceTo(currentIndex + 1, answers);
    } else {
      const unanswered = answers.findIndex((a) => a === null);
      if (unanswered !== -1) {
        setNotice(`سؤال شماره ${(unanswered + 1).toLocaleString('fa-IR')} هنوز بی‌پاسخ مانده است.`);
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
    setShownMilestones([]);
    setNotice('');
    setCurrentIndex(0);
    setAnswers(new Array(BARON_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz' && !showBreak,
    optionCount: BARON_OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(BARON_OPTIONS[idx].val),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  // Calculations
  let totalScore = 0;
  const subscaleScores: Record<BarOnScaleKey, number> = {
    ES: 0, AS: 0, SR: 0, SA: 0, IN: 0,
    EM: 0, IR: 0, RE: 0,
    PS: 0, RT: 0, FL: 0,
    ST: 0, IC: 0,
    OP: 0, HA: 0,
  };

  const compositeScores: Record<BarOnCompositeKey, number> = {
    intrapersonal: 0,
    interpersonal: 0,
    adaptability: 0,
    stress: 0,
    generalMood: 0,
  };

  BARON_QUESTIONS.forEach((q, idx) => {
    const raw = answers[idx] ?? 3;
    const itemScore = q.reverse ? 6 - raw : raw;
    totalScore += itemScore;
    subscaleScores[q.scale] += itemScore;
    compositeScores[SCALES_INFO[q.scale].comp] += itemScore;
  });

  const levelInfo = getBarOnLevel(totalScore);
  const answeredCount = answers.filter((a) => a !== null).length;
  const currentQ = BARON_QUESTIONS[currentIndex];

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;
    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'هوش هیجانی بار-آن (Bar-On EQ-i)',
        result: `نمره کل ${totalScore} از ۴۵۰ (${levelInfo.label}) | درون‌فردی: ${compositeScores.intrapersonal}/۱۵۰ | بین‌فردی: ${compositeScores.interpersonal}/۹۰ | سازگاری: ${compositeScores.adaptability}/۹۰ | مدیریت استرس: ${compositeScores.stress}/۶۰ | خلق عمومی: ${compositeScores.generalMood}/۶۰`,
        details: buildStoredAssessmentDetails('BARON', {
          score: totalScore,
          composites: compositeScores,
          subscales: subscaleScores,
        }),
      }),
    );
  }, [
    screen,
    totalScore,
    levelInfo.label,
    compositeScores.intrapersonal,
    compositeScores.interpersonal,
    compositeScores.adaptability,
    compositeScores.stress,
    compositeScores.generalMood,
  ]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[880px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero
              testKey="BARON"
              disclaimerText="این آزمون برای خودشناسی، ارزیابی شایستگی‌های هیجانی و توسعه مهارت‌های فردی و ارتباطی طراحی شده است. هیچ پاسخ درست یا غلطی وجود ندارد؛ با صداقت و آرامش پاسخ دهید."
              isLoggedIn={Boolean(user)}
              savedDraftCount={savedDraft?.answers.filter((a) => a !== null).length || 0}
              onResumeDraft={handleResumeDraft}
              onDiscardDraft={clearDraft}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(COMPOSITES_INFO).map(([k, info]) => (
                  <div
                    key={k}
                    className="p-3.5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-1"
                  >
                    <div className="text-xs font-extrabold text-[var(--pnh-text)]">{info.name}</div>
                    <div className="text-[11.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                      {info.desc}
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
                با آگاهی از هدف خودشناسی و ارتقای مهارت‌های هوش هیجانی، آماده پاسخ‌دهی صادقانه به ۹۰ سؤال هستم.
              </span>
            </label>

            <button
              type="button"
              className="btn-primary-pill mt-5 w-full"
              onClick={handleStart}
              disabled={!consent}
            >
              {user ? 'شروع آزمون جامع هوش هیجانی (۹۰ سؤال)' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="BARON"
              currentIndex={currentIndex}
              totalQuestions={BARON_QUESTIONS.length}
              answeredCount={answeredCount}
              sectionLabel={`بخش ${Math.min(4, Math.floor(currentIndex / 23) + 1).toLocaleString('fa-IR')} از ۴`}
              onOpenBreak={() => setShowBreak(true)}
            />

            {showBreak ? (
              <BreathingBreakCard
                answeredCount={answeredCount}
                totalQuestions={BARON_QUESTIONS.length}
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
                    این عبارت تا چه اندازه در مورد رفتار و احساسات معمول شما صادق است؟
                  </p>
                  <h2 className="question-text">{currentQ.text}</h2>

                  <div className="options-group">
                    {BARON_OPTIONS.map((opt, idx) => {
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
                            {BARON_OPTIONS.map((_, dotIdx) => (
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
                    {currentIndex === BARON_QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'سؤال بعد'}
                  </button>
                </div>

                <div className="quiz-keyboard-hint">
                  <span>کلیدهای ۱ تا ۵ برای انتخاب سریع گزینه · کلیدهای جهت‌دار برای جابه‌جایی</span>
                </div>

                <div className="mt-6 p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
                  <div className="flex justify-between text-xs font-bold text-[var(--pnh-text-muted)] mb-2.5">
                    <span>دسترسی سریع به ۹۰ گویه:</span>
                    <span>
                      {answeredCount.toLocaleString('fa-IR')} از ۹۰ پاسخ داده شده
                    </span>
                  </div>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(30px,1fr))] gap-1 max-h-[150px] overflow-y-auto p-1">
                    {BARON_QUESTIONS.map((q, idx) => {
                      const isAns = answers[idx] !== null;
                      const isCurrent = idx === currentIndex;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`h-7 rounded-[6px] text-[11px] font-bold cursor-pointer border transition-colors ${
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
          <Reveal className="dass-card space-y-6">
            <QuizPrintHeader testKey="BARON" />

            <h1 className="dass-title">کارنامه جامع هوش هیجانی بار-آن (EQ-i)</h1>
            <p className="dass-subtitle">
              بررسی نمره کل، ۵ حیطه ترکیبی و تفکیک ۱۵ مهارت هوش هیجانی و اجتماعی شما.
            </p>

            <div className="result-grid">
              <div className="result-item">
                <div className="result-scale-label">نمره کل هوش هیجانی</div>
                <div className="result-score-text">
                  {totalScore.toLocaleString('fa-IR')} از ۴۵۰
                </div>
                <div className={`level-badge ${levelInfo.cls}`}>{levelInfo.label}</div>
              </div>
              {Object.entries(COMPOSITES_INFO).map(([key, info]) => {
                const cKey = key as BarOnCompositeKey;
                const sc = compositeScores[cKey];
                const pct = Math.round((sc / info.max) * 100);
                return (
                  <div key={key} className="result-item">
                    <div className="result-scale-label">{info.name}</div>
                    <div className="result-score-text text-xl">
                      {sc.toLocaleString('fa-IR')} از {info.max.toLocaleString('fa-IR')}
                    </div>
                    <span className="text-xs font-bold text-[var(--pnh-primary-text)]">
                      {pct.toLocaleString('fa-IR')}٪ کارایی
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Scientific Analysis Card (Radar + Top 3 Strengths & Growth Edges + Targeted Strategies) */}
            <SmartAnalysisCard
              testType="BARON"
              data={{
                score: totalScore,
                composites: compositeScores,
                subscales: subscaleScores,
              }}
            />

            {/* Complete 15 Subscales Breakdown */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-extrabold text-[var(--pnh-text)] flex items-center gap-2 m-0">
                <Layers className="w-4 h-4 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                <span>جدول تفکیکی ۱۵ مهارت هوش هیجانی بار-آن (دامنه ۶ تا ۳۰)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(SCALES_INFO).map(([key, info]) => {
                  const sKey = key as BarOnScaleKey;
                  const sc = subscaleScores[sKey];
                  const pct = Math.round((sc / 30) * 100);
                  return (
                    <div
                      key={key}
                      className="p-3.5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-xs sm:text-sm text-[var(--pnh-text)]">
                          {info.name}
                        </strong>
                        <span className="text-xs font-extrabold text-[var(--pnh-primary-text)] shrink-0">
                          {sc.toLocaleString('fa-IR')} / ۳۰
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[var(--pnh-text-muted)] m-0 leading-relaxed">
                        {info.desc}
                      </p>
                      <div className="w-full h-1.5 rounded-full bg-[var(--pnh-surface-muted)] overflow-hidden" dir="ltr">
                        <div
                          className="h-full rounded-full bg-[var(--pnh-primary-strong)]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <QuizResultFooter
              ctaTitle="تمایل دارید روی مهارت‌های کلیدی هوش هیجانی خود با درمانگر کار کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
