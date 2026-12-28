import type {
  PatternInsight,
  RecommendationItem,
  ScientificAnalysisReport,
  ValidityNote,
} from './analysisTypes';
import type { DimensionBarItem } from './AssessmentCharts';
import { NEO_240_FACETS, type NeoDomainCode } from './neo240Scoring';

/* ============================================================================
   Personality & Cognitive/Emotional Skills Interpreters
   6. Rosenberg RSES (Rosenberg, 1965; Positive Self-Worth vs Self-Deprecation)
   7. CFI            (Dennis & Vander Wal, 2010; Alternatives × Control Matrix)
   8. Bar-On EQ-i    (Bar-On, 1997 / Samouei, 2003; 5 Composites + 15 Subscales)
   9. MBTI           (Myers & Briggs, 1962; Preference Clarity + Cognitive Stack)
   10. NEO-FFI (60)  (Costa & McCrae, 1992; Big Five + Circumplex Styles)
   11. NEO-PI-R (240)(Costa & McCrae, 1992; Validity + 5 Domains + 30 Facets)
   ============================================================================ */

/* ----------------------------------------------------------------------------
   6. Rosenberg Self-Esteem Scale (RSES)
   ---------------------------------------------------------------------------- */
export interface RosenbergInput {
  score: number;
  answers?: ReadonlyArray<number | null>;
}

// Positive-worded items (0-indexed: 0, 2, 3, 6, 9) -> max 15
// Negative-worded items (0-indexed: 1, 4, 5, 7, 8, reverse scored 3 - raw) -> max 15
const RSES_POS_IDX = [0, 2, 3, 6, 9];
const RSES_NEG_IDX = [1, 4, 5, 7, 8];

export function analyzeRosenberg(input: RosenbergInput): ScientificAnalysisReport {
  const score = Math.max(0, Math.min(30, Number(input?.score ?? 0)));
  const ans = input?.answers;
  const hasItems = Boolean(ans && ans.length >= 10 && ans.every((v) => v !== null && v !== undefined));

  const posWorth = hasItems
    ? RSES_POS_IDX.reduce((s, idx) => s + (ans![idx] ?? 0), 0)
    : null;
  const criticResilience = hasItems
    ? RSES_NEG_IDX.reduce((s, idx) => s + (3 - (ans![idx] ?? 0)), 0)
    : null;

  const band = score <= 14 ? 'moderate' : score <= 25 ? 'normal' : 'normal';
  const severityLabel =
    score <= 14 ? 'عزت‌نفس پایین (نیازمند تقویت)' : score <= 25 ? 'متعادل و سالم' : 'عزت‌نفس بالا و مستحکم';

  const headline =
    score >= 26
      ? 'خودارزشمندی پایدار و نگرش مثبت و مستحکم به خود'
      : score >= 15
        ? 'عزت‌نفس متعادل و سالم در دامنه هنجار'
        : 'عزت‌نفس پایین و فعال‌بودن صدای منتقد درونی';

  const executiveSummary =
    score >= 26
      ? 'نمره شما در بخش بالایی مقیاس روزنبرگ قرار دارد. این الگو نشان می‌دهد تصویر درونی شما از ارزشمندی و توانمندی شخصی‌تان شفاف، مثبت و در برابر قضاوت‌های بیرونی مقاوم است.'
      : score >= 15
        ? 'نمره شما در محدوده طبیعی و سالم (۱۵ تا ۲۵) قرار دارد. شما در حالت معمول خود را انسان ارزشمندی می‌دانید، هرچند ممکن است در برابر انتقادهای تند یا شکست‌های مهم گاهی دچار تردید موقت شوید.'
        : 'نمره شما کمتر از آستانه ۱۵ است که در پژوهش‌های روزنبرگ نشان‌دهنده آسیب‌پذیری عزت‌نفس و غلبه خودانتقادی است. این وضعیت معمولاً ریشه در استانداردهای سخت‌گیرانه، مقایسه مستمر یا تجربه‌های ارتباطی گذشته دارد و در فضای درمان به‌خوبی قابل ترمیم است.';

  const patternInsights: PatternInsight[] = [];

  if (posWorth !== null && criticResilience !== null) {
    const gap = posWorth - criticResilience;
    if (gap >= 3) {
      patternInsights.push({
        title: 'الگوی دوگانه: باور به توانمندی کنار منتقد درونی سخت‌گیر',
        badge: `ارزشمندی مثبت ${posWorth}/۱۵ · تاب‌آوری نقد ${criticResilience}/۱۵`,
        tone: 'warning',
        body: 'تحلیل دوعاملی روزنبرگ نشان می‌دهد شما در گویه‌های مثبت توانایی‌های خود را می‌پذیرید، اما در گویه‌های منفی (احساس بی‌ارزشی یا شکست) صدای منتقد درونی‌تان فعال می‌شود. این الگو اغلب در افراد کمال‌گرا یا دارای «عزت‌نفس مشروط به عملکرد» دیده می‌شود.',
      });
    } else if (gap <= -3) {
      patternInsights.push({
        title: 'الگوی فروتنی محتاطانه: دوری از خودتخریبی همراه با کم‌گویی درباره نقاط قوت',
        badge: `ارزشمندی مثبت ${posWorth}/۱۵ · تاب‌آوری نقد ${criticResilience}/۱۵`,
        tone: 'info',
        body: 'شما خودتان را به شدت سرزنش نمی‌کنید، اما در پذیرش و به رسمیت شناختن دستاوردها و ویژگی‌های مثبت‌تان نیز محتاط هستید. تمرین دیده‌شدن نقاط قوت واقعی می‌تواند این تعادل را غنی‌تر کند.',
      });
    } else {
      patternInsights.push({
        title: 'هم‌سویی میان نگرش مثبت به خود و آرامش منتقد درونی',
        badge: `ارزشمندی مثبت ${posWorth}/۱۵ · تاب‌آوری نقد ${criticResilience}/۱۵`,
        tone: score >= 15 ? 'success' : 'warning',
        body:
          score >= 15
            ? 'میزان پذیرش ویژگی‌های مثبت و میزان مقاومت شما در برابر افکار خودتحقیرگرانه با یکدیگر هم‌راستا و متعادل هستند.'
            : 'هم در پذیرش توانمندی‌های خود و هم در مواجهه با خودانتقادی درونی فشار وجود دارد؛ کار هم‌زمان بر شفقت به خود و ثبت شواهد توانمندی نقطه‌ای بسیار مؤثر خواهد بود.',
      });
    }
  } else {
    patternInsights.push({
      title: 'تفکیک عزت‌نفس پایدار از عزت‌نفس مشروط',
      badge: 'مبنای علمی روزنبرگ',
      tone: 'info',
      body: 'در روان‌شناسی معاصر، عزت‌نفس سالم به معنای بی‌نقص بودن نیست؛ بلکه به معنای حفظ کرامت انسانی حتی در روزهایی است که اشتباه می‌کنیم یا عملکرد دلخواه نداریم.',
    });
  }

  const recommendations: RecommendationItem[] = [
    ...(score <= 14
      ? [
          {
            title: 'بازسازی تصویر از خود در جلسات درمان شناختی یا شفقت‌محور (CFT)',
            category: 'نیاز به مراجعه به متخصص' as const,
            modality: 'درمان متمرکز بر شفقت (CFT)',
            iconKey: 'stethoscope' as const,
            description:
              'عزت‌نفس پایین مزمن اغلب با طرحواره‌های ناکامی یا نقص پیوند دارد. کار با درمانگر کمک می‌کند ریشه این باورها را بدون قضاوت شناسایی و بازنویسی کنید.',
            isHighPriority: true,
          },
        ]
      : []),
    {
      title: 'جداسازی «ارزش انسانی» از «نتیجه عملکرد لحظه‌ای»',
      category: 'اصلاح شناختی',
      modality: 'رویکرد CBT و ACT',
      iconKey: 'lightbulb',
      description:
        'جمله «من شکست خوردم» را به «در این آزمون یا پروژه به نتیجه دلخواه نرسیدم و می‌توانم روشم را اصلاح کنم» تبدیل کنید تا خطای رفتاری به هویت شما گره نخورد.',
    },
    {
      title: 'تمرین مرزبندی محترمانه و بیان نیاز بدون احساس گناه',
      category: 'ارتباطات و مرزبندی',
      modality: 'مهارت‌های جرئت‌ورزی',
      iconKey: 'shield',
      description:
        'عزت‌نفس در عمل و از طریق احترام به مرزهای خود ساخته می‌شود. هفته‌ای یک‌بار در یک موقعیت کوچک، نه گفتن محترمانه و کوتاه بدون توجیه افراطی را تمرین کنید.',
    },
    {
      title: 'کاهش مقایسه‌های فرساینده و تقویت شفقت به خود',
      category: 'خودمراقبتی',
      modality: 'روان‌شناسی شفقت به خود (نِف)',
      iconKey: 'heart',
      description:
        'مقایسه پشت‌صحنه زندگی خود با ویترین دیگران در شبکه‌های اجتماعی، عزت‌نفس را فرسوده می‌کند. معیار سنجش را بر رشد تدریجی خود نسبت به شش ماه گذشته بگذارید.',
    },
  ];

  const dimensionBars: DimensionBarItem[] | undefined =
    posWorth !== null && criticResilience !== null
      ? [
          {
            label: 'خودارزشمندی و کفایت مثبت (گویه‌های ۱، ۳، ۴، ۷، ۱۰)',
            value: posWorth,
            max: 15,
            displayValue: `${posWorth} از ۱۵`,
            levelLabel: posWorth >= 11 ? 'قوی' : posWorth >= 7 ? 'متوسط' : 'نیازمند تقویت',
            tone: posWorth >= 11 ? 'success' : posWorth >= 7 ? 'info' : 'warning',
          },
          {
            label: 'تاب‌آوری در برابر خودانتقادی و منتقد درونی (گویه‌های معکوس ۲، ۵، ۶، ۸، ۹)',
            value: criticResilience,
            max: 15,
            displayValue: `${criticResilience} از ۱۵`,
            levelLabel: criticResilience >= 11 ? 'قوی' : criticResilience >= 7 ? 'متوسط' : 'منتقد فعال',
            tone: criticResilience >= 11 ? 'success' : criticResilience >= 7 ? 'info' : 'warning',
          },
        ]
      : undefined;

  return {
    testId: 'ROSENBERG',
    testTitleFa: 'مقیاس عزت‌نفس روزنبرگ (RSES)',
    instrumentCitation: 'Rosenberg (1965) — تحلیل دوعاملی تفرودی و سوان',
    timeframeNote: 'بازه سنجش: نگرش کلی و پایدار به خود',
    scopeKind: 'cognitive_emotional_skill',
    headline,
    severityTone: band,
    severityLabel,
    executiveSummary,
    patternTitle: 'تحلیل لایه‌های عزت‌نفس (کفایت مثبت در برابر منتقد درونی)',
    patternInsights,
    spectrum: {
      label: 'موقعیت نمره شما در مقیاس عزت‌نفس روزنبرگ (نمره بالاتر = عزت‌نفس مطلوب‌تر)',
      value: score,
      min: 0,
      max: 30,
      bands: [
        { from: 0, to: 14, label: 'پایین', tone: 'warning' },
        { from: 15, to: 25, label: 'متعادل / سالم', tone: 'info' },
        { from: 26, to: 30, label: 'بالا و مستحکم', tone: 'success' },
      ],
    },
    dimensionBarsTitle: dimensionBars ? 'تفکیک دو زیرسازه عزت‌نفس' : undefined,
    dimensionBars,
    strengths: [
      score >= 15
        ? 'پایه سالمی از احترام به خود و پذیرش ارزشمندی انسانی'
        : 'آگاهی صادقانه از شدت خودانتقادی درونی به‌عنوان نقطه شروع ترمیم',
      ...(posWorth !== null && posWorth >= 10 ? ['باور واقعی به توانمندی و شایستگی انجام کارها'] : []),
    ],
    attentionAreas:
      score <= 14
        ? ['تضعیف صدای منتقد درونی و باورهای خودسرزنش‌گر', 'تمرین پذیرش نامشروط خود در کنار تلاش برای رشد']
        : criticResilience !== null && criticResilience <= 8
          ? ['کاهش حساسیت به خودانتقادی پس از خطا یا قضاوت دیگران']
          : ['حفظ تعادل میان اعتمادبه‌نفس سالم و گشودگی به بازخورد سازنده'],
    recommendations,
    exercise: {
      title: 'نامه شفقت به خود و بازنویسی گفت‌وگوی درونی',
      modality: 'درمان متمرکز بر شفقت (CFT)',
      duration: '۱۰ دقیقه',
      rationale:
        'پژوهش‌های کریستین نِف نشان می‌دهد جایگزین کردن خودسرزنشی با شفقت، هم اضطراب شکست را کم می‌کند و هم انگیزه رشد واقعی را بالا می‌برد.',
      steps: [
        'موقعیتی اخیر که در آن خودتان را سرزنش کرده‌اید روی کاغذ بنویسید.',
        'جمله دقیق منتقد درونی خود را در یک خط ثبت کنید.',
        'اکنون همان موقعیت را از نگاه یک دوست دانا و مهربان در سه جمله پاسخ دهید: رنج را به رسمیت بشناسید، انسانی بودن خطا را یادآوری کنید و یک قدم سازنده پیشنهاد دهید.',
      ],
    },
    therapistBrief: {
      readinessLevel: score <= 14 ? 'recommended_consultation' : 'routine_self_knowledge',
      readinessLabel: score <= 14 ? 'مناسب برای کار متمرکز با درمانگر' : 'داده پایه مفید برای شناخت تصویر از خود',
      whatThisTellsTherapist:
        'نتیجه روزنبرگ (و به‌ویژه شکاف احتمالی میان کفایت مثبت و خودانتقادی درونی) به درمانگر کمک می‌کند متوجه شود چالش اصلی شما در باور به توانمندی است یا در سخت‌گیری و شرم درونی.',
      suggestedSessionQuestions: [
        'صدای منتقد درونی من بیشتر شبیه لحن چه تجربه یا رابطه‌ای در گذشته‌ام است؟',
        'در چه موقعیت‌هایی احساس ارزشمندی من به‌سرعت افت می‌کند؟',
        'چطور می‌توانم میان مسئولیت‌پذیری سالم و خودسرزنشی مخرب مرز بگذارم؟',
      ],
      clinicalSummaryLine: `RSES | Score=${score}/30 (${severityLabel})${posWorth !== null && criticResilience !== null ? ` · Pos=${posWorth}/15 · AntiCritic=${criticResilience}/15` : ''}`,
    },
    scientificLimits:
      'مقیاس روزنبرگ عزت‌نفس آشکار و خودگزارشی را می‌سنجد و ممکن است تحت تأثیر خلق لحظه‌ای یا رویدادهای اخیر نوسان داشته باشد؛ این مقیاس ابزار تشخیص بالینی اختلال شخصیت یا افسردگی نیست.',
  };
}

/* ----------------------------------------------------------------------------
   7. Cognitive Flexibility Inventory (CFI)
   ---------------------------------------------------------------------------- */
export interface CfiInput {
  score: number;
  alternatives: number;
  control: number;
  justification: number;
}

export function analyzeCfi(input: CfiInput): ScientificAnalysisReport {
  const score = Math.max(20, Math.min(140, Number(input?.score ?? 70)));
  const alternatives = Math.max(10, Math.min(70, Number(input?.alternatives ?? 35)));
  const control = Math.max(8, Math.min(56, Number(input?.control ?? 28)));
  const justification = Math.max(2, Math.min(14, Number(input?.justification ?? 7)));

  const altPct = Math.round(((alternatives - 10) / 60) * 100);
  const ctrlPct = Math.round(((control - 8) / 48) * 100);
  const justPct = Math.round(((justification - 2) / 12) * 100);

  const highAlt = altPct >= 60;
  const highCtrl = ctrlPct >= 60;

  const band = score >= 105 ? 'normal' : score >= 70 ? 'mild' : 'moderate';
  const severityLabel =
    score >= 105
      ? 'انعطاف‌پذیری شناختی بالا'
      : score >= 70
        ? 'انعطاف‌پذیری شناختی متوسط'
        : 'سرسختی شناختی (نیازمند تقویت)';

  // 2x2 Dennis & Vander Wal Matrix
  let matrixTitle = '';
  let matrixBody = '';
  if (highAlt && highCtrl) {
    matrixTitle = 'الگوی انعطاف‌پذیر و کارآمد (ایده‌پرداز + کنترل‌محور)';
    matrixBody =
      'شما هم در تولید راه‌حل‌های متعدد توانمند هستید و هم در لحظات بحران باور دارید که می‌توانید شرایط را مدیریت کنید. این ترکیب یکی از قوی‌ترین عوامل محافظ در برابر نشخوار فکری و افسردگی است.';
  } else if (highAlt && !highCtrl) {
    matrixTitle = 'الگوی «آگاه به راه‌حل‌ها اما تحت فشار در بحران»';
    matrixBody =
      'نکته بسیار مهم در پروفایل شما این است که ذهن‌تان به‌خوبی گزینه‌ها و زوایای مختلف را می‌بیند، اما در لحظه استرس حاد احساس کنترل‌پذیری‌تان افت می‌کند. بنابراین تمرکز اصلی برای شما نه آموزش ایده‌پردازی، بلکه تمرین آرام‌سازی هیجانی در لحظه بحران است تا بتوانید از همین هوش شناختی‌تان استفاده کنید.';
  } else if (!highAlt && highCtrl) {
    matrixTitle = 'الگوی «کنترل‌محور اما تک‌مسیره»';
    matrixBody =
      'شما احساس تسلط و اعتماد خوبی برای عبور از مشکلات دارید، اما گرایش دارید بیشتر به همان روش‌های آشنا و امتحان‌شده تکیه کنید. تمرین بارش فکری چندگزینه‌ای و دیدن مسئله از زاویه دیگران، دامنه موفقیت شما را در موقعیت‌های پیچیده بسیار گسترده‌تر می‌کند.';
  } else {
    matrixTitle = 'الگوی آسیب‌پذیر در برابر بن‌بست فکری و نشخوار';
    matrixBody =
      'هم در خلق گزینه‌های جایگزین و هم در احساس کنترل بر شرایط دشوار، در حال حاضر فشار دیده می‌شود. در چنین حالتی ذهن هنگام استرس سریعاً به نتیجه «هیچ راهی وجود ندارد» می‌رسد. تمرین ساختارمند بازسازی شناختی (CBT) و حل مسئله گام‌به‌گام تغییر ملموسی ایجاد خواهد کرد.';
  }

  const lowestFactor =
    ctrlPct <= altPct && ctrlPct <= justPct
      ? 'control'
      : altPct <= justPct
        ? 'alternatives'
        : 'justification';

  const recommendations: RecommendationItem[] = [];
  if (lowestFactor === 'control' || ctrlPct < 55) {
    recommendations.push({
      title: 'تفکیک دایره کنترل از دایره دغدغه در شرایط بحرانی',
      category: 'تنظیم هیجان',
      modality: 'CBT و حل مسئله ساختارمند',
      iconKey: 'shield',
      description:
        'در لحظه فشار، یک دایره بکشید: عوامل خارج از کنترل را بیرون و کوچک‌ترین اقدام قابل کنترل همین امروز را داخل دایره بنویسید تا احساس عاملیت به مغز برگردد.',
      isHighPriority: ctrlPct < 45,
    });
  }
  if (lowestFactor === 'alternatives' || altPct < 55) {
    recommendations.push({
      title: 'قانون «حداقل سه فرضیه و سه راه‌حل» پیش از نتیجه‌گیری',
      category: 'اصلاح شناختی',
      modality: 'بازسازی شناختی (CBT)',
      iconKey: 'lightbulb',
      description:
        'هرگاه ذهن شما به یک تفسیر مطلق رسید، خود را ملزم کنید دو تفسیر واقع‌بینانه دیگر و سه گزینه عملی متفاوت (حتی ایده‌های غیرمتعارف) یادداشت کنید.',
      isHighPriority: altPct < 45,
    });
  }
  recommendations.push(
    {
      title: 'تمرین دیدگاه‌گیری چندجانبه در سوءتفاهم‌های ارتباطی',
      category: 'ارتباطات و مرزبندی',
      modality: 'ذهن‌خوانی‌زدایی و همدلی شناختی',
      iconKey: 'compass',
      description:
        'پیش از قطعی دانستن نیت دیگران، بپرسید: «چه عوامل خستگی، فشار یا پیش‌فرض دیگری ممکن است باعث این رفتار شده باشد؟»',
    },
    {
      title: 'ایجاد وقفه آگاهانه بین محرک استرس‌زا و واکنش',
      category: 'رشد فردی',
      modality: 'رویکرد پذیرش و تعهد (ACT)',
      iconKey: 'wind',
      description:
        'مکث کوتاه ۶۰ ثانیه‌ای پیش از تصمیم‌گیری در شرایط تنش، دسترسی قشر پیش‌پیشانی مغز به تفکر منعطف را دوباره فعال می‌کند.',
    },
  );

  return {
    testId: 'CFI',
    testTitleFa: 'پرسشنامه انعطاف‌پذیری شناختی (CFI)',
    instrumentCitation: 'Dennis & Vander Wal (2010) — هنجاریابی سه‌عاملی ایران (شارع و همکاران)',
    timeframeNote: 'بازه سنجش: سبک شناختی معمول در مواجهه با چالش‌ها',
    scopeKind: 'cognitive_emotional_skill',
    headline:
      score >= 105
        ? 'انعطاف‌پذیری شناختی بالا و توانمندی مطلوب در بازسازی فکری'
        : score >= 70
          ? 'انعطاف‌پذیری شناختی متعادل با فرصت رشد هدفمند'
          : 'نیاز به تقویت انعطاف‌پذیری شناختی و شکستن الگوهای تک‌بعدی',
    severityTone: band,
    severityLabel,
    executiveSummary:
      score >= 105
        ? 'نتیجه شما بیانگر توانمندی بالا در نگریستن به مسائل از زوایای متعدد و حفظ حس کنترل در شرایط دشوار است؛ مهارتی که زیربنای تاب‌آوری روانی محسوب می‌شود.'
        : score >= 70
          ? 'در شرایط معمول توان سازگاری خوبی دارید، اما تحلیل تفکیکی سه عامل نشان می‌دهد که در کدام نقطه (احساس کنترل، خلق گزینه‌ها یا دیدگاه‌گیری) تحت فشار ممکن است ذهن‌تان محدودتر عمل کند.'
          : 'پاسخ‌های شما حاکی از دشواری در خروج از چارچوب‌های فکری ثابت هنگام استرس است. خبر خوب این است که انعطاف‌پذیری شناختی یک ویژگی ثابت نیست، بلکه یک مهارت کاملاً آموزش‌پذیر در روان‌درمانی است.',
    patternTitle: 'تحلیل ماتریس تعامل «خلق گزینه‌ها × ادراک کنترل‌پذیری»',
    patternInsights: [
      {
        title: matrixTitle,
        badge: `گزینه‌ها ${altPct}٪ · کنترل ${ctrlPct}٪`,
        tone: highAlt && highCtrl ? 'success' : !highAlt && !highCtrl ? 'warning' : 'info',
        body: matrixBody,
      },
      {
        title: `بُعد دیدگاه‌گیری و توجیه رفتار: ${justification} از ۱۴`,
        badge: justPct >= 65 ? 'همدلی شناختی قوی' : justPct >= 40 ? 'متعادل' : 'نیازمند تمرین',
        tone: justPct >= 65 ? 'success' : 'info',
        body:
          justPct >= 65
            ? 'توانایی شما در قرار دادن خود به جای دیگران و درک چرایی رفتارها نقطه قوت مهمی در کاهش تعارض‌های بین‌فردی است.'
            : 'تمرین پرسشگری کنجکاوانه درباره زاویه‌دید طرف مقابل می‌تواند در روابط صمیمی و کاری انعطاف شما را افزایش دهد.',
      },
    ],
    spectrum: {
      label: 'موقعیت نمره کل انعطاف‌پذیری شناختی (CFI)',
      value: score,
      min: 20,
      max: 140,
      bands: [
        { from: 20, to: 69, label: 'پایین', tone: 'warning' },
        { from: 70, to: 104, label: 'متوسط', tone: 'info' },
        { from: 105, to: 140, label: 'بالا و تاب‌آور', tone: 'success' },
      ],
    },
    radarTitle: 'توازن سه‌عاملی انعطاف‌پذیری شناختی',
    radarAxes: [
      { label: 'خلق گزینه‌ها', shortLabel: 'گزینه‌ها', value: alternatives, max: 70 },
      { label: 'ادراک کنترل', shortLabel: 'کنترل‌پذیری', value: control, max: 56 },
      { label: 'دیدگاه‌گیری', shortLabel: 'توجیه رفتار', value: justification, max: 14 },
    ],
    strengths: [
      ...(highAlt ? ['توانمندی بالا در خلق گزینه‌ها و دیدن مسائل از زوایای چندگانه'] : []),
      ...(highCtrl ? ['احساس عاملیت و تسلط مناسب هنگام مواجهه با چالش‌ها'] : []),
      ...(justPct >= 65 ? ['ظرفیت بالای درک دیدگاه و انگیزه‌های دیگران'] : []),
      'آگاهی از الگوی تفکر خود به‌عنوان پیش‌نیاز رشد شناختی',
    ],
    attentionAreas: [
      ...(!highCtrl ? ['تقویت حس کنترل و آرام‌سازی تصمیم‌گیری در شرایط استرس حاد'] : []),
      ...(!highAlt ? ['گسترش دامنه راه‌حل‌های جایگزین پیش از قضاوت یا اقدام'] : []),
      ...(justPct < 50 ? ['تقویت دیدگاه‌گیری همدلانه در تعارض‌های بین‌فردی'] : []),
      ...(highAlt && highCtrl && justPct >= 50 ? ['به‌کارگیری این مهارت در تصمیم‌های پیچیده بلندمدت'] : []),
    ],
    recommendations,
    exercise: {
      title: 'جدول سه‌ستونه زاویه‌دید جایگزین (CBT)',
      modality: 'بازسازی شناختی',
      duration: '۸ دقیقه هنگام بروز چالش',
      rationale:
        'نوشتن عینی شواهد و گزینه‌ها ذهن را از تونل دید بسته خارج کرده و مدارهای حل مسئله را فعال می‌سازد.',
      steps: [
        'رویداد دشوار را در یک خط توصیف عینی (بدون برچسب و قضاوت) بنویسید.',
        'در ستون اول، اولین فکر خودکار خود را ثبت کنید.',
        'در ستون دوم، ۲ تفسیر واقع‌بینانه دیگر که یک ناظر بی‌طرف می‌تواند داشته باشد بنویسید.',
        'در ستون سوم، ۳ اقدام ممکن (از کوچک‌ترین تا جسورانه‌ترین) فهرست کنید و ساده‌ترین را برای اجرا انتخاب نمایید.',
      ],
    },
    therapistBrief: {
      readinessLevel: score < 70 ? 'recommended_consultation' : 'routine_self_knowledge',
      readinessLabel: score < 70 ? 'مناسب برای تقویت مهارت‌های CBT با درمانگر' : 'نقطه قوت شناختی قابل اتکا در درمان',
      whatThisTellsTherapist:
        'نمرات CFI به درمانگر نشان می‌دهد میزان آمادگی شما برای تکنیک‌های بازسازی شناختی چقدر است و آیا مانع اصلی در لحظه بحران، کمبود راهکار (Alternatives) است یا افت احساس کنترل و غلبه اضطراب (Control).',
      suggestedSessionQuestions: [
        'در چه نوع موقعیت‌هایی ذهن من سریع‌تر به سمت تفکر «همه یا هیچ» می‌رود؟',
        'وقتی راه‌حل‌ها را می‌دانم اما احساس ناتوانی می‌کنم، چه عاملی مانع اقدام می‌شود؟',
        'چطور می‌توانم از نقاط قوت شناختی‌ام برای مدیریت استرس‌های فعلی استفاده کنم؟',
      ],
      clinicalSummaryLine: `CFI | Total=${score}/140 · Alt=${alternatives}/70 · Ctrl=${control}/56 · Just=${justification}/14`,
    },
    scientificLimits:
      'پرسشنامه CFI سبک ادراک‌شده انعطاف‌پذیری شناختی را در خودگزارشی می‌سنجد و یک ابزار تشخیصی بالینی نیست؛ عملکرد واقعی در شرایط خستگی یا بحران حاد می‌تواند متفاوت از حالت آرامش باشد.',
  };
}

/* ----------------------------------------------------------------------------
   8. Bar-On EQ-i (90-item Iranian Standardized Form)
   ---------------------------------------------------------------------------- */
export type BarOnScaleId =
  | 'ES' | 'AS' | 'SR' | 'SA' | 'IN'
  | 'EM' | 'IR' | 'RE'
  | 'PS' | 'RT' | 'FL'
  | 'ST' | 'IC'
  | 'OP' | 'HA';

export type BarOnCompositeId =
  | 'intrapersonal'
  | 'interpersonal'
  | 'adaptability'
  | 'stress'
  | 'generalMood';

export interface BarOnInput {
  score: number;
  composites?: Partial<Record<BarOnCompositeId, number>>;
  subscales?: Partial<Record<BarOnScaleId, number>>;
}

const BARON_SUBSCALE_LIBRARY: Record<
  BarOnScaleId,
  {
    name: string;
    comp: BarOnCompositeId;
    category: RecommendationItem['category'];
    modality: string;
    iconKey: RecommendationItem['iconKey'];
    growthTitle: string;
    growthTip: string;
  }
> = {
  ES: {
    name: 'خودآگاهی هیجانی',
    comp: 'intrapersonal',
    category: 'تنظیم هیجان',
    modality: 'نام‌گذاری هیجان (Affect Labeling)',
    iconKey: 'waves',
    growthTitle: 'تمرین نام‌گذاری دقیق احساسات و علائم بدنی',
    growthTip: 'روزی دو بار به جای برچسب کلی «حالم بد است»، نام دقیق هیجان (ناامیدی، حسادت، خستگی، اضطراب) و محل آن در بدن را ثبت کنید.',
  },
  AS: {
    name: 'جرئت‌ورزی و خودابرازی',
    comp: 'intrapersonal',
    category: 'ارتباطات و مرزبندی',
    modality: 'مهارت DEAR MAN در DBT',
    iconKey: 'shield',
    growthTitle: 'تقویت بیان محترمانه نیازها و مرزها',
    growthTip: 'از الگوی «وقتی X رخ می‌دهد، من احساس Y دارم و ترجیح می‌دهم Z انجام شود» برای بیان خواسته‌ها بدون پرخاشگری یا انفعال استفاده کنید.',
  },
  SR: {
    name: 'احترام به خود (عزت‌نفس)',
    comp: 'intrapersonal',
    category: 'خودمراقبتی',
    modality: 'درمان متمرکز بر شفقت (CFT)',
    iconKey: 'heart',
    growthTitle: 'پذیرش متعادل نقاط قوت و ضعف بدون خودتخریبی',
    growthTip: 'انتقاد درونی را با ارزیابی واقع‌بینانه جایگزین کنید و دستاوردهای کوچک روزانه را به‌طور مکتوب به رسمیت بشناسید.',
  },
  SA: {
    name: 'خودشکوفایی',
    comp: 'intrapersonal',
    category: 'رشد فردی',
    modality: 'ارزش‌محوری (ACT)',
    iconKey: 'compass',
    growthTitle: 'هم‌راستا کردن زمان هفتگی با ارزش‌ها و علایق معنادار',
    growthTip: 'حداقل ۲ ساعت در هفته را به فعالیتی اختصاص دهید که صرفاً به دلیل معنا، یادگیری یا شکوفایی استعداد شخصی شما ارزشمند است.',
  },
  IN: {
    name: 'استقلال فکری و تصمیم‌گیری',
    comp: 'intrapersonal',
    category: 'رشد فردی',
    modality: 'تقویت عاملیت فردی',
    iconKey: 'lightbulb',
    growthTitle: 'تمرین تصمیم‌گیری مستقل در انتخاب‌های روزمره',
    growthTip: 'پیش از مشورت گرفتن با دیگران، ابتدا نظر، معیارها و ترجیح شخصی خود را روی کاغذ بنویسید تا صدای درونی‌تان تقویت شود.',
  },
  EM: {
    name: 'همدلی',
    comp: 'interpersonal',
    category: 'ارتباطات و مرزبندی',
    modality: 'گوش‌سپاری بازتابی',
    iconKey: 'heart',
    growthTitle: 'تقویت همدلی فعال پیش از ارائه راه‌حل',
    growthTip: 'در گفت‌وگوهای مهم، پیش از نصیحت یا قضاوت، احساس طرف مقابل را با زبان خودتان بازتاب دهید («به نظر می‌رسد این موضوع خیلی برایت فرساینده بوده»).',
  },
  IR: {
    name: 'روابط بین‌فردی',
    comp: 'interpersonal',
    category: 'ارتباطات و مرزبندی',
    modality: 'روان‌شناسی بین‌فردی (IPT)',
    iconKey: 'sparkles',
    growthTitle: 'سرمایه‌گذاری آگاهانه روی روابط امن و متقابل',
    growthTip: 'برای یک یا دو رابطه ارزشمند خود زمان باکیفیت و مستمر بگذارید و قدردانی و صمیمیت را به‌صورت کلامی ابراز کنید.',
  },
  RE: {
    name: 'مسئولیت‌پذیری اجتماعی',
    comp: 'interpersonal',
    category: 'سبک زندگی',
    modality: 'مشارکت جامعه‌محور',
    iconKey: 'compass',
    growthTitle: 'تقویت حس پیوند و اثرگذاری مثبت جمعی',
    growthTip: 'مشارکت داوطلبانه در یک فعالیت گروهی یا کمک هدفمند به دیگران هم حس تعلق و هم رضایت درونی را تقویت می‌کند.',
  },
  PS: {
    name: 'حل مسئله',
    comp: 'adaptability',
    category: 'اصلاح شناختی',
    modality: 'درمان حل مسئله (PST)',
    iconKey: 'lightbulb',
    growthTitle: 'حل مسئله گام‌به‌گام به‌جای اجتناب یا شتاب‌زدگی',
    growthTip: 'مسئله را دقیق تعریف کنید، ۳ راهکار بنویسید، مزایا و معایب هرکدام را بسنجید و یک گام آزمایشی کوچک انتخاب کنید.',
  },
  RT: {
    name: 'آزمون واقعیت (واقع‌گرایی)',
    comp: 'adaptability',
    category: 'اصلاح شناختی',
    modality: 'شواهدسنجی شناختی (CBT)',
    iconKey: 'lightbulb',
    growthTitle: 'تفکیک داده‌های عینی از برداشت‌ها و خیال‌پردازی‌ها',
    growthTip: 'در موقعیت‌های مبهم بپرسید: «دوربین فیلم‌برداری دقیقاً چه چیزی را ضبط کرده و کدام بخش صرفاً حدس یا ترس من است؟»',
  },
  FL: {
    name: 'انعطاف‌پذیری',
    comp: 'adaptability',
    category: 'رشد فردی',
    modality: 'انعطاف روان‌شناختی (ACT)',
    iconKey: 'compass',
    growthTitle: 'تمرین سازگاری تدریجی با تغییر برنامه‌ها و عادت‌ها',
    growthTip: 'هنگام تغییر ناگهانی برنامه، به‌جای مقاومت فرساینده بپرسید: «در شرایط جدید، بهترین استفاده ممکن از این موقعیت چیست؟»',
  },
  ST: {
    name: 'تحمل فشار روانی',
    comp: 'stress',
    category: 'تنظیم هیجان',
    modality: 'مدیریت استرس و تنظیم بدنی',
    iconKey: 'wind',
    growthTitle: 'ساخت ابزارک آرام‌سازی برای موقعیت‌های پرفشار',
    growthTip: 'ترکیب بازدم طولانی، تقسیم فشار به بازه‌های ۲۵ دقیقه‌ای و استراحت کوتاه میان کارها آستانه تحمل فشار شما را بالا می‌برد.',
  },
  IC: {
    name: 'کنترل تکانه و مدیریت خشم',
    comp: 'stress',
    category: 'تنظیم هیجان',
    modality: 'مهارت STOP و موج‌سواری بر تکانه (DBT)',
    iconKey: 'shield',
    growthTitle: 'ایجاد وقفه طلایی پیش از واکنش هیجانی تند',
    growthTip: 'در لحظه خشم از قانون توقف ۱۰ ثانیه‌ای یا به تعویق انداختن پاسخ پیامکی به ۲۰ دقیقه بعد استفاده کنید تا موج اولیه آدرنالین فروکش کند.',
  },
  OP: {
    name: 'خوش‌بینی واقع‌بینانه',
    comp: 'generalMood',
    category: 'اصلاح شناختی',
    modality: 'روان‌شناسی مثبت‌نگر علمی (سلیگمن)',
    iconKey: 'sparkles',
    growthTitle: 'اصلاح سبک اسناد بدبینانه در برابر شکست‌ها',
    growthTip: 'شکست‌ها را موقتی و محدود به همان موقعیت ببینید (نه همیشگی و همه‌جانبه) و روی بخش قابل تغییر آینده تمرکز کنید.',
  },
  HA: {
    name: 'شادکامی و رضایت از زندگی',
    comp: 'generalMood',
    category: 'خودمراقبتی',
    modality: 'لذت‌بری آگاهانه (Savoring)',
    iconKey: 'heart',
    growthTitle: 'بازگرداندن لحظات کوچک نشاط و رضایت در برنامه هفته',
    growthTip: 'روزانه دست‌کم ۱۵ دقیقه فعالیت صرفاً لذت‌بخش بدون کارکرد سودمحور (موسیقی، طبیعت، گفت‌وگوی صمیمی) در تقویم خود ثبت کنید.',
  },
};

export function analyzeBarOn(input: BarOnInput): ScientificAnalysisReport {
  const score = Math.max(90, Math.min(450, Number(input?.score ?? 270)));
  const comp = input?.composites || {};
  const subs = input?.subscales || {};

  const band = score >= 320 ? 'normal' : score >= 250 ? 'mild' : 'moderate';
  const severityLabel =
    score >= 380
      ? 'بسیار بالا و متمایز'
      : score >= 320
        ? 'بالا و کارآمد'
        : score >= 250
          ? 'متوسط / بهنجار'
          : 'نیازمند توسعه هدفمند';

  const rankedSubs = (Object.keys(BARON_SUBSCALE_LIBRARY) as BarOnScaleId[])
    .filter((k) => typeof subs[k] === 'number')
    .map((k) => ({ key: k, score: Number(subs[k]), meta: BARON_SUBSCALE_LIBRARY[k] }))
    .sort((a, b) => b.score - a.score);

  const topStrengths = rankedSubs.slice(0, 3);
  const growthEdges = [...rankedSubs].reverse().slice(0, 3);

  const compEntries: Array<{ key: BarOnCompositeId; label: string; short: string; value: number; max: number }> = [
    { key: 'intrapersonal', label: 'درون‌فردی', short: 'درون‌فردی', value: Number(comp.intrapersonal ?? 0), max: 150 },
    { key: 'interpersonal', label: 'بین‌فردی', short: 'بین‌فردی', value: Number(comp.interpersonal ?? 0), max: 90 },
    { key: 'adaptability', label: 'سازگاری', short: 'سازگاری', value: Number(comp.adaptability ?? 0), max: 90 },
    { key: 'stress', label: 'مدیریت استرس', short: 'مدیریت استرس', value: Number(comp.stress ?? 0), max: 60 },
    { key: 'generalMood', label: 'خلق عمومی', short: 'خلق عمومی', value: Number(comp.generalMood ?? 0), max: 60 },
  ];

  const hasComposites = compEntries.some((c) => c.value > 0);
  const sortedComps = [...compEntries].sort((a, b) => b.value / b.max - a.value / a.max);

  const patternInsights: PatternInsight[] = [];
  if (topStrengths.length > 0 && growthEdges.length > 0) {
    patternInsights.push({
      title: `سه نقطه قوت برجسته هوش هیجانی شما: ${topStrengths.map((s) => s.meta.name).join('، ')}`,
      badge: 'سرمایه‌های عاطفی',
      tone: 'success',
      body: `بالاترین نمرات شما در بین ۱۵ مهارت بار-آن مربوط به ${topStrengths.map((s) => `«${s.meta.name}» (${s.score}/۳۰)`).join('، ')} است. این مهارت‌ها تکیه‌گاه‌های طبیعی شما در روابط و عبور از چالش‌ها هستند.`,
    });
    patternInsights.push({
      title: `سه محور اولویت‌دار برای رشد: ${growthEdges.map((s) => s.meta.name).join('، ')}`,
      badge: 'فرصت‌های ارتقا',
      tone: growthEdges[0].score <= 15 ? 'warning' : 'info',
      body: `پایین‌ترین نمرات نسبی شما در ${growthEdges.map((s) => `«${s.meta.name}» (${s.score}/۳۰)`).join('، ')} ثبت شده است. برخلاف هوش شناختی، مهارت‌های هوش هیجانی در بزرگسالی به‌شدت تمرین‌پذیر و قابل ارتقا هستند.`,
    });
  }

  if (hasComposites) {
    const bestComp = sortedComps[0];
    const weakestComp = sortedComps[sortedComps.length - 1];
    patternInsights.push({
      title: `توازن پنج حیطه: پیشتازی «${bestComp.label}» و نیاز به تقویت «${weakestComp.label}»`,
      badge: `${Math.round((bestComp.value / bestComp.max) * 100)}٪ در برابر ${Math.round((weakestComp.value / weakestComp.max) * 100)}٪`,
      tone: 'info',
      body: `قوی‌ترین حیطه ترکیبی شما «${bestComp.label}» و حیطه‌ای که بیشترین بازدهی را از تمرین هدفمند خواهد داشت «${weakestComp.label}» است.`,
    });
  }

  const recommendations: RecommendationItem[] =
    growthEdges.length > 0
      ? growthEdges.map((edge, idx) => ({
          title: `${edge.meta.growthTitle} (${edge.meta.name})`,
          category: edge.meta.category,
          modality: edge.meta.modality,
          iconKey: edge.meta.iconKey,
          description: edge.meta.growthTip,
          isHighPriority: idx === 0 && edge.score <= 15,
        }))
      : [
          {
            title: 'تقویت خودآگاهی هیجانی و نام‌گذاری احساسات',
            category: 'تنظیم هیجان',
            modality: 'Affect Labeling',
            iconKey: 'waves',
            description: BARON_SUBSCALE_LIBRARY.ES.growthTip,
          },
          {
            title: 'تمرین جرئت‌ورزی و مرزبندی شفاف',
            category: 'ارتباطات و مرزبندی',
            modality: 'مهارت DEAR MAN',
            iconKey: 'shield',
            description: BARON_SUBSCALE_LIBRARY.AS.growthTip,
          },
          {
            title: 'ارتقای تحمل فشار و کنترل تکانه',
            category: 'تنظیم هیجان',
            modality: 'مهارت STOP (DBT)',
            iconKey: 'wind',
            description: BARON_SUBSCALE_LIBRARY.IC.growthTip,
          },
        ];

  if (score < 250) {
    recommendations.unshift({
      title: 'برنامه توسعه مهارت‌های تنظیم هیجان با همراهی درمانگر',
      category: 'نیاز به مراجعه به متخصص',
      modality: 'رویکرد DBT و مهارت‌های زندگی',
      iconKey: 'stethoscope',
      description:
        'تمرین ساختارمند مهارت‌های تنظیم هیجان، تحمل پریشانی و ارتباط مؤثر در جلسات مشاوره می‌تواند تغییرات چشمگیری در کیفیت روابط و آرامش روزانه ایجاد کند.',
      isHighPriority: true,
    });
  }

  const primaryGrowth = growthEdges[0]?.meta;

  return {
    testId: 'BARON',
    testTitleFa: 'پرسشنامه هوش هیجانی بار-آن (Bar-On EQ-i)',
    instrumentCitation: 'Bar-On (1997) — فرم ۹۰ سؤالی هنجاریابی‌شده ایران (سموعی، ۱۳۸۲)',
    timeframeNote: 'بازه سنجش: شایستگی‌های عاطفی و اجتماعی پایدار',
    scopeKind: 'cognitive_emotional_skill',
    headline: `هوش هیجانی در سطح ${severityLabel}${topStrengths[0] ? ` — نقطه قوت شاخص: ${topStrengths[0].meta.name}` : ''}`,
    severityTone: band,
    severityLabel,
    executiveSummary:
      score >= 320
        ? 'نتیجه جامع ۹۰ سؤالی شما نشان‌دهنده سرمایه عاطفی-اجتماعی قوی و مهارت مناسب در هدایت احساسات و روابط است. تمرکز بر ۳ محور رشد تفکیک‌شده زیر به شما کمک می‌کند تعادل این نیمرخ را به سطح بالاتری برسانید.'
        : score >= 250
          ? 'هوش هیجانی شما در محدوده متعادل جامعه قرار دارد؛ اما بررسی ۱۵ خرده‌مقیاس نشان می‌دهد کدام مهارت‌ها تکیه‌گاه شما هستند و کدام مهارت‌ها در موقعیت‌های پرفشار نیاز به تمرین دقیق‌تری دارند.'
          : 'نتایج شما نشان می‌دهد در مدیریت برخی هیجانات، بیان مرزها یا سازگاری با فشار چالش‌های ملموسی تجربه می‌کنید. هوش هیجانی برخلاف صفات ثابت، کاملاً قابل آموزش است و با تمرین هدفمند روی ۳ محور زیر پیشرفت محسوسی خواهید دید.',
    patternTitle: 'تحلیل اختصاصی ۱۵ خرده‌مقیاس و ۵ حیطه بار-آن',
    patternInsights,
    spectrum: {
      label: 'موقعیت نمره کل هوش هیجانی (EQ-i)',
      value: score,
      min: 90,
      max: 450,
      bands: [
        { from: 90, to: 249, label: 'نیازمند توسعه', tone: 'warning' },
        { from: 250, to: 319, label: 'متوسط', tone: 'info' },
        { from: 320, to: 379, label: 'بالا و کارآمد', tone: 'success' },
        { from: 380, to: 450, label: 'بسیار بالا', tone: 'success' },
      ],
    },
    radarTitle: hasComposites ? 'نمودار پنج حیطه ترکیبی هوش هیجانی' : undefined,
    radarAxes: hasComposites
      ? compEntries.map((c) => ({ label: c.label, shortLabel: c.short, value: c.value, max: c.max }))
      : undefined,
    strengths:
      topStrengths.length > 0
        ? topStrengths.map((s) => `${s.meta.name} (${s.score} از ۳۰)`)
        : ['آمادگی برای شناخت دقیق نقاط قوت و توسعه مهارت‌های هیجانی'],
    attentionAreas:
      growthEdges.length > 0
        ? growthEdges.map((s) => `${s.meta.name} (${s.score} از ۳۰)`)
        : ['تقویت هم‌زمان خودآگاهی هیجانی و مدیریت فشار روانی'],
    recommendations,
    exercise: {
      title: primaryGrowth
        ? `تمرین هفتگی اختصاصی برای تقویت «${primaryGrowth.name}»`
        : 'نقشه تحلیل موقعیت هیجانی (STAR-E)',
      modality: primaryGrowth?.modality || 'تنظیم هیجان و خودآگاهی',
      duration: '۱۰ دقیقه، ۳ بار در هفته',
      rationale:
        'تمرکز هم‌زمان روی یک مهارت کلیدی (به‌جای تلاش پراکنده برای تغییر همه چیز) نرخ تثبیت عادت‌های جدید عاطفی را به حداکثر می‌رساند.',
      steps: [
        'یک موقعیت واقعی در هفته که مهارت هدف در آن به چالش کشیده شد را انتخاب کنید.',
        'هیجان غالب بدن و ذهن خود را در آن لحظه با یک کلمه دقیق نام‌گذاری کنید.',
        primaryGrowth
          ? primaryGrowth.growthTip
          : 'پیش از واکنش ۵ ثانیه مکث کنید و یک پاسخ سازنده و محترمانه جایگزین نمایید.',
        'در پایان هفته اثر این تغییر کوچک بر کیفیت رابطه یا آرامش درونی خود را مرور کنید.',
      ],
    },
    therapistBrief: {
      readinessLevel: score < 250 ? 'recommended_consultation' : 'routine_self_knowledge',
      readinessLabel: score < 250 ? 'مناسب برای برنامه مهارت‌آموزی با درمانگر' : 'نقشه دقیق توانمندی‌ها برای جلسه مشاوره',
      whatThisTellsTherapist:
        'پروفایل ۱۵ مقیاسی بار-آن نقشه بسیار روشنی از سبک تنظیم هیجان، مرزبندی و روابط شما به درمانگر می‌دهد و مشخص می‌کند کدام مهارت‌ها را می‌توان به‌عنوان اهرم حمایتی در درمان به کار گرفت.',
      suggestedSessionQuestions: [
        ...(growthEdges[0]
          ? [`چالش من در مهارت «${growthEdges[0].meta.name}» در روابط یا محیط کار چگونه خود را نشان می‌دهد؟`]
          : []),
        'چطور می‌توانم از نقاط قوت هیجانی‌ام برای جبران بخش‌های آسیب‌پذیرتر کمک بگیرم؟',
        'چه تمرین‌های عملی متناسب با زندگی روزمره‌ام برای ارتقای این دو مهارت پیشنهاد می‌کنید؟',
      ],
      clinicalSummaryLine: `Bar-On EQ-i | Total=${score}/450 (${severityLabel})${topStrengths[0] && growthEdges[0] ? ` · Top=${topStrengths[0].key}(${topStrengths[0].score}) · Low=${growthEdges[0].key}(${growthEdges[0].score})` : ''}`,
    },
    scientificLimits:
      'آزمون بار-آن خودارزیابی شما از شایستگی‌های هیجانی-اجتماعی را می‌سنجد و ابزار تشخیصی بالینی نیست؛ تفسیر آن در کنار بازخورد واقعی روابط و گفت‌وگو با روان‌شناس دقیق‌تر خواهد بود.',
  };
}

/* ----------------------------------------------------------------------------
   9. MBTI (Myers-Briggs Type Indicator — Form M 87 items)
   ---------------------------------------------------------------------------- */
export interface MbtiInput {
  type: string;
  typeName?: string;
  rawScores?: Record<'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P', number>;
  preferences?: { EI: number; SN: number; TF: number; JP: number };
}

const MBTI_POLE_DESCRIPTIONS: Record<
  'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P',
  { name: string; style: string; watchout: string }
> = {
  E: { name: 'برون‌گرایی (E)', style: 'کسب انرژی از تعامل بیرونی، گفت‌وگو و اقدام فعال', watchout: 'نیاز به ایجاد وقفه‌های خلوت برای بازنگری عمیق درونی' },
  I: { name: 'درون‌گرایی (I)', style: 'کسب انرژی از خلوت، پردازش عمیق درونی و روابط گزیده', watchout: 'نیاز به بیان صریح نیازها پیش از انباشت درونی و خستگی اجتماعی' },
  S: { name: 'حسی (S)', style: 'تکیه بر واقعیت‌های ملموس، تجربه عینی و جزئیات کاربردی', watchout: 'گشودن فضا برای سناریوهای بلندمدت و احتمالات نو' },
  N: { name: 'شهودی (N)', style: 'تمرکز بر الگوهای کلان، معانی پنهان و ایده‌های آینده‌نگر', watchout: 'توجه به جزئیات اجرایی و گام‌های واقعی امروز' },
  T: { name: 'منطقی (T)', style: 'تصمیم‌گیری مبتنی بر تحلیل عینی، عدالت و سازگاری منطقی', watchout: 'در نظر گرفتن اثر عاطفی تصمیم‌ها بر روابط نزدیک' },
  F: { name: 'احساسی (F)', style: 'تصمیم‌گیری مبتنی بر ارزش‌های انسانی، همدلی و هماهنگی', watchout: 'حفظ مرزبندی سالم و پرهیز از فدا کردن نیازهای خود برای رضایت همه' },
  J: { name: 'قضاوتی / ساختارگرا (J)', style: 'ترجیح برنامه‌ریزی شفاف، جمع‌بندی به‌موقع و پیش‌بینی‌پذیری', watchout: 'پذیرش انعطاف در برابر تغییرات غیرمنتظره بدون فشار کمال‌گرایی' },
  P: { name: 'ادراکی / منعطف (P)', style: 'ترجیح گشودگی گزینه‌ها، خودجوشی و سازگاری لحظه‌ای', watchout: 'استفاده از ساختارهای سبک برای به سرانجام رساندن پروژه‌های مهم' },
};

function clarityLabel(a: number, b: number): { label: string; isBorderline: boolean; pct: number } {
  const total = Math.max(1, a + b);
  const diffRatio = Math.abs(a - b) / total;
  const pct = Math.round((Math.max(a, b) / total) * 100);
  if (diffRatio < 0.16) return { label: 'مرزی و انعطاف‌پذیر', isBorderline: true, pct };
  if (diffRatio < 0.38) return { label: 'ترجیح متوسط', isBorderline: false, pct };
  return { label: 'ترجیح شفاف و مشخص', isBorderline: false, pct };
}

export function analyzeMbti(input: MbtiInput): ScientificAnalysisReport {
  const type = (input?.type || 'INFJ').toUpperCase();
  const typeName = input?.typeName || '';
  const raw = input?.rawScores;

  const letters = type.split('') as Array<'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P'>;
  const axes = raw
    ? [
        { pair: 'E / I', win: letters[0], a: raw.E, b: raw.I, info: clarityLabel(raw.E, raw.I) },
        { pair: 'S / N', win: letters[1], a: raw.S, b: raw.N, info: clarityLabel(raw.S, raw.N) },
        { pair: 'T / F', win: letters[2], a: raw.T, b: raw.F, info: clarityLabel(raw.T, raw.F) },
        { pair: 'J / P', win: letters[3], a: raw.J, b: raw.P, info: clarityLabel(raw.J, raw.P) },
      ]
    : [];

  const borderlineAxes = axes.filter((ax) => ax.info.isBorderline);
  const clearAxes = axes.filter((ax) => !ax.info.isBorderline);

  const patternInsights: PatternInsight[] = [];

  if (axes.length > 0) {
    patternInsights.push({
      title:
        borderlineAxes.length > 0
          ? `تحلیل شفافیت ترجیحات: ${borderlineAxes.length} محور مرزی و انعطاف‌پذیر`
          : 'تحلیل شفافیت ترجیحات: تمایز روشن در هر چهار محور',
      badge: borderlineAxes.length > 0 ? borderlineAxes.map((b) => b.pair).join(' · ') : 'پروفایل متمایز',
      tone: borderlineAxes.length > 0 ? 'info' : 'success',
      body:
        borderlineAxes.length > 0
          ? `در محورهای ${borderlineAxes.map((b) => b.pair).join(' و ')} نمرات شما به هر دو قطب نزدیک بوده است. از نظر علمی، این به معنای «انعطاف موقعیتی» است؛ یعنی نباید خود را در قالب خشک یک برچسب محدود کنید، بلکه بسته به شرایط از هر دو شیوه بهره می‌برید.`
          : 'در هر چهار محور جهت‌گیری مشخصی نشان داده‌اید؛ آگاهی از این ترجیح‌های غالب کمک می‌کند محیط کاری و شیوه ارتباطی سازگارتر با انرژی طبیعی خود بسازید.',
    });
  }

  // Tailored insights from actual 4 letters
  const energyInfo = MBTI_POLE_DESCRIPTIONS[letters[0]] || MBTI_POLE_DESCRIPTIONS.I;
  const perceiveInfo = MBTI_POLE_DESCRIPTIONS[letters[1]] || MBTI_POLE_DESCRIPTIONS.N;
  const judgeInfo = MBTI_POLE_DESCRIPTIONS[letters[2]] || MBTI_POLE_DESCRIPTIONS.F;
  const lifeInfo = MBTI_POLE_DESCRIPTIONS[letters[3]] || MBTI_POLE_DESCRIPTIONS.J;

  patternInsights.push({
    title: `سبک دریافت اطلاعات و تصمیم‌گیری (${letters[1]}${letters[2]})`,
    badge: `${perceiveInfo.name} + ${judgeInfo.name}`,
    tone: 'neutral',
    body: `شما در شناخت جهان بیشتر بر «${perceiveInfo.style}» و در تصمیم‌گیری بر «${judgeInfo.style}» تکیه دارید. نقطه تعادل ارزشمند برای شما: ${perceiveInfo.watchout} و همچنین ${judgeInfo.watchout}.`,
  });

  patternInsights.push({
    title: 'جایگاه علمی MBTI در روان‌شناسی معاصر',
    badge: 'شفافیت علمی پناه',
    tone: 'info',
    body: 'MBTI یک چارچوب توصیفی برای خودشناسی، شناخت ترجیحات ارتباطی و هدایت شغلی است، نه یک ابزار بالینی یا سنجش صفات پیوسته. برای سنجش دقیق و علمی صفات شخصیتی بر پایه شواهد تجربی، تکمیل آزمون پنج‌عاملی (NEO-FFI یا NEO PI-R) در کنار MBTI بسیار توصیه می‌شود.',
  });

  return {
    testId: 'MBTI',
    testTitleFa: 'آزمون ترجیحات شخصیتی MBTI (فرم M)',
    instrumentCitation: 'Myers & Briggs (1962) — مدل ترجیحات شناختی یونگی',
    timeframeNote: 'بازه سنجش: ترجیحات طبیعی در تعامل، ادراک و تصمیم‌گیری',
    scopeKind: 'preference_typology',
    validityNote:
      borderlineAxes.length >= 2
        ? {
            status: 'caution',
            title: 'چند محور نزدیک به مرز تعادل',
            detail:
              'چون دو یا چند محور شما نزدیک به مرز ۵۰/۵۰ قرار دارند، تمرکز بر «طیف ترجیحات» بسیار دقیق‌تر از تکیه صرف بر کد ۴ حرفی است.',
          }
        : undefined,
    headline: `الگوی ترجیحات ${type}${typeName ? ` — ${typeName}` : ''}`,
    severityTone: 'normal',
    severityLabel: `تیپ ${type}`,
    executiveSummary: `ترکیب ترجیحات شما نشان می‌دهد انرژی خود را بیشتر از مسیر «${energyInfo.style}» تأمین می‌کنید و زندگی روزمره را با الگوی «${lifeInfo.style}» پیش می‌برید. درک شفافیت هر محور به شما کمک می‌کند بدون کلیشه‌سازی، نقاط قوت و نیازهای محیطی خود را بشناسید.`,
    patternTitle: 'تحلیل علمی شفافیت ترجیحات و کارکردهای شناختی',
    patternInsights,
    dimensionBarsTitle: axes.length > 0 ? 'شدت و شفافیت ترجیح در چهار محور' : undefined,
    dimensionBars:
      axes.length > 0
        ? axes.map((ax) => ({
            label: `محور ${ax.pair} — غالب: ${MBTI_POLE_DESCRIPTIONS[ax.win]?.name || ax.win}`,
            value: ax.info.pct,
            max: 100,
            displayValue: `${ax.info.pct}٪ (${ax.pair.split(' / ')[0]}: ${ax.a} · ${ax.pair.split(' / ')[1]}: ${ax.b})`,
            levelLabel: ax.info.label,
            tone: ax.info.isBorderline ? 'info' : 'success',
          }))
        : undefined,
    strengths: [
      energyInfo.style,
      perceiveInfo.style,
      judgeInfo.style,
      lifeInfo.style,
    ],
    attentionAreas: [
      energyInfo.watchout,
      judgeInfo.watchout,
      lifeInfo.watchout,
      ...(clearAxes.length === 0 ? [] : []),
    ],
    recommendations: [
      {
        title: `تنظیم انرژی و پیشگیری از فرسودگی متناسب با محور ${letters[0]}`,
        category: 'خودمراقبتی',
        modality: 'مدیریت انرژی فردی',
        iconKey: 'leaf',
        description: energyInfo.watchout + '.',
      },
      {
        title: `متعادل‌سازی تصمیم‌گیری در محور ${letters[2]}`,
        category: 'اصلاح شناختی',
        modality: 'تصمیم‌گیری یکپارچه',
        iconKey: 'lightbulb',
        description: judgeInfo.watchout + '.',
      },
      {
        title: `بهبود همکاری با افراد دارای ترجیح مکمل در محور ${letters[3]}`,
        category: 'ارتباطات و مرزبندی',
        modality: 'ارتباطات بین‌فردی',
        iconKey: 'shield',
        description:
          'بسیاری از تعارض‌های کاری و خانوادگی نه از بدخواهی، بلکه از تفاوت طبیعی در نیاز به ساختار (J) در برابر انعطاف (P) ناشی می‌شوند؛ توافق شفاف بر سر انتظارات تنش را به حداقل می‌رساند.',
      },
      {
        title: 'تکمیل نیمرخ علمی شخصیت با آزمون پنج عامل بزرگ (NEO)',
        category: 'رشد فردی',
        modality: 'روان‌سنجی مبتنی بر شواهد',
        iconKey: 'compass',
        description:
          'اگر به دنبال ارزیابی دقیق‌تر پایداری هیجانی و صفات پیوسته شخصیتی برای جلسه روان‌درمانی هستید، آزمون NEO-FFI مکمل علمی ایده‌آلی کنار MBTI است.',
      },
    ],
    exercise: {
      title: 'تمرین تعادل‌بخشی به کارکرد مکمل در تصمیم‌گیری',
      modality: 'توسعه فردی و خودآگاهی',
      duration: '۱۰ دقیقه روی یک تصمیم واقعی',
      rationale:
        'بلوغ روانی زمانی رخ می‌دهد که علاوه بر ترجیح طبیعی خود، بتوانیم در صورت نیاز به‌صورت آگاهانه از قطب مکمل نیز کمک بگیریم.',
      steps: [
        'یک تصمیم کاری یا ارتباطی پیش‌رو را انتخاب کنید.',
        `ابتدا ببینید با ترجیح طبیعی خود (${judgeInfo.name}) به چه نتیجه‌ای می‌رسید.`,
        'سپس برای ۵ دقیقه عینک قطب مقابل را بزنید (اگر منطقی هستید، اثر انسانی و عاطفی را بسنجید؛ اگر احساسی هستید، معیارهای عینی و مرزهای بلندمدت را بررسی کنید).',
        'تصمیم نهایی را از تلفیق هر دو دیدگاه بسازید.',
      ],
    },
    therapistBrief: {
      readinessLevel: 'routine_self_knowledge',
      readinessLabel: 'راهنمای مفید سبک ارتباطی و کاری در جلسه',
      whatThisTellsTherapist:
        'این نتیجه به درمانگر نشان می‌دهد شما اطلاعات را چگونه پردازش می‌کنید (جزئی‌نگر/کل‌نگر)، در جلسات به ساختار منظم نیاز دارید یا فضای اکتشافی باز، و چگونه بازخوردها را بهتر دریافت می‌کنید.',
      suggestedSessionQuestions: [
        'کدام ترجیح طبیعی من در روابط نزدیکم بیشترین سوءتفاهم را ایجاد کرده است؟',
        'وقتی تحت استرس شدید قرار می‌گیرم، رفتارم چطور از حالت متعادل همیشگی فاصله می‌گیرد؟',
        'محیط کاری و مسیر شغلی فعلی‌ام تا چه حد با سبک انرژی و تصمیم‌گیری من هم‌خوان است؟',
      ],
      clinicalSummaryLine: `MBTI | Type=${type}${borderlineAxes.length > 0 ? ` · Borderline=${borderlineAxes.map((b) => b.pair).join(',')}` : ' · Clear'}`,
    },
    scientificLimits:
      'MBTI یک ابزار تیپ‌شناسی ترجیحات برای خودشناسی و ارتباطات است و دارای محدودیت‌های روان‌سنجی شناخته‌شده (به‌ویژه در محورهای مرزی) می‌باشد. این آزمون به‌هیچ‌وجه برای تشخیص بالینی یا قضاوت توانمندی افراد کاربرد ندارد.',
  };
}

/* ----------------------------------------------------------------------------
   Shared Costa & McCrae Five-Factor Circumplex Style Analyzer (NEO-FFI & NEO-240)
   ---------------------------------------------------------------------------- */
type TraitLevel = 'low' | 'mid' | 'high';

function classifyBigFiveLevels(
  scores: Record<NeoDomainCode, number>,
  maxPerDomain: number,
  minPerDomain: number,
): Record<NeoDomainCode, { level: TraitLevel; label: string; pct: number }> {
  const span = Math.max(1, maxPerDomain - minPerDomain);
  const out = {} as Record<NeoDomainCode, { level: TraitLevel; label: string; pct: number }>;
  (['N', 'E', 'O', 'A', 'C'] as NeoDomainCode[]).forEach((k) => {
    const pct = Math.round(((scores[k] - minPerDomain) / span) * 100);
    const level: TraitLevel = pct < 38 ? 'low' : pct <= 62 ? 'mid' : 'high';
    const label = level === 'low' ? 'پایین' : level === 'mid' ? 'متوسط' : 'بالا';
    out[k] = { level, label, pct };
  });
  return out;
}

function buildBigFiveCircumplexInsights(
  levels: Record<NeoDomainCode, { level: TraitLevel; label: string; pct: number }>,
): PatternInsight[] {
  const insights: PatternInsight[] = [];

  // 1. Style of Well-Being / Emotional Reactivity (N x E)
  const n = levels.N.level;
  const e = levels.E.level;
  if (n === 'high' && e === 'low') {
    insights.push({
      title: 'سبک بهزیستی هیجانی (N بالا × E پایین): حساسیت درونی و آسیب‌پذیری به درون‌ریزی',
      badge: 'تعامل N × E',
      tone: 'warning',
      body: 'در مدل کوستا و مک‌کری، ترکیب حساسیت هیجانی بالا و درون‌گرایی باعث می‌شود فرد هیجانات منفی را عمیق و در تنهایی پردازش کند. ساخت شبکه‌ای کوچک اما امن برای برون‌ریزی هیجانی و تمرین تنظیم استرس برای این نیمرخ بسیار سودمند است.',
    });
  } else if (n === 'high' && e === 'high') {
    insights.push({
      title: 'سبک بهزیستی هیجانی (N بالا × E بالا): تجربه هیجانی پرشور و پرنوسان',
      badge: 'تعامل N × E',
      tone: 'info',
      body: 'شما هم هیجان‌های مثبت (شور، اشتیاق) و هم هیجان‌های منفی (تنش، نگرانی) را با شدت بالا تجربه می‌کنید. این پویایی در روابط گرما ایجاد می‌کند، اما مهارت‌های آرام‌سازی و تنظیم موج‌های عاطفی مانع فرسودگی می‌شود.',
    });
  } else if (n === 'low' && e === 'high') {
    insights.push({
      title: 'سبک بهزیستی هیجانی (N پایین × E بالا): تاب‌آوری و سرزندگی اجتماعی',
      badge: 'تعامل N × E',
      tone: 'success',
      body: 'ثبات هیجانی بالا در کنار برون‌گرایی یکی از محافظت‌کننده‌ترین الگوها در برابر استرس مزمن است؛ شما معمولاً با نشاط، امیدواری و انرژی اجتماعی بالا با چالش‌ها مواجه می‌شوید.',
    });
  } else if (n === 'low' && e === 'low') {
    insights.push({
      title: 'سبک بهزیستی هیجانی (N پایین × E پایین): آرامش، خونسردی و استقلال درونی',
      badge: 'تعامل N × E',
      tone: 'success',
      body: 'شما از ثبات عاطفی مطلوبی برخوردارید و آرامش خود را بیشتر در فضاهای خلوت و بدون هیاهو حفظ می‌کنید. مراقب باشید این آرامش به فاصله‌گیری بیش از حد از روابط حمایتی منجر نشود.',
    });
  } else {
    insights.push({
      title: 'سبک بهزیستی هیجانی (تعامل N × E): واکنش‌پذیری متعادل',
      badge: `N ${levels.N.label} · E ${levels.E.label}`,
      tone: 'neutral',
      body: 'تعامل میان حساسیت هیجانی و جهت‌گیری اجتماعی شما در محدوده متعادل قرار دارد و شدت واکنش‌ها بیشتر تابع شرایط واقعی زندگی است تا گرایش‌های افراطی ثابت.',
    });
  }

  // 2. Interpersonal Style (E x A)
  const a = levels.A.level;
  if (e === 'high' && a === 'high') {
    insights.push({
      title: 'سبک بین‌فردی (E بالا × A بالا): خونگرم، همراه و پیوندساز',
      badge: 'تعامل E × A',
      tone: 'success',
      body: 'شما به‌طور طبیعی فضای گرم و پذیرایی برای دیگران می‌سازید و به همکاری و هماهنگی اهمیت می‌دهید. توجه به مرزبندی شخصی کمک می‌کند در کنار مهربانی دچار فرسودگی از «راضی نگه داشتن همه» نشوید.',
    });
  } else if (e === 'high' && a === 'low') {
    insights.push({
      title: 'سبک بین‌فردی (E بالا × A پایین): قاطع، رهبرانه و رقابتی',
      badge: 'تعامل E × A',
      tone: 'info',
      body: 'شما در پیشبرد اهداف، مذاکره و اثرگذاری اجتماعی صریح و نافذ عمل می‌کنید. افزودن گوش‌سپاری همدلانه در روابط صمیمی باعث می‌شود قاطعیت شما با صمیمیت همراه شود.',
    });
  } else if (e === 'low' && a === 'high') {
    insights.push({
      title: 'سبک بین‌فردی (E پایین × A بالا): آرام، فروتن و حامی',
      badge: 'تعامل E × A',
      tone: 'success',
      body: 'شما شنونده‌ای امن، صبور و همراه هستید که ترجیح می‌دهید در روابط عمیق و کم‌تعداد حضور حمایتی داشته باشید. تمرین بیان صریح نیازهای خود مانع نادیده‌گرفته‌شدن حقوق‌تان در روابط می‌شود.',
    });
  } else if (e === 'low' && a === 'low') {
    insights.push({
      title: 'سبک بین‌فردی (E پایین × A پایین): مستقل، تحلیل‌گر و محتاط در اعتماد',
      badge: 'تعامل E × A',
      tone: 'info',
      body: 'شما استقلال فکری بالایی دارید و به‌آسانی تحت تأثیر فشار جمع قرار نمی‌گیرید. در روابط عاطفی، دادن فرصت تدریجی به اعتماد و ابراز احساسات می‌تواند پیوندهای عمیق‌تری ایجاد کند.',
    });
  }

  // 3. Self-Regulation & Perfectionism / Impulse Style (N x C)
  const c = levels.C.level;
  if (n === 'high' && c === 'high') {
    insights.push({
      title: 'سبک خودتنظیمی (N بالا × C بالا): سخت‌کوشی همراه با خطر کمال‌گرایی فرساینده',
      badge: 'تعامل N × C',
      tone: 'warning',
      body: 'این ترکیب یکی از مهم‌ترین نکات بالینی در مدل پنج‌عاملی است: شما فردی متعهد و منظم هستید، اما حساسیت هیجانی بالا ممکن است این نظم را به نگرانی از اشتباه، استانداردهای سخت‌گیرانه و فشار کمال‌گرایانه تبدیل کند.',
    });
  } else if (n === 'high' && c === 'low') {
    insights.push({
      title: 'سبک خودتنظیمی (N بالا × C پایین): کاهش تمرکز و تعلل تحت فشار هیجانی',
      badge: 'تعامل N × C',
      tone: 'warning',
      body: 'در لحظاتی که استرس یا هیجان منفی بالا می‌رود، حفظ نظم و پیگیری کارها برایتان دشوارتر می‌شود. استفاده از ساختارهای محیطی بسیار ساده و کاهش اصطکاک شروع کارها بسیار مؤثر است.',
    });
  } else if (n === 'low' && c === 'high') {
    insights.push({
      title: 'سبک خودتنظیمی (N پایین × C بالا): هدفمندی آرام و پایدار',
      badge: 'تعامل N × C',
      tone: 'success',
      body: 'شما توان بالایی در برنامه‌ریزی و پیگیری اهداف بلندمدت دارید بدون آنکه دچار اضطراب فرساینده شوید؛ این ترکیب زیربنای بهره‌وری سالم و پایدار است.',
    });
  }

  // 4. Learning & Work Style (O x C)
  const o = levels.O.level;
  if (o === 'high' && c === 'high') {
    insights.push({
      title: 'سبک یادگیری و کار (O بالا × C بالا): نوآور ساختارمند',
      badge: 'تعامل O × C',
      tone: 'success',
      body: 'ترکیب کنجکاوی خلاق با نظم اجرایی به شما اجازه می‌دهد ایده‌های تازه را صرفاً در ذهن نگه ندارید، بلکه آن‌ها را به نتایج ملموس تبدیل کنید.',
    });
  } else if (o === 'high' && c === 'low') {
    insights.push({
      title: 'سبک یادگیری و کار (O بالا × C پایین): خلاق و ایده‌پرداز با نیاز به ساختار اجرایی',
      badge: 'تعامل O × C',
      tone: 'info',
      body: 'ذهن شما سرشار از ایده‌های نو و علایق متنوع است، اما ممکن است شروع پروژه‌های جدید برایتان جذاب‌تر از تکمیل جزئیات پایانی باشد.',
    });
  } else if (o === 'low' && c === 'high') {
    insights.push({
      title: 'سبک یادگیری و کار (O پایین × C بالا): عمل‌گرا، دقیق و قابل‌اتکا',
      badge: 'تعامل O × C',
      tone: 'success',
      body: 'شما در اجرای دقیق، استاندارد و بدون خطای روش‌های اثبات‌شده بسیار توانمند هستید و ستون ثبات در محیط‌های کاری محسوب می‌شوید.',
    });
  }

  return insights;
}

function buildBigFiveRecommendations(
  levels: Record<NeoDomainCode, { level: TraitLevel; label: string; pct: number }>,
): RecommendationItem[] {
  const recs: RecommendationItem[] = [];

  if (levels.N.level === 'high') {
    recs.push({
      title: 'تقویت مهارت‌های تنظیم هیجان و کاهش نشخوار در برابر استرس',
      category: 'تنظیم هیجان',
      modality: 'رویکرد CBT و ذهن‌آگاهی',
      iconKey: 'waves',
      description:
        'حساسیت هیجانی بالا یک آسیب نیست بلکه سیستم هشدار حساس‌تر است؛ تمرین فاصله‌گذاری شناختی و روتین آرام‌سازی روزانه این حساسیت را به ظرافت و خودآگاهی تبدیل می‌کند.',
      isHighPriority: true,
    });
  }
  if (levels.N.level === 'high' && levels.C.level === 'high') {
    recs.push({
      title: 'تعدیل کمال‌گرایی به سمت «استاندارد کافی و سالم»',
      category: 'اصلاح شناختی',
      modality: 'CBT کمال‌گرایی',
      iconKey: 'lightbulb',
      description:
        'در کارهای کم‌اهمیت‌تر عمداً معیار «۸۰ درصد کافی است» را اجرا کنید و میان تلاش متعهدانه و خودسرزنشی بابت نقص‌های کوچک تفاوت بگذارید.',
    });
  }
  if (levels.C.level === 'low') {
    recs.push({
      title: 'طراحی ساختارهای اجرایی سبک و خردکردن کارها',
      category: 'فعالیت‌های روزانه',
      modality: 'مهارت‌های کارکرد اجرایی',
      iconKey: 'calendar',
      description:
        'به جای برنامه‌های پیچیده و سخت‌گیرانه، از بازه‌های ۲۰ دقیقه‌ای، یادآورهای بیرونی و یک فهرست کوتاه ۳ موردی در روز استفاده کنید.',
    });
  }
  if (levels.A.level === 'high') {
    recs.push({
      title: 'حفظ مرزبندی سالم در کنار همدلی و همراهی',
      category: 'ارتباطات و مرزبندی',
      modality: 'جرئت‌ورزی بین‌فردی',
      iconKey: 'shield',
      description:
        'توافق‌پذیری بالا سرمایه ارزشمندی در روابط است؛ به شرط آنکه پیش از پذیرفتن هر درخواست، توان، زمان و اولویت‌های شخصی خود را نیز در نظر بگیرید.',
    });
  } else if (levels.A.level === 'low') {
    recs.push({
      title: 'همراه کردن صراحت و استقلال فکری با بیان همدلانه',
      category: 'ارتباطات و مرزبندی',
      modality: 'ارتباط بدون خشونت (NVC)',
      iconKey: 'heart',
      description:
        'در گفت‌وگوهای حساس، پیش از نقد منطقی، درک خود از دغدغه طرف مقابل را بیان کنید تا استقلال و صداقت شما بدون ایجاد گارد دفاعی شنیده شود.',
    });
  }
  if (levels.E.level === 'low') {
    recs.push({
      title: 'تنظیم تعادل هوشمند میان خلوت بازیابی و پیوندهای امن',
      category: 'خودمراقبتی',
      modality: 'مدیریت انرژی فردی',
      iconKey: 'leaf',
      description:
        'پس از تعامل‌های شلوغ برای خود زمان سکوت و شارژ مجدد در نظر بگیرید، و هم‌زمان یک یا دو رابطه عمیق و کم‌تنش را فعال نگه دارید.',
    });
  }

  if (levels.O.level === 'high') {
    recs.push({
      title: 'کانالیزه‌کردن کنجکاوی و ایده‌پردازی به پروژه‌های هدفمند (O بالا)',
      category: 'رشد فردی',
      modality: 'توسعه فردی مبتنی بر شواهد',
      iconKey: 'sparkles',
      description:
        'گشودگی بالا به تجربه منبع ارزشمندی برای خلاقیت و یادگیری است؛ انتخاب دو پروژه کلیدی در هر فصل مانع پراکندگی انرژی میان ایده‌های متعدد می‌شود.',
    });
  } else if (levels.O.level === 'low') {
    recs.push({
      title: 'آزمودن تغییرات کوچک و کم‌ریسک کنار روش‌های آزموده‌شده (O پایین)',
      category: 'رشد فردی',
      modality: 'انعطاف رفتاری تدریجی',
      iconKey: 'compass',
      description:
        'تکیه بر روش‌های عملی و تثبیت‌شده نقطه قوت اجرایی شماست؛ افزودن گام‌های کوچک تجربه تازه در محیط امن، سازگاری شما را در شرایط متغیر افزایش می‌دهد.',
    });
  }

  if (levels.C.level === 'high' && levels.N.level !== 'high') {
    recs.push({
      title: 'برنامه‌ریزی آگاهانه برای استراحت و بازیابی در کنار پشتکار بالا (C بالا)',
      category: 'خودمراقبتی',
      modality: 'پیشگیری از فرسودگی شغلی',
      iconKey: 'leaf',
      description:
        'انضباط و تعهد بالای شما سرمایه ارزشمندی است؛ قراردادن زمان‌های استراحت و تفریح بی‌دغدغه در تقویم هفتگی، پایداری بلندمدت این توانمندی را تضمین می‌کند.',
    });
  }

  if (levels.E.level === 'high') {
    recs.push({
      title: 'اختصاص بازه‌های کوتاه سکوت و بازنگری درونی در کنار پویایی اجتماعی (E بالا)',
      category: 'خودمراقبتی',
      modality: 'تعادل انرژی فردی',
      iconKey: 'wind',
      description:
        'انرژی اجتماعی بالا به شما پویایی و اثرگذاری می‌دهد؛ ایجاد لحظات آرام برای شنیدن نیازهای عمیق درونی پیش از تصمیم‌های بزرگ، کیفیت انتخاب‌ها را بالاتر می‌برد.',
    });
  }

  const fallbackPool: RecommendationItem[] = [
    {
      title: 'هم‌راستاسازی مسیر شغلی و سبک زندگی با نیمرخ پنج‌عاملی',
      category: 'رشد فردی',
      modality: 'توسعه فردی مبتنی بر شواهد',
      iconKey: 'compass',
      description:
        'صفات پنج‌گانه نه «خوب» هستند و نه «بد»؛ هر قطب در محیط مناسب خود یک مزیت است. آگاهی از تعامل این ۵ عامل به انتخاب بهتر محیط کار و الگوی رابطه‌ای کمک می‌کند.',
    },
    {
      title: 'تنظیم روتین پایش انرژی، خواب و کیفیت روابط نزدیک',
      category: 'سبک زندگی',
      modality: 'روان‌شناسی سلامت',
      iconKey: 'heart',
      description:
        'حتی در نیمرخ‌های متعادل و باثبات، حفظ پایه‌های زیستی و روابط حمایتی ایمن بیشترین اثر محافظ را در برابر فشارهای پیش‌بینی‌نشده دارد.',
    },
    {
      title: 'مرور تعامل صفات شخصیتی با درمانگر در نقاط عطف زندگی',
      category: 'رشد فردی',
      modality: 'مشاوره توسعه فردی و ارتباطی',
      iconKey: 'lightbulb',
      description:
        'در تصمیم‌های مهم شغلی، مهاجرت یا روابط بلندمدت، مرور این نیمرخ پنج‌عاملی همراه با روان‌شناس کمک می‌کند انتخاب‌هایی هماهنگ با نیازهای پایدار خود بگیرید.',
    },
  ];

  for (const fb of fallbackPool) {
    if (recs.length >= 3) break;
    recs.push(fb);
  }

  return recs.slice(0, 4);
}

/* ----------------------------------------------------------------------------
   10. NEO-FFI (60 Items)
   ---------------------------------------------------------------------------- */
export interface NeoFfiInput {
  scores: Record<NeoDomainCode, number>;
}

const DOMAIN_TITLES: Record<NeoDomainCode, { full: string; short: string }> = {
  N: { full: 'روان‌رنجورخویی / حساسیت هیجانی (N)', short: 'حساسیت هیجانی' },
  E: { full: 'برون‌گرایی (E)', short: 'برون‌گرایی' },
  O: { full: 'گشودگی به تجربه (O)', short: 'گشودگی' },
  A: { full: 'توافق‌پذیری (A)', short: 'توافق‌پذیری' },
  C: { full: 'وظیفه‌شناسی (C)', short: 'وظیفه‌شناسی' },
};

export function analyzeNeoFfi(input: NeoFfiInput): ScientificAnalysisReport {
  const scores: Record<NeoDomainCode, number> = {
    N: Number(input?.scores?.N ?? 36),
    E: Number(input?.scores?.E ?? 36),
    O: Number(input?.scores?.O ?? 36),
    A: Number(input?.scores?.A ?? 36),
    C: Number(input?.scores?.C ?? 36),
  };

  // NEO-FFI in NeoFfiQuizPage scores 1..5 per item × 12 items = range 12..60
  const levels = classifyBigFiveLevels(scores, 60, 12);
  const sorted = (['N', 'E', 'O', 'A', 'C'] as NeoDomainCode[]).sort(
    (a, b) => scores[b] - scores[a],
  );
  const topTwo = sorted.slice(0, 2).map((k) => DOMAIN_TITLES[k].short);
  const circumplex = buildBigFiveCircumplexInsights(levels);
  const recommendations = buildBigFiveRecommendations(levels);

  const strengths: string[] = [];
  if (levels.N.level === 'low') strengths.push('ثبات هیجانی بالا و آرامش در برابر تنش‌ها (N پایین)');
  if (levels.E.level === 'high') strengths.push('پویایی، سرزندگی و سهولت در ارتباطات اجتماعی (E بالا)');
  if (levels.E.level === 'low') strengths.push('تمرکز عمیق، استقلال و توانایی کار آرام فردی (E پایین)');
  if (levels.O.level === 'high') strengths.push('کنجکاوی فکری، خلاقیت و استقبال از ایده‌های نو (O بالا)');
  if (levels.A.level === 'high') strengths.push('همدلی، همکاری و ایجاد اعتماد در روابط (A بالا)');
  if (levels.C.level === 'high') strengths.push('نظم، تعهد و پشتکار هدفمند در انجام مسئولیت‌ها (C بالا)');
  if (strengths.length < 2) strengths.push('تعادل منعطف میان قطب‌های پنج‌گانه شخصیت بدون افراط');

  const attentionAreas: string[] = [];
  if (levels.N.level === 'high') attentionAreas.push('مدیریت حساسیت هیجانی و پیشگیری از فرسودگی در برابر استرس (N بالا)');
  if (levels.N.level === 'high' && levels.C.level === 'high')
    attentionAreas.push('مراقبت از کمال‌گرایی سخت‌گیرانه در ترکیب N و C بالا');
  if (levels.C.level === 'low') attentionAreas.push('ایجاد ساختارهای سبک برای جلوگیری از تعلل در کارهای طولانی');
  if (levels.A.level === 'high') attentionAreas.push('حفظ مرزهای شخصی در کنار روحیه همکاری بالا');
  if (attentionAreas.length === 0) attentionAreas.push('بهره‌گیری آگاهانه از سبک تعاملی و کاری خود در انتخاب‌های بلندمدت');

  return {
    testId: 'NEOFFI',
    testTitleFa: 'پرسشنامه پنج عامل بزرگ شخصیت (NEO-FFI)',
    instrumentCitation: 'Costa & McCrae (1992) — مدل پنج عاملی شخصیت (Big Five)',
    timeframeNote: 'بازه سنجش: گرایش‌ها و صفات پایدار شخصیتی',
    scopeKind: 'personality_trait',
    headline: `نیمرخ پنج‌عاملی شما: برجستگی «${topTwo.join(' و ')}»`,
    severityTone: levels.N.level === 'high' ? 'mild' : 'normal',
    severityLabel: 'پروفایل پنج‌عاملی (Big Five)',
    executiveSummary:
      'مدل پنج عامل بزرگ (Big Five) معتبرترین چارچوب تجربی شخصیت در روان‌شناسی علمی است. برخلاف برچسب‌های سیاه‌وسفید، هر بُعد یک طیف پیوسته است و معنای واقعی نیمرخ شما از «تعامل» پنج عامل کنار هم (سبک هیجانی، بین‌فردی و کاری) به دست می‌آید.',
    patternTitle: 'تحلیل علمی سبک‌های تعاملی (Circumplex Styles — کوستا و مک‌کری)',
    patternInsights: circumplex,
    radarTitle: 'نمودار راداری پنج عامل بزرگ شخصیت (NEO-FFI)',
    radarAxes: (['N', 'E', 'O', 'A', 'C'] as NeoDomainCode[]).map((k) => ({
      label: DOMAIN_TITLES[k].full,
      shortLabel: DOMAIN_TITLES[k].short,
      value: scores[k] - 12,
      max: 48,
    })),
    dimensionBarsTitle: 'جایگاه پیوسته پنج عامل (بازه ۱۲ تا ۶۰)',
    dimensionBars: (['N', 'E', 'O', 'A', 'C'] as NeoDomainCode[]).map((k) => ({
      label: DOMAIN_TITLES[k].full,
      value: scores[k] - 12,
      max: 48,
      displayValue: `${scores[k]} از ۶۰ (${levels[k].pct}٪)`,
      levelLabel: levels[k].label,
      tone: k === 'N' && levels.N.level === 'high' ? 'warning' : 'neutral',
    })),
    strengths,
    attentionAreas,
    recommendations,
    exercise: {
      title: 'ممیزی هفتگی «نقطه قوت در برابر نقطه فشار» صفات شخصیتی',
      modality: 'خودآگاهی مبتنی بر مدل پنج‌عاملی',
      duration: '۱۰ دقیقه در پایان هفته',
      rationale:
        'هر صفت شخصیتی در یک بافت نقطه قوت و در بافت دیگر منبع فشار است؛ مشاهده عینی این دو وجه کنترل رفتاری شما را بالا می‌برد.',
      steps: [
        'یکی از ۵ عامل که در آن نمره بالا یا پایین‌تری داشته‌اید انتخاب کنید.',
        'یک موقعیت هفته گذشته که این ویژگی به نفع شما عمل کرده را بنویسید.',
        'یک موقعیت که همین ویژگی باعث تنش یا خستگی شده را ثبت کنید.',
        'برای هفته آینده تنها یک تعدیل رفتاری کوچک (نه تغییر شخصیت، بلکه انعطاف موقعیتی) تعریف کنید.',
      ],
    },
    therapistBrief: {
      readinessLevel: levels.N.level === 'high' ? 'recommended_consultation' : 'routine_self_knowledge',
      readinessLabel: levels.N.level === 'high' ? 'اطلاعات بسیار ارزشمند برای تنظیم سبک درمان' : 'نیمرخ علمی کامل برای خودشناسی در جلسه',
      whatThisTellsTherapist:
        'پروفایل NEO-FFI به درمانگر کمک می‌کند رویکرد و ریتم جلسات را با شخصیت شما هماهنگ کند (مثلاً میزان ساختارمندی تمرین‌ها، سبک گفت‌وگوی هیجانی و حساسیت به استرس یا کمال‌گرایی).',
      suggestedSessionQuestions: [
        'تعامل پنج عامل شخصیتی من چگونه در الگوهای رابطه‌ای یا استرس شغلی اخیرم نقش داشته است؟',
        'کدام سبک روان‌درمانی و نوع تمرین بین جلسات با پروفایل شخصیتی من بیشترین سازگاری را دارد؟',
        'اگر نیاز به تحلیل عمیق‌تر ۳۰ زیرمقیاس باشد، آیا انجام نسخه کامل NEO PI-R برایم مفید است؟',
      ],
      clinicalSummaryLine: `NEO-FFI | N=${scores.N}(${levels.N.label}) · E=${scores.E}(${levels.E.label}) · O=${scores.O}(${levels.O.label}) · A=${scores.A}(${levels.A.label}) · C=${scores.C}(${levels.C.label})`,
    },
    scientificLimits:
      'NEO-FFI یک ابزار معتبر توصیف صفات عادی شخصیت است و اختلال شخصیت یا بیماری روانی را تشخیص نمی‌دهد. نمره بالا یا پایین در هیچ عاملی به تنهایی برچسب مثبت یا منفی نیست.',
  };
}

/* ----------------------------------------------------------------------------
   11. NEO-PI-R (Full 240 Items — 5 Domains + 30 Facets + Validity)
   ---------------------------------------------------------------------------- */
export interface Neo240Input {
  domainScores: Record<NeoDomainCode, number>;
  facetScores: Record<string, number>;
  validity: {
    isInvalid: boolean;
    missingCount: number;
    agreeCount: number;
    hasAgreementWarning: boolean;
    randomFlags?: number[];
  };
}

export function analyzeNeo240(input: Neo240Input): ScientificAnalysisReport {
  const domainScores: Record<NeoDomainCode, number> = {
    N: Number(input?.domainScores?.N ?? 96),
    E: Number(input?.domainScores?.E ?? 96),
    O: Number(input?.domainScores?.O ?? 96),
    A: Number(input?.domainScores?.A ?? 96),
    C: Number(input?.domainScores?.C ?? 96),
  };
  const facetScores = input?.facetScores || {};
  const val = input?.validity || {
    isInvalid: false,
    missingCount: 0,
    agreeCount: 100,
    hasAgreementWarning: false,
    randomFlags: [],
  };

  // NEO-PI-R domain scores range 0..192 (48 items × 0..4)
  const levels = classifyBigFiveLevels(domainScores, 192, 0);
  const circumplex = buildBigFiveCircumplexInsights(levels);
  const recommendations = buildBigFiveRecommendations(levels);

  // Extract standout facet peaks (≥22/32) and valleys (≤10/32)
  const facetEntries = NEO_240_FACETS.map((f) => ({
    ...f,
    score: Number(facetScores[f.code] ?? 16),
  }));
  const topHighFacets = [...facetEntries].filter((f) => f.score >= 22).sort((a, b) => b.score - a.score).slice(0, 4);
  const topLowFacets = [...facetEntries].filter((f) => f.score <= 10).sort((a, b) => a.score - b.score).slice(0, 4);

  // Detect intra-domain contrast (facets within the same domain differing by ≥ 12 points!)
  const contrastFindings: string[] = [];
  (['N', 'E', 'O', 'A', 'C'] as NeoDomainCode[]).forEach((d) => {
    const inDom = facetEntries.filter((f) => f.domain === d).sort((a, b) => b.score - a.score);
    if (inDom.length >= 2) {
      const hi = inDom[0];
      const lo = inDom[inDom.length - 1];
      if (hi.score - lo.score >= 12) {
        contrastFindings.push(
          `در عامل ${DOMAIN_TITLES[d].short}: «${hi.name}» (${hi.score}/۳۲) به‌طور معناداری بالاتر از «${lo.name}» (${lo.score}/۳۲) است`,
        );
      }
    }
  });

  const patternInsights: PatternInsight[] = [...circumplex];

  if (topHighFacets.length > 0) {
    patternInsights.push({
      title: `قله‌های شاخص ۳۰ خرده‌مقیاس: ${topHighFacets.map((f) => `${f.code} (${f.name})`).join('، ')}`,
      badge: 'برجسته‌ترین ویژگی‌ها',
      tone: 'info',
      body: topHighFacets.map((f) => `• ${f.name} (${f.score}/۳۲): ${f.highMeaning}`).join(' '),
    });
  }

  if (contrastFindings.length > 0) {
    patternInsights.push({
      title: 'تفاوت‌های ظریف درون‌عاملی (ارزش واقعی نسخه ۲۴۰ سؤالی)',
      badge: `${contrastFindings.length} تمایز کلیدی`,
      tone: 'neutral',
      body: `یکی از مزایای کلیدی NEO PI-R کشف تضادهایی است که در نمره کلی پنهان می‌مانند: ${contrastFindings.join('؛ ')}. این جزئیات برای فرمول‌بندی دقیق درمانگر بسیار ارزشمند هستند.`,
    });
  }

  let validityNote: ValidityNote;
  if (val.isInvalid) {
    validityNote = {
      status: 'invalid',
      title: 'هشدار اعتبار روان‌سنجی پاسخنامه',
      detail: `این پاسخنامه به دلیل ${val.missingCount > 41 ? `تعداد بالای سؤالات بی‌پاسخ (${val.missingCount})` : 'وجود الگوی پاسخ‌های متوالی یکسان خارج از حد مجاز استاندارد کوستا و مک‌کری'} از نظر روان‌سنجی نیازمند احتیاط جدی یا اجرای مجدد در زمان آرام‌تر است.`,
    };
  } else if (val.hasAgreementWarning) {
    validityNote = {
      status: 'caution',
      title: 'توصیه به بررسی سوگیری موافقت‌گرایی/مخالفت‌گرایی',
      detail: `تعداد پاسخ‌های موافق/کاملاً موافق (${val.agreeCount} از ۲۴۰) خارج از محدوده متداول ۵۱ تا ۱۵۰ است. تفسیر نهایی بهتر است همراه با مصاحبه درمانگر انجام شود.`,
    };
  } else {
    validityNote = {
      status: 'valid',
      title: 'اعتبار روان‌سنجی پاسخنامه تأیید شده است',
      detail: `پاسخنامه بدون الگوی تصادفی یا نقص معنادار (تعداد موافقت: ${val.agreeCount} از ۲۴۰، بی‌پاسخ: ${val.missingCount}) تکمیل شده و از نظر استاندارد کوستا و مک‌کری کاملاً قابل تفسیر است.`,
    };
  }

  return {
    testId: 'NEO240',
    testTitleFa: 'پرسشنامه جامع شخصیت NEO PI-R (۲۴۰ سؤالی)',
    instrumentCitation: 'Costa & McCrae (1992) — NEO PI-R Form S (۵ عامل + ۳۰ خرده‌مقیاس)',
    timeframeNote: 'بازه سنجش: ساختار پایدار شخصیت بزرگسالی',
    scopeKind: 'personality_trait',
    validityNote,
    headline: val.isInvalid
      ? 'گزارش مقدماتی NEO PI-R (نیازمند بررسی اعتبار پاسخنامه)'
      : 'تحلیل جامع پنج‌عاملی و ۳۰ خرده‌مقیاس شخصیت (NEO PI-R)',
    severityTone: val.isInvalid ? 'moderate' : levels.N.level === 'high' ? 'mild' : 'normal',
    severityLabel: val.isInvalid ? 'اعتبار نیازمند بازبینی' : 'پروفایل جامع معتبر',
    executiveSummary: val.isInvalid
      ? 'تحلیل زیر بر اساس پاسخ‌های ثبت‌شده محاسبه شده، اما به دلیل هشدار در شاخص اعتبار روان‌سنجی، پیش از استناد به آن پیشنهاد می‌شود پس از استراحت یا در مشورت با درمانگر بازبینی شود.'
      : 'نسخه کامل ۲۴۰ سؤالی NEO PI-R دقیق‌ترین نقشه علمی شخصیت را در اختیار شما و درمانگر قرار می‌دهد. علاوه بر ۵ محور اصلی و سبک‌های تعاملی، قله‌ها و تفاوت‌های ظریف میان ۳۰ خرده‌مقیاس در زیر تحلیل شده‌اند.',
    patternTitle: 'سبک‌های تعاملی پنج‌عاملی و تحلیل ۳۰ خرده‌مقیاس',
    patternInsights,
    radarTitle: 'نمودار راداری ۵ بُعد اصلی NEO PI-R',
    radarAxes: (['N', 'E', 'O', 'A', 'C'] as NeoDomainCode[]).map((k) => ({
      label: DOMAIN_TITLES[k].full,
      shortLabel: DOMAIN_TITLES[k].short,
      value: domainScores[k],
      max: 192,
    })),
    dimensionBarsTitle: 'نمرات پنج بُعد اصلی (بازه ۰ تا ۱۹۲)',
    dimensionBars: (['N', 'E', 'O', 'A', 'C'] as NeoDomainCode[]).map((k) => ({
      label: DOMAIN_TITLES[k].full,
      value: domainScores[k],
      max: 192,
      displayValue: `${domainScores[k]} از ۱۹۲ (${levels[k].pct}٪)`,
      levelLabel: levels[k].label,
      tone: k === 'N' && levels.N.level === 'high' ? 'warning' : 'neutral',
    })),
    strengths: [
      ...(topHighFacets
        .filter((f) => f.domain !== 'N')
        .slice(0, 3)
        .map((f) => `${f.name} (${f.code}: ${f.score}/۳۲) — ${f.highMeaning}`)),
      ...(topLowFacets
        .filter((f) => f.domain === 'N')
        .slice(0, 2)
        .map((f) => `آرامش در ${f.name} (${f.code}: ${f.score}/۳۲) — ${f.lowMeaning}`)),
      'تکمیل عمیق‌ترین ابزار علمی شخصیت برای شناخت دقیق‌تر خود',
    ].slice(0, 4),
    attentionAreas: [
      ...(topHighFacets
        .filter((f) => f.domain === 'N')
        .slice(0, 2)
        .map((f) => `حساسیت بالا در ${f.name} (${f.code}: ${f.score}/۳۲)`)),
      ...contrastFindings.slice(0, 2),
      ...(topLowFacets
        .filter((f) => f.domain === 'C')
        .slice(0, 1)
        .map((f) => `نیاز به ساختار حمایتی در ${f.name} (${f.code}: ${f.score}/۳۲)`)),
    ].slice(0, 4),
    recommendations,
    exercise: {
      title: 'نقشه شناخت دو خرده‌مقیاس کلیدی در زندگی روزمره',
      modality: 'توسعه فردی مبتنی بر NEO PI-R',
      duration: '۱۵ دقیقه پیش از جلسه مشاوره',
      rationale:
        'تبدیل نمرات انتزاعی خرده‌مقیاس‌ها به نمونه‌های واقعی زندگی، این گزارش ۲۴۰ سؤالی را به یک ابزار عملی و تحول‌آفرین تبدیل می‌کند.',
      steps: [
        'یک خرده‌مقیاس بالا و یک خرده‌مقیاس پایین که بیشترین هم‌خوانی را با تجربه واقعی‌تان دارند انتخاب کنید.',
        'برای هرکدام یک مثال ملموس از نحوه اثرگذاری آن بر روابط یا تصمیم‌های شغلی‌تان بنویسید.',
        'مشخص کنید در کدام موقعیت دوست دارید انعطاف بیشتری نسبت به الگوی همیشگی خود نشان دهید.',
      ],
    },
    therapistBrief: {
      readinessLevel: levels.N.level === 'high' ? 'recommended_consultation' : 'routine_self_knowledge',
      readinessLabel: 'گزارش عمیق و غنی برای فرمول‌بندی درمانی',
      whatThisTellsTherapist:
        'این گزارش جامع شامل اعتبارسنجی پاسخنامه، تعامل ۵ عامل و تفاوت‌های درون‌عاملی ۳۰ خرده‌مقیاس است و یکی از دقیق‌ترین ابزارهای موجود برای درک ساختار شخصیتی مراجع در روان‌درمانی و زوج‌درمانی به شمار می‌رود.',
      suggestedSessionQuestions: [
        'کدام‌یک از ۳۰ خرده‌مقیاس این کارنامه بیشترین توضیح را درباره الگوهای تکرارشونده روابط من می‌دهد؟',
        'تفاوت‌های درون‌عاملی نیمرخ من (مثلاً در اضطراب، کمال‌گرایی یا اعتماد) چگونه در انتخاب راهبرد درمانی مؤثر است؟',
        'چگونه می‌توانم محیط کار و سبک زندگی‌ام را با نیازهای واقعی این پروفایل هماهنگ‌تر کنم؟',
      ],
      clinicalSummaryLine: `NEO PI-R | N=${domainScores.N} · E=${domainScores.E} · O=${domainScores.O} · A=${domainScores.A} · C=${domainScores.C} | Valid=${!val.isInvalid}`,
    },
    scientificLimits:
      'پرسشنامه NEO PI-R ساختار صفات عادی شخصیت بزرگسالی را با دقت بالا توصیف می‌کند و به‌تنهایی ابزار تشخیص اختلالات بالینی نیست. تفسیر بالینی ۳۰ خرده‌مقیاس در کنار تاریخچه زندگی و مصاحبه تخصصی کامل می‌شود.',
  };
}
