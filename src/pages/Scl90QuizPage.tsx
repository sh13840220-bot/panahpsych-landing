import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AlertTriangle, Check } from 'lucide-react';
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
   ۱. بانک جامع ۹۰ گویه آزمون SCL-90-R (درروگوتیس) و تفکیک ابعاد نه‌گانه + تکمیلی
   ========================================================================= */

export type SclDimension =
  | 'SOM'
  | 'OC'
  | 'INT'
  | 'DEP'
  | 'ANX'
  | 'HOS'
  | 'PHOB'
  | 'PAR'
  | 'PSY'
  | 'ADD';

export interface SclQuestion {
  id: number;
  text: string;
  dim: SclDimension;
}

export const SCL_QUESTIONS: SclQuestion[] = [
  { id: 1, text: 'آیا از هفته گذشته تا به امروز سر درد داشته‌اید؟', dim: 'SOM' },
  { id: 2, text: 'آیا از هفته گذشته تا به امروز عصبی بوده‌اید و از داخل بدن احساس لرزش داشته‌اید؟', dim: 'ANX' },
  { id: 3, text: 'آیا از هفته گذشته تا به امروز افکار، عقاید یا کلمات ناخوشایند و نامربوطی مرتباً وارد ذهن شما شده‌اند که رهایتان نکنند؟', dim: 'OC' },
  { id: 4, text: 'آیا از هفته گذشته تا به امروز دچار ضعف، بی‌حالی و یا سرگیجه بوده‌اید؟', dim: 'SOM' },
  { id: 5, text: 'آیا از هفته گذشته تا به امروز نسبت به روابط زناشویی بی‌میل شده‌اید؟', dim: 'DEP' },
  { id: 6, text: 'آیا از هفته گذشته تا به امروز ایرادگیر و بهانه‌جو شده‌اید؟', dim: 'INT' },
  { id: 7, text: 'آیا از هفته گذشته تا به امروز این اعتقاد را داشته‌اید که شخص دیگری می‌تواند افکار شما را از راه دور کنترل کند؟', dim: 'PSY' },
  { id: 8, text: 'آیا از هفته گذشته تا به امروز احساس کرده‌اید که دیگران باعث ناراحتی‌ها و گرفتاری‌های شما هستند؟', dim: 'PAR' },
  { id: 9, text: 'آیا از هفته گذشته تا به امروز فراموشکار شده‌اید؟', dim: 'OC' },
  { id: 10, text: 'آیا از هفته گذشته تا به امروز در کارها بی‌توجه و بی‌دقت شده‌اید؟', dim: 'OC' },
  { id: 11, text: 'آیا از هفته گذشته تا به امروز دلخور و یا عصبانی شده‌اید؟', dim: 'HOS' },
  { id: 12, text: 'آیا از هفته گذشته تا به امروز درد در ناحیه قلب یا سینه داشته‌اید؟', dim: 'SOM' },
  { id: 13, text: 'آیا از هفته گذشته تا به امروز از رفتن به جاهای باز یا خیابان احساس ترس کرده‌اید؟', dim: 'PHOB' },
  { id: 14, text: 'آیا از هفته گذشته تا به امروز احساس کرده‌اید که زور و بنیه سابق را ندارید و زود خسته می‌شوید؟', dim: 'DEP' },
  { id: 15, text: 'آیا از هفته گذشته تا به امروز این فکر به ذهنتان آمده که به زندگی خود خاتمه دهید؟', dim: 'DEP' },
  { id: 16, text: 'آیا از هفته گذشته تا به امروز صداهایی به گوشتان می‌آید که دیگران نمی‌توانستند آن‌ها را بشنوند؟', dim: 'PSY' },
  { id: 17, text: 'آیا از هفته گذشته تا به امروز احساس لرزش در اندام بدن خود داشته‌اید؟', dim: 'ANX' },
  { id: 18, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که به بیشتر مردم نمی‌شود اعتماد کرد؟', dim: 'PAR' },
  { id: 19, text: 'آیا از هفته گذشته تا به امروز زود به گریه افتاده‌اید؟', dim: 'DEP' },
  { id: 20, text: 'آیا از هفته گذشته تا به امروز بی‌اشتها شده‌اید؟', dim: 'ADD' },
  { id: 21, text: 'آیا از هفته گذشته تا به امروز در روابط اجتماعی و یا در رابطه با دیگران احساس خجالت کرده‌اید؟', dim: 'INT' },
  { id: 22, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که در یک بن‌بست گیر کرده‌اید که راه پس و پیش ندارید؟', dim: 'DEP' },
  { id: 23, text: 'آیا از هفته گذشته تا به امروز ناگهان و بدون دلیل دچار ترس شده‌اید؟', dim: 'ANX' },
  { id: 24, text: 'آیا از هفته گذشته تا به امروز طوری عصبانی شده‌اید که نتوانید جلو خودتان را بگیرید (به اصطلاح از کوره در رفته‌اید)؟', dim: 'HOS' },
  { id: 25, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که بترسید تنها از خانه بیرون بروید؟', dim: 'PHOB' },
  { id: 26, text: 'آیا از هفته گذشته تا به امروز برای هر چیز کوچکی خود را سرزنش کرده‌اید؟', dim: 'DEP' },
  { id: 27, text: 'آیا از هفته گذشته تا به امروز کمر درد داشته‌اید؟', dim: 'SOM' },
  { id: 28, text: 'آیا از هفته گذشته تا به امروز احساس کرده‌اید که کارهایتان پیشرفت نمی‌کند؟', dim: 'OC' },
  { id: 29, text: 'آیا از هفته گذشته تا به امروز احساس تنهایی کرده‌اید؟', dim: 'DEP' },
  { id: 30, text: 'آیا از هفته گذشته تا به امروز احساس غمگینی داشته‌اید؟', dim: 'DEP' },
  { id: 31, text: 'آیا از هفته گذشته تا به امروز برای هر چیز به شدت نگران و دلواپس شده‌اید؟', dim: 'DEP' },
  { id: 32, text: 'آیا از هفته گذشته تا به امروز نسبت به همه چیز بی‌علاقه شده‌اید؟', dim: 'DEP' },
  { id: 33, text: 'آیا از هفته گذشته تا به امروز احساس ترس داشته‌اید؟', dim: 'ANX' },
  { id: 34, text: 'آیا از هفته گذشته تا به امروز حساس و زودرنج شده‌اید؟', dim: 'INT' },
  { id: 35, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که سایرین از افکار خصوصی شما که به کسی نگفته‌اید باخبر می‌شوند؟', dim: 'PSY' },
  { id: 36, text: 'آیا از هفته گذشته تا به امروز این اعتقاد را داشته‌اید که دیگران شما را درک نمی‌کنند و یا با شما همدردی نمی‌کنند؟', dim: 'INT' },
  { id: 37, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که مردم نسبت به شما مهربان نیستند یا شما را دوست ندارند؟', dim: 'INT' },
  { id: 38, text: 'آیا از هفته گذشته تا به امروز برای اینکه کارها را درست انجام بدهید مجبور بوده‌اید آهسته کار کنید؟', dim: 'OC' },
  { id: 39, text: 'آیا از هفته گذشته تا به امروز تپش قلب داشته‌اید؟', dim: 'ANX' },
  { id: 40, text: 'آیا از هفته گذشته تا به امروز حالت تهوع یا دل‌به‌هم‌خوردگی داشته‌اید؟', dim: 'SOM' },
  { id: 41, text: 'آیا از هفته گذشته تا به امروز احساس حقارت داشته‌اید یا خود را از دیگران کمتر یا پایین‌تر حس کرده‌اید؟', dim: 'INT' },
  { id: 42, text: 'آیا از هفته گذشته تا به امروز احساس درد و کوفتگی در عضلات بدنتان داشته‌اید؟', dim: 'SOM' },
  { id: 43, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که دیگران شما را زیر نظر دارند یا درباره شما حرف می‌زنند؟', dim: 'PAR' },
  { id: 44, text: 'آیا از هفته گذشته تا به امروز در به خواب رفتن مشکل داشته‌اید؟', dim: 'ADD' },
  { id: 45, text: 'آیا از هفته گذشته تا به امروز وقتی کاری را انجام می‌دادید مجبور بوده‌اید آن را چند بار تکرار کنید تا مطمئن شوید درست انجام داده‌اید؟', dim: 'OC' },
  { id: 46, text: 'آیا از هفته گذشته تا به امروز در تصمیم گرفتن مشکل داشته‌اید؟', dim: 'OC' },
  { id: 47, text: 'آیا از هفته گذشته تا به امروز از مسافرت با اتوبوس یا قطار احساس ترس کرده‌اید؟', dim: 'PHOB' },
  { id: 48, text: 'آیا از هفته گذشته تا به امروز احساس تنگی نفس داشته‌اید؟', dim: 'SOM' },
  { id: 49, text: 'آیا از هفته گذشته تا به امروز دچار حالت گرگرفتگی یا سرما شده‌اید؟', dim: 'SOM' },
  { id: 50, text: 'آیا از هفته گذشته تا به امروز مجبور بوده‌اید بعضی کارها را نکنید یا بعضی جاها نروید؟', dim: 'PHOB' },
  { id: 51, text: 'آیا از هفته گذشته تا به امروز اتفاق افتاده که حس کنید مغزتان کار نمی‌کند؟', dim: 'OC' },
  { id: 52, text: 'آیا از هفته گذشته تا به امروز احساس کرده‌اید بدنتان خواب می‌رود یا گزگز (مورمور) می‌شود؟', dim: 'SOM' },
  { id: 53, text: 'آیا از هفته گذشته تا به امروز در گلویتان احساس گرفتگی کرده‌اید مثل اینکه چیزی در گلویتان گیر کرده باشد؟', dim: 'SOM' },
  { id: 54, text: 'آیا از هفته گذشته تا به امروز احساس کرده‌اید که نسبت به آینده امید خود را از دست داده‌اید؟', dim: 'DEP' },
  { id: 55, text: 'آیا از هفته گذشته تا به امروز تمرکز حواس نداشته‌اید؟ یعنی در جمع کردن حواس خود روی کارها مشکل داشته‌اید؟', dim: 'OC' },
  { id: 56, text: 'آیا از هفته گذشته تا به امروز در بعضی از قسمت‌های بدن خود احساس ضعف و سستی داشته‌اید؟', dim: 'SOM' },
  { id: 57, text: 'آیا از هفته گذشته تا به امروز دچار فشارهای روحی و گرفتگی بوده‌اید؟', dim: 'ANX' },
  { id: 58, text: 'آیا از هفته گذشته تا به امروز در دست‌ها و پاها احساس سنگینی کرده‌اید؟', dim: 'SOM' },
  { id: 59, text: 'آیا از هفته گذشته تا به امروز زیاد به فکر مرگ و مردن بوده‌اید؟', dim: 'ADD' },
  { id: 60, text: 'آیا از هفته گذشته تا به امروز پرخوری داشته‌اید؟', dim: 'ADD' },
  { id: 61, text: 'آیا از هفته گذشته تا به امروز وقتی مردم به شما نگاه می‌کنند یا درباره شما حرف می‌زنند احساس ناراحتی می‌کنید؟', dim: 'INT' },
  { id: 62, text: 'آیا از هفته گذشته تا به امروز افکاری به ذهنتان آمده که حس کنید مال خودتان نیست و دیگران آن‌ها را توی مغز شما گذاشته‌اند؟', dim: 'PSY' },
  { id: 63, text: 'آیا از هفته گذشته تا به امروز در خودتان میل شدیدی به آزار رساندن و زدن دیگران احساس کرده‌اید؟', dim: 'HOS' },
  { id: 64, text: 'آیا از هفته گذشته تا به امروز بعضی صبح‌ها زودتر از حد معمول بیدار شده‌اید؟', dim: 'ADD' },
  { id: 65, text: 'آیا از هفته گذشته تا به امروز مجبور بوده‌اید بعضی کارها همچون شستن، شمردن و دست زدن به اشیاء را تکرار کنید؟', dim: 'OC' },
  { id: 66, text: 'آیا از هفته گذشته تا به امروز دچار بدخوابی بوده‌اید و یا چندین بار در شب از خواب بیدار شده‌اید؟', dim: 'ADD' },
  { id: 67, text: 'آیا از هفته گذشته تا به امروز میل شدیدی به شکستن اشیاء و خرد کردن آن‌ها داشته‌اید؟', dim: 'HOS' },
  { id: 68, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که دارای افکار و عقایدی هستید که مخصوص خودتان است و دیگران آن را ندارند؟', dim: 'PAR' },
  { id: 69, text: 'آیا از هفته گذشته تا به امروز در موقع روبرو شدن با دیگران زیاد از حد به رفتار و حرکات خود توجه داشته‌اید؟', dim: 'INT' },
  { id: 70, text: 'آیا از هفته گذشته تا به امروز وقتی در جمع بوده‌اید و همچنین در بازار و مهمانی‌ها احساس ناراحتی کرده‌اید؟', dim: 'PHOB' },
  { id: 71, text: 'آیا از هفته گذشته تا به امروز حتی کارهای کوچک برایتان سخت و مشکل بوده است؟', dim: 'DEP' },
  { id: 72, text: 'آیا از هفته گذشته تا به امروز دچار هول و وحشت‌زدگی شده‌اید؟', dim: 'ANX' },
  { id: 73, text: 'آیا از هفته گذشته تا به امروز در مقابل دیگران یا جمع از اینکه چیزی بخورید احساس ناراحتی کرده‌اید؟', dim: 'INT' },
  { id: 74, text: 'آیا از هفته گذشته تا به امروز با مردم زیاد جر و بحث و درگیری داشته‌اید؟', dim: 'HOS' },
  { id: 75, text: 'آیا از هفته گذشته تا به امروز از تنها ماندن ترس و واهمه داشته‌اید؟', dim: 'PHOB' },
  { id: 76, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که دیگران ارزشی برای کارهایتان قائل نیستند؟', dim: 'PAR' },
  { id: 77, text: 'آیا از هفته گذشته تا به امروز حتی وقتی با دیگران بوده‌اید احساس تنهایی کرده‌اید؟', dim: 'PSY' },
  { id: 78, text: 'آیا از هفته گذشته تا به امروز گاهی طوری ناراحت و بی‌قرار شده‌اید که نتوانید یک‌جا آرام بگیرید؟', dim: 'ANX' },
  { id: 79, text: 'آیا از هفته گذشته تا به امروز احساس بی‌مصرفی و به درد نخوردن داشته‌اید؟', dim: 'DEP' },
  { id: 80, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که اتفاق بدی برایتان خواهد افتاد؟', dim: 'ANX' },
  { id: 81, text: 'آیا از هفته گذشته تا به امروز داد و فریاد راه انداخته‌اید و یا چیزهایی را پرتاب کرده‌اید؟', dim: 'HOS' },
  { id: 82, text: 'آیا از هفته گذشته تا به امروز ترس از افتادن و از حال رفتن در کوچه و خیابان یا در انظار مردم داشته‌اید؟', dim: 'PHOB' },
  { id: 83, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که اگر به دیگران رو بدهید از شما سوءاستفاده می‌کنند؟', dim: 'PAR' },
  { id: 84, text: 'آیا از هفته گذشته تا به امروز درباره امور جنسی افکاری داشته‌اید که شما را نگران کند؟', dim: 'PSY' },
  { id: 85, text: 'آیا از هفته گذشته تا به امروز این اعتقاد را داشته‌اید که به خاطر گناهانی که مرتکب شده‌اید مستوجب تنبیه و مجازات هستید؟', dim: 'PSY' },
  { id: 86, text: 'آیا از هفته گذشته تا به امروز اعتقاد و تصورات ترس‌آمیز داشته‌اید؟', dim: 'ANX' },
  { id: 87, text: 'آیا از هفته گذشته تا به امروز این احساس را داشته‌اید که عیب و نقص مهمی در بدنتان پیدا شده است؟', dim: 'PSY' },
  { id: 88, text: 'آیا از هفته گذشته تا به امروز احساس کرده‌اید که در این دنیا با کسی صمیمی نیستید؟', dim: 'PSY' },
  { id: 89, text: 'آیا از هفته گذشته تا به امروز احساس گناه و تقصیر داشته‌اید؟', dim: 'ADD' },
  { id: 90, text: 'آیا از هفته گذشته تا به امروز احساس کرده‌اید که دچار بیماری فکری شده‌اید؟', dim: 'PSY' },
];

export const SCL_OPTIONS = [
  { val: 0, label: '۰. هیچ (به هیچ وجه این حالت را نداشته‌ام)' },
  { val: 1, label: '۱. کمی (به مقدار کم اذیت شده‌ام)' },
  { val: 2, label: '۲. تا حدی (به حد متوسط احساس شده است)' },
  { val: 3, label: '۳. زیاد (بسیار آزاردهنده بوده است)' },
  { val: 4, label: '۴. بسیار زیاد (شدیداً بر زندگی‌ام تأثیر گذاشته است)' },
];

export const DIMENSIONS_INFO: Record<
  SclDimension,
  { name: string; full: string; desc: string; count: number; color: string }
> = {
  SOM: {
    name: 'شکایات جسمانی (SOM)',
    full: 'جسمانی‌سازی و ناراحتی‌های بدنی',
    desc: '۱۲ گویه (سردرد، دردهای عضلانی، ناراحتی‌های قلبی-عروقی، گوارشی و تنگی نفس)',
    count: 12,
    color: 'var(--color-primary)',
  },
  OC: {
    name: 'وسواس و اجبار (O-C)',
    full: 'افکار وسواسی و اعمال اجباری',
    desc: '۱۰ گویه (تکرار اعمال، افکار ناخواسته، دشواری در تصمیم‌گیری و فراموشکاری)',
    count: 10,
    color: 'var(--color-accent)',
  },
  INT: {
    name: 'حساسیت بین‌فردی (INT)',
    full: 'حساسیت در روابط متقابل',
    desc: '۹ گویه (احساس حقارت، خودکم‌بینی، خجالت و ناراحتی در تعامل با دیگران)',
    count: 9,
    color: 'var(--color-primary-dark)',
  },
  DEP: {
    name: 'افسردگی (DEP)',
    full: 'نشانگان بالینی افسردگی',
    desc: '۱۳ گویه (خلق پایین، بی‌انگیزگی، احساس تنهایی، درماندگی و افکار خودکشی)',
    count: 13,
    color: 'var(--status-cancelled-text)',
  },
  ANX: {
    name: 'اضطراب (ANX)',
    full: 'نشانگان اضطراب و تشویش',
    desc: '۱۰ گویه (تنش، لرزش، احساس هراس، دلشوره، تپش قلب و بی‌قراری مداوم)',
    count: 10,
    color: 'var(--status-pending-text)',
  },
  HOS: {
    name: 'پرخاشگری و خصومت (HOS)',
    full: 'خصومت و تحریک‌پذیری',
    desc: '۶ گویه (خشم، تمایل به شکستن اشیاء، داد و فریاد و مشاجره با دیگران)',
    count: 6,
    color: 'var(--status-cancelled-text)',
  },
  PHOB: {
    name: 'ترس مرضی / فوبیا (PHOB)',
    full: 'فوبیا و گذارهراسی',
    desc: '۷ گویه (ترس‌های نامعقول و اجتناب از مکان‌های باز، بازار، تنهایی و مسافرت)',
    count: 7,
    color: 'var(--color-accent)',
  },
  PAR: {
    name: 'افکار پارانوئیدی (PAR)',
    full: 'سوءظن و بدبینی',
    desc: '۶ گویه (فرافکنی، احساس تحت‌نظر بودن و عدم اعتماد به دیگران)',
    count: 6,
    color: 'var(--color-primary-dark)',
  },
  PSY: {
    name: 'روان‌پریشی (PSY)',
    full: 'روان‌گسسته‌گرایی و بیگانگی',
    desc: '۱۰ گویه (انزوای شدید، کنترل فکر و احساس گسستگی روانی از جهان)',
    count: 10,
    color: 'var(--status-cancelled-text)',
  },
  ADD: {
    name: 'سؤالات تکمیلی (ADD)',
    full: 'نشانه‌های ویژه بالینی',
    desc: '۷ گویه (خواب، اشتها، افکار مرگ، احساس گناه و پرخوری)',
    count: 7,
    color: 'var(--text-secondary)',
  },
};

export const CRITICAL_ITEMS_MAP = [
  { id: 15, title: 'افکار خاتمه دادن به زندگی', flag: 'گویه ایمنی حیاتی — نیازمند توجه فوری' },
  { id: 20, title: 'بی‌اشتهایی', flag: 'نشانه زیستی افت خلق یا استرس' },
  { id: 44, title: 'مشکل در به خواب رفتن', flag: 'تنش عصبی و اضطراب شبانه' },
  { id: 59, title: 'فکر زیاد به مرگ و مردن', flag: 'افسردگی شدید و نیازمند مراقبت' },
  { id: 60, title: 'پرخوری عصبی', flag: 'تنظیم هیجان و الگوی آتیپیک خلق' },
  { id: 64, title: 'زود بیدار شدن از خواب صبحگاهی', flag: 'الگوی خواب مرتبط با افت خلق' },
  { id: 66, title: 'بدخوابی و بیدار شدن مکرر در شب', flag: 'نشانگان اضطراب یا استرس' },
  { id: 89, title: 'احساس گناه و تقصیر', flag: 'خودسرزنشی و فشار عاطفی' },
];

export function Scl90QuizPage() {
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
    new Array(SCL_QUESTIONS.length).fill(null),
  );

  const { savedDraft, persistDraft, clearDraft } = useQuizDraft<number | null>(
    'SCL90',
    user?.id,
    SCL_QUESTIONS.length,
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

    if (currentIndex < SCL_QUESTIONS.length - 1) {
      const targetNext = currentIndex + 1;
      window.setTimeout(() => {
        advanceTo(targetNext, updated);
      }, 240);
    }
  };

  const handleNext = () => {
    if (answers[currentIndex] === null) {
      setNotice('لطفاً یکی از ۵ گزینه را برای این سؤال انتخاب فرمایید.');
      return;
    }
    setNotice('');
    if (currentIndex < SCL_QUESTIONS.length - 1) {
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
    setAnswers(new Array(SCL_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz' && !showBreak,
    optionCount: SCL_OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(SCL_OPTIONS[idx].val),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  // محاسبات بالینی دروگوتیس
  let totalRaw = 0;
  let pstCount = 0;
  const dimTotals: Record<SclDimension, number> = {
    SOM: 0, OC: 0, INT: 0, DEP: 0, ANX: 0, HOS: 0, PHOB: 0, PAR: 0, PSY: 0, ADD: 0,
  };

  SCL_QUESTIONS.forEach((q, idx) => {
    const val = answers[idx] ?? 0;
    totalRaw += val;
    if (val > 0) pstCount++;
    dimTotals[q.dim] += val;
  });

  const gsi = parseFloat((totalRaw / 90).toFixed(2));
  const pst = pstCount;
  const psdi = pst > 0 ? parseFloat((totalRaw / pst).toFixed(2)) : 0.0;

  const dimMeans = {
    SOM: parseFloat((dimTotals.SOM / DIMENSIONS_INFO.SOM.count).toFixed(2)),
    OC: parseFloat((dimTotals.OC / DIMENSIONS_INFO.OC.count).toFixed(2)),
    INT: parseFloat((dimTotals.INT / DIMENSIONS_INFO.INT.count).toFixed(2)),
    DEP: parseFloat((dimTotals.DEP / DIMENSIONS_INFO.DEP.count).toFixed(2)),
    ANX: parseFloat((dimTotals.ANX / DIMENSIONS_INFO.ANX.count).toFixed(2)),
    HOS: parseFloat((dimTotals.HOS / DIMENSIONS_INFO.HOS.count).toFixed(2)),
    PHOB: parseFloat((dimTotals.PHOB / DIMENSIONS_INFO.PHOB.count).toFixed(2)),
    PAR: parseFloat((dimTotals.PAR / DIMENSIONS_INFO.PAR.count).toFixed(2)),
    PSY: parseFloat((dimTotals.PSY / DIMENSIONS_INFO.PSY.count).toFixed(2)),
  };

  const answeredCount = answers.filter((a) => a !== null).length;
  const currentQ = SCL_QUESTIONS[currentIndex];
  const gsiLabel =
    gsi >= 1.5
      ? 'نشانگان آشفتگی بالینی معنادار'
      : gsi >= 0.7
        ? 'پریشانی خفیف تا متوسط'
        : 'بهنجار و متعادل';

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;
    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'SCL-90-R (نشانه‌های روانی)',
        result: `شاخص کلی GSI: ${gsi} (${gsiLabel}) | تعداد نشانه‌ها PST: ${pst}/۹۰ | شدت PSDI: ${psdi} | نمره کل خام: ${totalRaw}/۳۶۰`,
        details: buildStoredAssessmentDetails('SCL90', {
          gsi,
          pst,
          psdi,
          totalRaw,
          dimMeans,
          answers,
        }),
      }),
    );
  }, [screen, gsi, gsiLabel, pst, psdi, totalRaw, answers]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[860px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero
              testKey="SCL90"
              isLoggedIn={Boolean(user)}
              savedDraftCount={savedDraft?.answers.filter((a) => a !== null).length || 0}
              onResumeDraft={handleResumeDraft}
              onDiscardDraft={clearDraft}
            >
              <div className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-[var(--pnh-text)] m-0">
                  ۹ بُعد بالینی و ۳ شاخص کلان مورد ارزیابی:
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(DIMENSIONS_INFO) as SclDimension[])
                    .filter((k) => k !== 'ADD')
                    .map((k) => (
                      <span
                        key={k}
                        className="px-2.5 py-1 rounded-full bg-[var(--pnh-surface)] border border-[var(--pnh-border)] text-[11.5px] font-semibold text-[var(--pnh-text-muted)]"
                      >
                        {DIMENSIONS_INFO[k].name}
                      </span>
                    ))}
                </div>
              </div>
            </QuizIntroHero>

            <label className="dass-consent-label mt-5">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                توضیحات آزمون را مطالعه کردم و می‌پذیرم که SCL-90-R یک ابزار غربالگری خودگزارشی است، نه تشخیص قطعی.
              </span>
            </label>

            <button
              type="button"
              className="btn-primary-pill mt-5 w-full"
              onClick={handleStart}
              disabled={!consent}
            >
              {user ? 'شروع آزمون جامع ۹۰ سؤالی SCL-90-R' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="SCL90"
              currentIndex={currentIndex}
              totalQuestions={SCL_QUESTIONS.length}
              answeredCount={answeredCount}
              sectionLabel={`بخش ${Math.min(4, Math.floor(currentIndex / 23) + 1).toLocaleString('fa-IR')} از ۴`}
              onOpenBreak={() => setShowBreak(true)}
            />

            {showBreak ? (
              <BreathingBreakCard
                answeredCount={answeredCount}
                totalQuestions={SCL_QUESTIONS.length}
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
                    طی هفته گذشته تا به امروز، این مسئله تا چه اندازه باعث ناراحتی شما شده است؟
                  </p>
                  <h2 className="question-text">{currentQ.text}</h2>

                  <div className="options-group">
                    {SCL_OPTIONS.map((opt, idx) => {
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
                            {SCL_OPTIONS.map((_, dotIdx) => (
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
                    سؤال قبلی
                  </button>
                  <button type="button" className="btn-primary-pill" onClick={handleNext}>
                    {currentIndex === SCL_QUESTIONS.length - 1 ? 'مشاهده کارنامه علمی' : 'سؤال بعدی'}
                  </button>
                </div>

                <div className="quiz-keyboard-hint">
                  <span>کلیدهای ۱ تا ۵ برای انتخاب سریع گزینه · کلیدهای جهت‌دار برای جابه‌جایی</span>
                </div>

                <div className="mt-6 p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
                  <div className="flex justify-between text-xs font-bold text-[var(--pnh-text-muted)] mb-2.5">
                    <span>دسترسی سریع به سؤالات:</span>
                    <span>
                      {answeredCount.toLocaleString('fa-IR')} از ۹۰ پاسخ داده شده
                    </span>
                  </div>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(30px,1fr))] gap-1 max-h-[150px] overflow-y-auto p-1">
                    {SCL_QUESTIONS.map((q, idx) => {
                      const isAnswered = answers[idx] !== null;
                      const isCurrent = idx === currentIndex;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`h-7 rounded-[6px] text-[11px] font-bold cursor-pointer border transition-colors ${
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
          <Reveal className="dass-card space-y-6">
            <QuizPrintHeader testKey="SCL90" />

            <h1 className="dass-title">کارنامه جامع نشانه‌های روانی (SCL-90-R)</h1>
            <p className="dass-subtitle">
              سه شاخص کلان دروگوتیس (GSI, PST, PSDI)، نیمرخ ۹ بُعد بالینی و ارزیابی گویه‌های حساس هفته گذشته شما.
            </p>

            {/* 3 Global Indices */}
            <div className="result-grid">
              <div className="result-item">
                <div className="result-scale-label">شاخص شدت کلی (GSI)</div>
                <div className="result-score-text">{gsi.toFixed(2)} از ۴.۰۰</div>
                <div
                  className={`level-badge ${
                    gsi >= 1.5 ? 'level-extreme' : gsi >= 0.7 ? 'level-moderate' : 'level-normal'
                  }`}
                >
                  {gsiLabel}
                </div>
              </div>
              <div className="result-item">
                <div className="result-scale-label">تعداد نشانه‌های مثبت (PST)</div>
                <div className="result-score-text">
                  {pst.toLocaleString('fa-IR')} از ۹۰
                </div>
                <span className="text-xs text-[var(--pnh-text-muted)]">تنوع و گستردگی علائم</span>
              </div>
              <div className="result-item">
                <div className="result-scale-label">شاخص شدت علائم (PSDI)</div>
                <div className="result-score-text">{psdi.toFixed(2)} از ۴.۰۰</div>
                <span className="text-xs text-[var(--pnh-text-muted)]">میانگین شدت علائم گزارش‌شده</span>
              </div>
            </div>

            {/* Scientific Analysis Card (9-dim profile + GSI/PST/PSDI triangulation + safety alert) */}
            <SmartAnalysisCard
              testType="SCL90"
              data={{
                gsi,
                pst,
                psdi,
                totalRaw,
                dimMeans,
                answers,
              }}
            />

            {/* Critical & Additional Clinical Items */}
            <div className="p-5 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[var(--pnh-text)] flex items-center gap-2 m-0">
                <AlertTriangle className="w-4 h-4 text-[var(--pnh-warning)]" aria-hidden="true" />
                <span>پایش گویه‌های حساس بالینی و تکمیلی (خواب، اشتها، گناه و ایمنی)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CRITICAL_ITEMS_MAP.map((item) => {
                  const val = answers[item.id - 1] ?? 0;
                  const isHigh = item.id === 15 ? val >= 1 : val >= 2;
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-[var(--pnh-radius-sm)] border flex items-center justify-between gap-2 text-xs ${
                        isHigh
                          ? 'bg-[var(--pnh-error-bg)] border-[var(--pnh-error-border)] text-[var(--pnh-error)]'
                          : 'bg-[var(--pnh-surface)] border-[var(--pnh-border)] text-[var(--pnh-text)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <strong className="block">
                          سؤال {item.id.toLocaleString('fa-IR')}: {item.title}
                        </strong>
                        <span className="opacity-80">{item.flag}</span>
                      </div>
                      <span className="font-extrabold shrink-0">
                        {val.toLocaleString('fa-IR')} از ۴
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <QuizResultFooter
              ctaTitle="می‌خواهید این کارنامه ۹ بُعدی را با روان‌شناس بالینی پناه تحلیل کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
