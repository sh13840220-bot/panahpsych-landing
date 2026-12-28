import {
  IRAN_CRISIS_HOTLINES,
  type PatternInsight,
  type RecommendationItem,
  type SafetyAlert,
  type ScientificAnalysisReport,
} from './analysisTypes';
import type { ChartTone, DimensionBarItem } from './AssessmentCharts';

/* ============================================================================
   Clinical & Emotional Health Interpreters
   1. DASS-21  (Lovibond & Lovibond, 1995; Tripartite Model)
   2. GAD-7    (Spitzer et al., 2006; GAD-2 + Worry vs Tension)
   3. BDI-II   (Beck, Steer & Brown, 1996; Cognitive-Affective vs Somatic + Item 9)
   4. BAI      (Beck et al., 1988; Somatic vs Cognitive vs Panic/Fear)
   5. SCL-90-R (Derogatis, 1977/1994; GSI/PST/PSDI + 9 Dimensions + Critical Items)
   ============================================================================ */

type SeverityBand = 'normal' | 'mild' | 'moderate' | 'severe';

function mapSeverityToneToChartTone(s: SeverityBand): ChartTone {
  if (s === 'normal') return 'success';
  if (s === 'mild') return 'info';
  if (s === 'moderate') return 'warning';
  return 'error';
}

/* ----------------------------------------------------------------------------
   1. DASS-21
   ---------------------------------------------------------------------------- */
export interface Dass21Input {
  D: number;
  A: number;
  S: number;
  answers?: ReadonlyArray<number | null>;
}

function dassLevel(scale: 'D' | 'A' | 'S', score: number): { label: string; band: SeverityBand; rank: number } {
  if (scale === 'D') {
    if (score <= 9) return { label: 'طبیعی', band: 'normal', rank: 0 };
    if (score <= 13) return { label: 'خفیف', band: 'mild', rank: 1 };
    if (score <= 20) return { label: 'متوسط', band: 'moderate', rank: 2 };
    if (score <= 27) return { label: 'شدید', band: 'severe', rank: 3 };
    return { label: 'بسیار شدید', band: 'severe', rank: 4 };
  }
  if (scale === 'A') {
    if (score <= 7) return { label: 'طبیعی', band: 'normal', rank: 0 };
    if (score <= 9) return { label: 'خفیف', band: 'mild', rank: 1 };
    if (score <= 14) return { label: 'متوسط', band: 'moderate', rank: 2 };
    if (score <= 19) return { label: 'شدید', band: 'severe', rank: 3 };
    return { label: 'بسیار شدید', band: 'severe', rank: 4 };
  }
  if (score <= 14) return { label: 'طبیعی', band: 'normal', rank: 0 };
  if (score <= 18) return { label: 'خفیف', band: 'mild', rank: 1 };
  if (score <= 25) return { label: 'متوسط', band: 'moderate', rank: 2 };
  if (score <= 33) return { label: 'شدید', band: 'severe', rank: 3 };
  return { label: 'بسیار شدید', band: 'severe', rank: 4 };
}

export function analyzeDass21(input: Dass21Input): ScientificAnalysisReport {
  const D = Math.max(0, Math.min(42, Number(input?.D ?? 0)));
  const A = Math.max(0, Math.min(42, Number(input?.A ?? 0)));
  const S = Math.max(0, Math.min(42, Number(input?.S ?? 0)));
  const ans = input?.answers;

  const dInfo = dassLevel('D', D);
  const aInfo = dassLevel('A', A);
  const sInfo = dassLevel('S', S);
  const maxRank = Math.max(dInfo.rank, aInfo.rank, sInfo.rank);

  const overallBand: SeverityBand =
    maxRank === 0 ? 'normal' : maxRank === 1 ? 'mild' : maxRank === 2 ? 'moderate' : 'severe';

  // Critical item checks (0-indexed: item 10 -> idx 9 hopelessness, item 17 -> idx 16 worthlessness, item 21 -> idx 20 meaninglessness, item 15 -> idx 14 panic)
  const highHopelessness = ans ? (ans[9] ?? 0) >= 2 || (ans[20] ?? 0) >= 2 : false;
  const highPanic = ans ? (ans[14] ?? 0) >= 2 : false;

  const elevatedNames: string[] = [];
  if (dInfo.rank >= 2) elevatedNames.push('افسردگی (افت انرژی و خلق)');
  if (aInfo.rank >= 2) elevatedNames.push('اضطراب (برانگیختگی بدنی و هراس)');
  if (sInfo.rank >= 2) elevatedNames.push('استرس (تنش مزمن و بی‌قراری)');

  let headline = 'تعادل نسبی در شاخص‌های هیجانی (مدل سه‌گانه DASS-21)';
  let executiveSummary =
    'بر پایه مدل سه‌گانه هیجان (کلارک و واتسون)، نمرات شما در هر سه محور افسردگی، اضطراب و استرس در دامنه طبیعی قرار دارد. این الگو نشان می‌دهد که سیستم تنظیم هیجانی شما در شرایط فعلی توان حفظ تعادل در برابر چالش‌های روزمره را دارد.';

  if (maxRank === 1) {
    headline = 'نشانه‌های خفیف و قابل‌مدیریت در یک یا چند محور هیجانی';
    executiveSummary =
      'الگوی پاسخ‌های شما حاکی از فشار هیجانی خفیف است که هنوز به سطح مداخله‌گر شدید نرسیده، اما می‌تواند به‌عنوان یک هشدار زودهنگام برای بازنگری در استراحت، مرزبندی و مراقبت از سیستم عصبی تلقی شود.';
  } else if (maxRank >= 2) {
    headline = `الگوی غالب فشار هیجانی: تمرکز بر ${elevatedNames.join(' و ')}`;
    executiveSummary = `نتایج شما نشان می‌دهد سیستم روانی و عصبی شما در حال حاضر بار معناداری را در حوزه ${elevatedNames.join(' و ')} تجربه می‌کند. تفکیک دقیق این سه محور به شما و درمانگر کمک می‌کند به‌جای برخورد کلی، دقیقاً روی سازوکار اصلی (افت عاطفه مثبت، بیش‌برانگیختگی بدنی یا تنش مزمن) کار کنید.`;
  }

  const patternInsights: PatternInsight[] = [];

  // Tripartite interaction analysis
  if (dInfo.rank >= 2 && aInfo.rank >= 2) {
    patternInsights.push({
      title: 'هم‌زمانی افت خلق و برانگیختگی اضطرابی',
      badge: 'الگوی ترکیبی',
      tone: 'warning',
      body: 'وقتی افسردگی و اضطراب هم‌زمان بالا می‌روند، فرد هم‌زمان خستگی و بی‌انگیزگی را تجربه می‌کند و در عین حال ذهن و بدنش در حالت آماده‌باش می‌ماند. در جلسه درمان، معمولاً ابتدا آرام‌سازی سیستم عصبی و بازگرداندن ریتم خواب و فعالیت‌های کوچک در اولویت قرار می‌گیرد.',
    });
  } else if (sInfo.rank >= 2 && dInfo.rank <= 1 && aInfo.rank <= 1) {
    patternInsights.push({
      title: 'الگوی فشار و تنش مزمن بدون افت عمیق خلق',
      badge: 'استرس غالب',
      tone: 'warning',
      body: 'بالا بودن محور استرس در حالی که افسردگی و اضطراب پایین‌ترند، معمولاً نشانگر بار کاری، تعارض محیطی یا تنش انباشته (پیش‌درآمد فرسودگی) است. سیستم هشدار شما خسته شده اما ظرفیت تجربه احساسات مثبت همچنان حفظ شده است.',
    });
  } else if (dInfo.rank >= 2 && aInfo.rank <= 1) {
    patternInsights.push({
      title: 'الگوی افت عاطفه مثبت و کاهش انگیزه (Anhedonia)',
      badge: 'افسردگی غالب',
      tone: 'warning',
      body: 'در مدل DASS-21، محور افسردگی به‌طور ویژه کاهش شوق، بی‌معنایی و دشواری در شروع کارها را می‌سنجد. در این الگو، صبر کردن برای آمدن انگیزه معمولاً کارساز نیست؛ بلکه قدم‌های رفتاری بسیار کوچک و منظم به تدریج انگیزه را برمی‌گردانند.',
    });
  } else if (aInfo.rank >= 2 && dInfo.rank <= 1) {
    patternInsights.push({
      title: 'الگوی بیش‌برانگیختگی خودمختار (Autonomic Arousal)',
      badge: 'اضطراب غالب',
      tone: 'warning',
      body: 'محور اضطراب در DASS-21 بیشتر بر علائم فیزیولوژیک (تپش قلب، تنفس، لرزش) و ترس موقعیتی تمرکز دارد. آموزش تنظیم بدنی و کاهش حساسیت به علائم جسمانی نقش کلیدی در آرام‌سازی این چرخه دارد.',
    });
  } else {
    patternInsights.push({
      title: 'توازن میان عاطفه مثبت و سطح تنش',
      badge: 'الگوی پایدار',
      tone: 'success',
      body: 'نسبت میان خلق، برانگیختگی اضطرابی و تنش روزمره شما متعادل است. ثبت این نتیجه به‌عنوان «خط پایه سالم» کمک می‌کند در ماه‌های آینده تغییرات هیجانی خود را با دقت بیشتری بسنجید.',
    });
  }

  if (highHopelessness) {
    patternInsights.push({
      title: 'نشانگر احساس ناامیدی یا کاهش معنا',
      badge: 'نیازمند گفت‌وگو با درمانگر',
      tone: 'error',
      body: 'در پاسخ‌های شما به گویه‌های مرتبط با امید به آینده یا معناداری زندگی شدت بالایی ثبت شده است. مطرح کردن این احساسات در یک فضای امن با درمانگر می‌تواند فشار درونی را به‌طور معناداری سبک‌تر کند.',
    });
  }

  if (highPanic) {
    patternInsights.push({
      title: 'تجربه نزدیک به حملات هراس (Panic-like)',
      badge: 'توجه به علائم بدنی',
      tone: 'warning',
      body: 'پاسخ شما به گویه احساس نزدیکی به حمله وحشت‌زدگی بالا بوده است. یادگیری تمایز میان «واکنش طبیعی آدرنالین» و «خطر واقعی» در رویکرد CBT یکی از مؤثرترین راه‌ها برای مهار این تجربه است.',
    });
  }

  let safetyAlert: SafetyAlert | undefined;
  if (dInfo.rank === 4 || (dInfo.rank >= 3 && highHopelessness)) {
    safetyAlert = {
      level: 'elevated',
      title: 'پیشنهاد حمایت تخصصی در اولویت',
      message:
        'شدت نشانه‌های ثبت‌شده در محور افسردگی و ناامیدی نشان می‌دهد که در این دوره فشار سنگینی را به تنهایی تحمل می‌کنید. در کنار رزرو جلسه تخصصی با درمانگر پناه، اگر احساس می‌کنید تحمل این فشار دشوار شده است، تماس با خطوط حمایت روان‌شناختی زیر می‌تواند پشتیبان فوری شما باشد.',
      hotlines: IRAN_CRISIS_HOTLINES,
    };
  }

  const recommendations: RecommendationItem[] = [];
  if (maxRank >= 3) {
    recommendations.push({
      title: 'بررسی تخصصی کارنامه در جلسه ارزیابی با درمانگر',
      category: 'نیاز به مراجعه به متخصص',
      modality: 'مصاحبه بالینی و برنامه‌ریزی درمان',
      iconKey: 'stethoscope',
      description:
        'نمرات در محدوده شدید نیازمند ارزیابی دقیق‌تر (مدت علائم، کیفیت خواب، ریشه‌های محیطی) در جلسه با روان‌شناس هستند تا برنامه مداخله متناسب با شرایط شما طراحی شود.',
      isHighPriority: true,
    });
  }
  if (dInfo.rank >= 1) {
    recommendations.push({
      title: 'فعال‌سازی رفتاری خرد پیش از بازگشت انگیزه',
      category: 'فعالیت‌های روزانه',
      modality: 'فعال‌سازی رفتاری (BA)',
      iconKey: 'calendar',
      description:
        'در افت خلق، انگیزه معمولاً پس از اقدام می‌آید نه قبل از آن. روزانه یک کار کوچک ۵ تا ۱۰ دقیقه‌ای با حس تسلط یا لذت ملایم انتخاب و بدون کمال‌گرایی اجرا کنید.',
    });
  }
  if (aInfo.rank >= 1) {
    recommendations.push({
      title: 'آرام‌سازی سیستم عصبی خودمختار و زمین‌گیری حسی',
      category: 'تنظیم هیجان',
      modality: 'تنظیم بدنی و CBT اضطراب',
      iconKey: 'wind',
      description:
        'هنگام تپش قلب یا تنش ناگهانی، بازدم را طولانی‌تر از دم نگه دارید (۴ ثانیه دم، ۶ تا ۸ ثانیه بازدم) تا عصب واگ پیام امنیت را به بدن مخابره کند.',
    });
  }
  if (sInfo.rank >= 1) {
    recommendations.push({
      title: 'تخلیه بار شناختی و ایجاد بازه‌های بازیابی بدون محرک',
      category: 'خودمراقبتی',
      modality: 'مدیریت استرس مبتنی بر ذهن‌آگاهی',
      iconKey: 'leaf',
      description:
        'بخش بزرگی از استرس ناشی از وظایف باز در حافظه کاری است. فهرست کارها را به حداکثر ۳ اولویت روزانه محدود کنید و روزانه ۱۵ دقیقه بدون صفحه‌نمایش به سیستم عصبی استراحت دهید.',
    });
  }
  if (recommendations.length < 3) {
    recommendations.push(
      {
        title: 'حفظ بهداشت خواب و ریتم شبانه‌روزی پایدار',
        category: 'سبک زندگی',
        modality: 'پزشکی رفتاری و سلامت روان',
        iconKey: 'heart',
        description:
          'ساعت بیداری ثابت، دریافت نور طبیعی صبحگاهی و کاهش مصرف کافئین بعد از عصر از قوی‌ترین عوامل محافظ در برابر نوسان خلق و اضطراب هستند.',
      },
      {
        title: 'پایش ماهانه هیجانات در دوره‌های پرتنش',
        category: 'رشد فردی',
        modality: 'خودپایشگری علمی',
        iconKey: 'compass',
        description:
          'تکرار این آزمون در فواصل یک تا دو ماهه کمک می‌کند روند تغییرات هیجانی خود را پیش از انباشت فشار مشاهده کنید.',
      },
    );
  }

  // Match exercise to highest scale
  const dominantScale =
    dInfo.rank >= aInfo.rank && dInfo.rank >= sInfo.rank && dInfo.rank >= 2
      ? 'D'
      : aInfo.rank >= sInfo.rank && aInfo.rank >= 2
        ? 'A'
        : 'S';

  const exercise =
    dominantScale === 'D'
      ? {
          title: 'جدول فعال‌سازی رفتاری خرد (قانون پنج دقیقه)',
          modality: 'فعال‌سازی رفتاری (Behavioral Activation)',
          duration: '۵ تا ۱۰ دقیقه در روز',
          rationale:
            'پژوهش‌های بالینی نشان می‌دهد فعالیت‌های کوچک و قابل‌انجام چرخه انزوا و افت انرژی را مؤثرتر از انتظار برای حس‌وحال بهتر می‌شکنند.',
          steps: [
            'یک فعالیت ساده و مشخص انتخاب کنید (مثلاً ۱۰ دقیقه قدم زدن در نور روز، مرتب کردن یک کشو یا تماس کوتاه با یک دوست امن).',
            'پیش از شروع، سطح انرژی و خلق خود را از ۰ تا ۱۰ یادداشت کنید.',
            'فقط به مدت ۵ دقیقه شروع کنید؛ پس از ۵ دقیقه آزادید ادامه دهید یا متوقف شوید.',
            'در پایان دوباره سطح خلق را از ۰ تا ۱۰ ثبت کنید تا مغز رابطه میان اقدام و تغییر ملایم خلق را تجربه کند.',
          ],
        }
      : dominantScale === 'A'
        ? {
            title: 'بازدم ممتد و زمین‌گیری پنج‌حسی (۵-۴-۳-۲-۱)',
            modality: 'تنظیم سیستم عصبی و CBT',
            duration: '۴ دقیقه',
            rationale:
              'این تمرین توجه را از پیش‌بینی‌های تهدیدآمیز ذهنی به داده‌های واقعی و امن محیط پیرامون برمی‌گرداند و برانگیختگی سمپاتیک را کاهش می‌دهد.',
            steps: [
              'کف هر دو پا را محکم روی زمین بگذارید و سه چرخه تنفس با دم ۴ ثانیه‌ای و بازدم ۶ ثانیه‌ای انجام دهید.',
              '۵ جزئیات بصری آرام در اتاق نام ببرید.',
              '۴ حس لمسی واقعی (بافت لباس، دمای هوا، تکیه‌گاه صندلی) را احساس کنید.',
              '۳ صدای محیط، ۲ رایحه و ۱ حس بدنی خنثی یا آرام را مشاهده کنید.',
            ],
          }
        : {
            title: 'آرام‌سازی پیش‌رونده عضلانی و تخلیه فکری شبانه',
            modality: 'تن‌آرامی جاکوبسن (PMR)',
            duration: '۷ دقیقه پیش از خواب',
            rationale:
              'تنش مزمن به‌صورت انقباض ناخودآگاه در فک، شانه‌ها و گردن ذخیره می‌شود؛ انقباض آگاهانه و رهاسازی کامل، پیام آرامش فیزیولوژیک می‌فرستد.',
            steps: [
              'شانه‌ها را ۵ ثانیه آرام به سمت گوش‌ها بالا بکشید و سپس با یک بازدم طولانی کاملاً رها کنید.',
              'دندان‌ها را از هم فاصله دهید و عضلات فک و پیشانی را به مدت ۱۰ ثانیه نرم نگه دارید.',
              'نگرانی‌ها و کارهای فردا را در ۳ خط روی کاغذ بنویسید تا ذهن مجبور به مرور مداوم آن‌ها در شب نباشد.',
            ],
          };

  const strengths: string[] = [];
  if (dInfo.rank <= 1) strengths.push('حفظ ظرفیت تجربه انگیزه و عاطفه مثبت در محور افسردگی');
  if (aInfo.rank <= 1) strengths.push('ثبات نسبی سیستم عصبی در برابر علائم حاد بدنی اضطراب');
  if (sInfo.rank <= 1) strengths.push('توانایی مناسب در مهار تنش و تحریک‌پذیری روزمره');
  strengths.push('خودآگاهی فعال و اقدام برای پایش علمی وضعیت هیجانی');

  const attentionAreas: string[] = [];
  if (dInfo.rank >= 2) attentionAreas.push(`محور افسردگی در سطح ${dInfo.label} (نمره ${D} از ۴۲)`);
  if (aInfo.rank >= 2) attentionAreas.push(`محور اضطراب در سطح ${aInfo.label} (نمره ${A} از ۴۲)`);
  if (sInfo.rank >= 2) attentionAreas.push(`محور استرس در سطح ${sInfo.label} (نمره ${S} از ۴۲)`);
  if (attentionAreas.length === 0) attentionAreas.push('حفظ تعادل فعلی و پیشگیری از فرسودگی در دوره‌های پرفشار');

  const dimensionBars: DimensionBarItem[] = [
    {
      label: 'افسردگی (Depression)',
      value: D,
      max: 42,
      displayValue: `${D} از ۴۲`,
      levelLabel: dInfo.label,
      tone: mapSeverityToneToChartTone(dInfo.band),
      cutoffPct: Math.round((14 / 42) * 100),
      description: 'افت عاطفه مثبت، کاهش شوق، دلسردی و کاهش انگیزه اجرایی',
    },
    {
      label: 'اضطراب (Anxiety)',
      value: A,
      max: 42,
      displayValue: `${A} از ۴۲`,
      levelLabel: aInfo.label,
      tone: mapSeverityToneToChartTone(aInfo.band),
      cutoffPct: Math.round((10 / 42) * 100),
      description: 'برانگیختگی بدنی خودمختار، تپش قلب، تنفس و احساس هراس',
    },
    {
      label: 'استرس (Stress)',
      value: S,
      max: 42,
      displayValue: `${S} از ۴۲`,
      levelLabel: sInfo.label,
      tone: mapSeverityToneToChartTone(sInfo.band),
      cutoffPct: Math.round((19 / 42) * 100),
      description: 'تنش عصبی مداوم، بی‌قراری، زودرنجی و دشواری در آرام گرفتن',
    },
  ];

  return {
    testId: 'DASS21',
    testTitleFa: 'مقیاس‌های افسردگی، اضطراب و استرس (DASS-21)',
    instrumentCitation: 'Lovibond & Lovibond (1995) — مدل سه‌گانه کلارک و واتسون',
    timeframeNote: 'بازه سنجش: وضعیت هیجانی اخیر شما',
    scopeKind: 'clinical_screening',
    safetyAlert,
    headline,
    severityTone: overallBand,
    severityLabel:
      overallBand === 'normal'
        ? 'متعادل و طبیعی'
        : overallBand === 'mild'
          ? 'فشار خفیف'
          : overallBand === 'moderate'
            ? 'فشار متوسط (نیازمند توجه)'
            : 'فشار بالا (اولویت ارزیابی تخصصی)',
    executiveSummary,
    patternTitle: 'تحلیل الگوی سه‌گانه و تعامل ابعاد هیجانی',
    patternInsights,
    dimensionBarsTitle: 'نیمرخ تفکیکی سه محور (خط عمودی: آستانه سطح متوسط)',
    dimensionBars,
    radarTitle: 'توازن سه‌بعدی DASS-21',
    radarAxes: [
      { label: 'افسردگی', shortLabel: 'افسردگی', value: D, max: 42 },
      { label: 'اضطراب', shortLabel: 'اضطراب', value: A, max: 42 },
      { label: 'استرس', shortLabel: 'استرس', value: S, max: 42 },
    ],
    strengths,
    attentionAreas,
    recommendations,
    exercise,
    therapistBrief: {
      readinessLevel:
        maxRank >= 3
          ? 'priority_clinical_review'
          : maxRank >= 2
            ? 'recommended_consultation'
            : 'routine_self_knowledge',
      readinessLabel:
        maxRank >= 3
          ? 'اولویت بالا برای بررسی با درمانگر'
          : maxRank >= 2
            ? 'پیشنهاد گفت‌وگو در جلسه مشاوره'
            : 'پایه مناسب برای خودشناسی در جلسه',
      whatThisTellsTherapist:
        'این کارنامه به‌صورت خودکار در پرونده شما ثبت شده و به درمانگر کمک می‌کند بدون صرف وقت طولانی، تفکیک اولیه میان افت خلق، اضطراب بدنی و استرس محیطی شما را مشاهده کند.',
      suggestedSessionQuestions: [
        'از میان این سه محور (خلق، اضطراب، استرس)، کدام‌یک زودتر شروع شده و دیگری را تشدید کرده است؟',
        'در دو هفته گذشته چه موقعیت‌ها یا فشارهایی بیشترین اثر را بر بالا رفتن تنش من داشته‌اند؟',
        'کدام مهارت کوتاه‌مدت برای کاهش فشار فعلی و کدام مسیر بلندمدت برای پیشگیری از بازگشت آن مناسب‌تر است؟',
      ],
      clinicalSummaryLine: `DASS-21 | D=${D} (${dInfo.label}) · A=${A} (${aInfo.label}) · S=${S} (${sInfo.label})`,
    },
    scientificLimits:
      'آزمون DASS-21 یک ابزار غربالگری خودگزارشی معتبر برای سنجش شدت حالات هیجانی اخیر است و به‌تنهایی معیار تشخیص بالینی اختلالات روانی نیست. تشخیص دقیق تنها از طریق مصاحبه بالینی توسط روان‌شناس یا روان‌پزشک انجام می‌شود.',
  };
}

/* ----------------------------------------------------------------------------
   2. GAD-7
   ---------------------------------------------------------------------------- */
export interface Gad7Input {
  score: number;
  answers?: ReadonlyArray<number | null>;
}

export function analyzeGad7(input: Gad7Input): ScientificAnalysisReport {
  const score = Math.max(0, Math.min(21, Number(input?.score ?? 0)));
  const ans = input?.answers;

  const band: SeverityBand =
    score <= 4 ? 'normal' : score <= 9 ? 'mild' : score <= 14 ? 'moderate' : 'severe';
  const severityLabel =
    score <= 4 ? 'حداقلی / طبیعی' : score <= 9 ? 'اضطراب خفیف' : score <= 14 ? 'اضطراب متوسط' : 'اضطراب شدید';

  // GAD-2 (items 1 & 2 -> indices 0, 1) and Cognitive Worry (1,2,3,7) vs Somatic-Tension (4,5,6)
  const hasItems = Boolean(ans && ans.length >= 7 && ans.every((v) => v !== null && v !== undefined));
  const gad2Score = hasItems ? (ans![0] ?? 0) + (ans![1] ?? 0) : null;
  const worryScore = hasItems ? (ans![0] ?? 0) + (ans![1] ?? 0) + (ans![2] ?? 0) + (ans![6] ?? 0) : null;
  const tensionScore = hasItems ? (ans![3] ?? 0) + (ans![4] ?? 0) + (ans![5] ?? 0) : null;

  const headline =
    band === 'normal'
      ? 'آرامش نسبی ذهن و سطح طبیعی نگرانی روزمره'
      : band === 'mild'
        ? 'سطح خفیف نگرانی و تنش عصبی (مناسب برای پیشگیری زودهنگام)'
        : band === 'moderate'
          ? 'عبور از آستانه غربالگری بالینی GAD-7 (نیاز به بررسی ساختارمند)'
          : 'برانگیختگی بالای سیستم اضطراب و نگرانی مداوم (اولویت ارزیابی تخصصی)';

  const executiveSummary =
    band === 'normal'
      ? 'نمره شما پایین‌تر از آستانه غربالگری اضطراب فراگیر است. تجربه نگرانی‌های مقطعی در زندگی طبیعی است و پاسخ‌های شما نشان می‌دهد ذهن‌تان توان بازگشت به آرامش را دارد.'
      : band === 'mild'
        ? 'نمره شما نشانگر اضطراب خفیف است. در این سطح ممکن است ذهن گاهی درگیر سناریوهای «اگر چنین شود چه؟» گردد یا در آرام گرفتن دچار افت مقطعی شود، اما با مهارت‌های شناختی و تنظیم تنش کاملاً قابل مدیریت است.'
        : band === 'moderate'
          ? 'در پژوهش‌های استاندارد اسپیتزر و همکاران (۲۰۰۶)، نمره ۱۰ به بالا نقطه برش بالینی معتبر برای بررسی دقیق‌تر اضطراب فراگیر است. این نمره به معنای تشخیص قطعی نیست، اما نشان می‌دهد سیستم هشدار ذهن شما بخش زیادی از انرژی روزانه را مصرف می‌کند و گفت‌وگو با درمانگر بسیار کمک‌کننده است.'
          : 'نمره شما نشان‌دهنده شدت بالای نگرانی فراگیر و تنش مداوم طی دو هفته گذشته است. چنین سطحی می‌تواند خواب، تمرکز و آرامش بدنی را تحت فشار قرار دهد؛ همراهی تخصصی یک درمانگر در کنار مهارت‌های آرام‌سازی می‌تواند این چرخه را به‌طور مؤثری بشکند.';

  const patternInsights: PatternInsight[] = [];

  if (gad2Score !== null) {
    patternInsights.push({
      title: `شاخص هسته‌ای نگرانی (GAD-2): ${gad2Score} از ۶`,
      badge: gad2Score >= 3 ? 'هسته نگرانی فعال' : 'در محدوده پایین',
      tone: gad2Score >= 3 ? 'warning' : 'success',
      body:
        gad2Score >= 3
          ? 'دو سؤال نخست آزمون (دلشوره و دشواری در متوقف کردن نگرانی) شاخص فوق‌کوتاه GAD-2 را می‌سازند. نمره ۳ به بالا نشان می‌دهد ذهن در چرخه تکرارشونده «نگرانی درباره نگرانی» گیر می‌افتد و تمرین مهار نشخوار (مانند زمان مشخص نگرانی) برای شما کلیدی است.'
          : 'دو گویه هسته‌ای GAD-2 (احساس دلشوره و کنترل‌پذیری نگرانی) پایین‌تر از آستانه ۳ قرار دارند که نشانه حفظ توان کنترل نسبی بر جریان افکار است.',
    });
  }

  if (worryScore !== null && tensionScore !== null) {
    const worryPct = Math.round((worryScore / 12) * 100);
    const tensionPct = Math.round((tensionScore / 9) * 100);
    const dominant =
      worryPct - tensionPct >= 15
        ? 'شناختی و فکری (چرخه نگرانی)'
        : tensionPct - worryPct >= 15
          ? 'بدنی و تنشی (بی‌قراری و زودرنجی)'
          : 'متعادل میان نگرانی ذهنی و تنش بدنی';

    patternInsights.push({
      title: `الگوی غالب بروز اضطراب: ${dominant}`,
      badge: `ذهنی ${worryPct}٪ · بدنی ${tensionPct}٪`,
      tone: score >= 10 ? 'warning' : 'info',
      body:
        worryPct - tensionPct >= 15
          ? 'بخش عمده نمره شما از افکار نگران‌کننده و پیش‌بینی اتفاقات ناگوار می‌آید. تکنیک‌های شناختی (جداسازی نگرانی قابل‌حل از غیرقابل‌حل و تحمل عدم قطعیت) اثرگذاری بالاتری برای این الگو دارند.'
          : tensionPct - worryPct >= 15
            ? 'اضطراب شما بیش از افکار، خود را به شکل ناتوانی در آرام گرفتن، بی‌قراری و زودرنجی نشان می‌دهد. آزادسازی عضلانی، کاهش محرک‌ها و استراحت سیستم عصبی نقطه شروع بهتری هستند.'
            : 'نگرانی ذهنی و تنش بدنی به شکل هم‌زمان در تجربه شما حضور دارند؛ بنابراین ترکیب تمرین‌های بدنی (تنفس و تن‌آرامی) با اصلاح الگوی نگرانی بیشترین اثربخشی را خواهد داشت.',
    });
  } else {
    patternInsights.push({
      title: 'معنای آستانه علمی نمره ۱۰ در GAD-7',
      badge: 'نقطه برش استاندارد',
      tone: score >= 10 ? 'warning' : 'info',
      body: 'مطالعات اعتباریابی نشان داده‌اند نمره ۱۰ و بالاتر حساسیت ۸۹ درصدی برای شناسایی نیاز به ارزیابی بالینی اضطراب فراگیر دارد. این شاخص راهنمای ارزشمندی برای شروع گفت‌وگو با روان‌شناس است.',
    });
  }

  const recommendations: RecommendationItem[] = [];
  if (score >= 10) {
    recommendations.push({
      title: 'ارزیابی بالینی چرخه اضطراب با درمانگر شناختی-رفتاری',
      category: 'نیاز به مراجعه به متخصص',
      modality: 'رویکرد CBT و ACT',
      iconKey: 'stethoscope',
      description:
        'درمان شناختی-رفتاری (CBT) و رویکرد پذیرش و تعهد (ACT) خط اول شواهد علمی برای کاهش پایدار اضطراب فراگیر و افزایش تحمل عدم قطعیت هستند.',
      isHighPriority: true,
    });
  }
  recommendations.push(
    {
      title: 'تفکیک «نگرانی عملی» از «نگرانی فرضی»',
      category: 'اصلاح شناختی',
      modality: 'درمان شناختی-رفتاری (CBT)',
      iconKey: 'lightbulb',
      description:
        'هر نگرانی را با این پرسش بسنجید: «آیا همین امروز گام مشخصی برایش وجود دارد؟» اگر بله، گام اول را زمان‌بندی کنید؛ اگر نه، آن را به عنوان فکر فرضی برچسب بزنید و رها کنید.',
    },
    {
      title: 'تکنیک زمان‌بندی نگرانی (Scheduled Worry Time)',
      category: 'تنظیم هیجان',
      modality: 'درمان فراشناختی (MCT)',
      iconKey: 'calendar',
      description:
        'روزانه ۱۵ دقیقه مشخص (نه نزدیک خواب) را به مرور نگرانی‌ها اختصاص دهید. هر فکر نگران‌کننده در طول روز را یادداشت و به آن بازه موکول کنید تا ذهن از آماده‌باش ۲۴ ساعته خارج شود.',
    },
    {
      title: 'کاهش محرک‌های فیزیولوژیک تشدیدکننده اضطراب',
      category: 'سبک زندگی',
      modality: 'تنظیم سیستم عصبی',
      iconKey: 'leaf',
      description:
        'کاهش کافئین (به‌ویژه پس از ساعت ۱۴)، محدود کردن مصرف اخبار اضطراب‌زا در شب و تحرک هوازی ملایم به‌طور مستقیم برانگیختگی پایه سیستم عصبی را پایین می‌آورند.',
    },
  );

  const dimensionBars: DimensionBarItem[] | undefined =
    worryScore !== null && tensionScore !== null
      ? [
          {
            label: 'نگرانی شناختی و ترس (گویه‌های ۱، ۲، ۳، ۷)',
            value: worryScore,
            max: 12,
            displayValue: `${worryScore} از ۱۲`,
            levelLabel: worryScore >= 8 ? 'بالا' : worryScore >= 4 ? 'متوسط' : 'پایین',
            tone: worryScore >= 8 ? 'error' : worryScore >= 4 ? 'warning' : 'success',
            description: 'دلشوره، دشواری در توقف نگرانی، نگرانی درباره موضوعات متنوع و ترس از اتفاق بد',
          },
          {
            label: 'تنش بدنی و تحریک‌پذیری (گویه‌های ۴، ۵، ۶)',
            value: tensionScore,
            max: 9,
            displayValue: `${tensionScore} از ۹`,
            levelLabel: tensionScore >= 6 ? 'بالا' : tensionScore >= 3 ? 'متوسط' : 'پایین',
            tone: tensionScore >= 6 ? 'error' : tensionScore >= 3 ? 'warning' : 'success',
            description: 'دشواری در آرام گرفتن، بی‌قراری حرکتی و زودرنجی',
          },
        ]
      : undefined;

  return {
    testId: 'GAD7',
    testTitleFa: 'مقیاس غربالگری اضطراب فراگیر (GAD-7)',
    instrumentCitation: 'Spitzer, Kroenke, Williams, & Löwe (2006) — GAD-7',
    timeframeNote: 'بازه سنجش: دو هفته گذشته',
    scopeKind: 'clinical_screening',
    safetyAlert:
      score >= 15
        ? {
            level: 'elevated',
            title: 'شدت بالای اضطراب نیازمند همراهی تخصصی',
            message:
              'قرار گرفتن نمره در محدوده شدید نشان می‌دهد فشار اضطرابی شما قابل‌توجه است. گفت‌وگو با روان‌شناس پناه و در صورت نیاز ارزیابی پزشکی می‌تواند مسیر آرامش را بسیار هموارتر کند.',
            hotlines: IRAN_CRISIS_HOTLINES,
          }
        : undefined,
    headline,
    severityTone: band,
    severityLabel,
    executiveSummary,
    patternTitle: 'تحلیل الگوی نگرانی و شاخص‌های فرعی GAD-7',
    patternInsights,
    spectrum: {
      label: 'موقعیت نمره شما روی طیف استاندارد GAD-7',
      value: score,
      min: 0,
      max: 21,
      bands: [
        { from: 0, to: 4, label: 'حداقلی', tone: 'success' },
        { from: 5, to: 9, label: 'خفیف', tone: 'info' },
        { from: 10, to: 14, label: 'متوسط', tone: 'warning' },
        { from: 15, to: 21, label: 'شدید', tone: 'error' },
      ],
    },
    dimensionBarsTitle: dimensionBars ? 'تفکیک دو خوشه اصلی اضطراب فراگیر' : undefined,
    dimensionBars,
    strengths: [
      score <= 9
        ? 'حفظ عملکرد روزانه و کنترل‌پذیری نسبی نگرانی‌ها در سطح فعلی'
        : 'تشخیص آگاهانه علائم و ثبت دقیق آن برای شروع مدیریت هدفمند',
      'آمادگی برای پایش علمی و گفت‌وگو درباره ریشه‌های اضطراب',
    ],
    attentionAreas:
      score >= 10
        ? [
            `عبور نمره (${score} از ۲۱) از نقطه برش غربالگری ۱۰`,
            'پایش اثر اضطراب بر کیفیت خواب، تمرکز و خستگی روزانه',
          ]
        : ['پیشگیری از تبدیل نگرانی‌های روزمره به چرخه نشخوار شبانه'],
    recommendations,
    exercise: {
      title: 'تکنیک «قفسه نگرانی» و بازگشت به زمان حال',
      modality: 'درمان شناختی-رفتاری و ذهن‌آگاهی',
      duration: '۵ دقیقه',
      rationale:
        'وقتی نگرانی به جای تکرار در ذهن روی کاغذ منتقل و دسته‌بندی می‌شود، مغز آن را «ثبت‌شده» تلقی کرده و شدت هشدار کاهش می‌یابد.',
      steps: [
        'نگرانی اصلی همین لحظه را در یک جمله کوتاه روی کاغذ بنویسید.',
        'مشخص کنید: آیا این موضوع مربوط به یک مسئله واقعی امروز است یا یک احتمال فرضی در آینده؟',
        'اگر واقعی است، تنها یک اقدام ۵ دقیقه‌ای بنویسید؛ اگر فرضی است، جمله «این فقط یک پیش‌بینی ذهنی است، نه یک واقعیت قطعی» را کنار آن ثبت کنید.',
        'سه نفس عمیق با بازدم طولانی‌تر از دم بکشید و توجه را به کاری که اکنون در دست دارید برگردانید.',
      ],
    },
    therapistBrief: {
      readinessLevel:
        score >= 15
          ? 'priority_clinical_review'
          : score >= 10
            ? 'recommended_consultation'
            : 'routine_self_knowledge',
      readinessLabel:
        score >= 15
          ? 'اولویت بالا برای ارزیابی تخصصی'
          : score >= 10
            ? 'پیشنهاد گفت‌وگو با درمانگر'
            : 'مناسب برای ثبت خط پایه در پرونده',
      whatThisTellsTherapist:
        'این نتیجه علاوه بر نمره کل GAD-7، تفکیک نگرانی شناختی از تنش بدنی و وضعیت شاخص GAD-2 را روشن می‌کند تا درمانگر در جلسه اول سریع‌تر به محور اصلی برسد.',
      suggestedSessionQuestions: [
        'چه موضوعاتی در ذهن من بیش از همه چرخه «اگر اتفاق بدی بیفتد چه؟» را فعال می‌کنند؟',
        'وقتی با عدم قطعیت روبه‌رو می‌شوم، چه رفتارهای اطمینان‌طلبانه‌ای موقتاً آرامم می‌کنند اما اضطراب را طولانی‌تر می‌کنند؟',
        'چطور می‌توانیم الگوی خواب و آرام‌سازی بدنی را کنار کار شناختی تنظیم کنیم؟',
      ],
      clinicalSummaryLine: `GAD-7 | Score=${score}/21 (${severityLabel})${gad2Score !== null ? ` · GAD-2=${gad2Score}/6` : ''}`,
    },
    scientificLimits:
      'GAD-7 ابزار غربالگری استاندارد برای سنجش شدت علائم اضطراب در دو هفته اخیر است. نمره بالا به معنای تشخیص قطعی اختلال اضطراب فراگیر نیست و ممکن است تحت تأثیر استرس‌های حاد محیطی یا عوامل جسمی (مانند تیروئید یا کم‌خوابی) نیز افزایش یابد.',
  };
}

/* ----------------------------------------------------------------------------
   3. BDI-II (Beck Depression Inventory - Second Edition)
   ---------------------------------------------------------------------------- */
export interface Bdi2Input {
  score: number;
  answers?: ReadonlyArray<number | null>;
}

const BDI2_COGNITIVE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13]; // 13 items (max 39)
const BDI2_SOMATIC_INDICES = [10, 14, 15, 16, 17, 18, 19, 20]; // 8 items (max 24)

const BDI2_SYMPTOM_LABELS: Record<number, string> = {
  0: 'غمگینی',
  1: 'ناامیدی نسبت به آینده',
  2: 'احساس شکست',
  3: 'کاهش لذت و رضایت (آنهدونیا)',
  4: 'احساس گناه',
  6: 'نارضایتی از خود',
  7: 'خودسرزنشی',
  10: 'تحریک‌پذیری و بی‌حوصلگی',
  11: 'افت علاقه به فعالیت‌ها و روابط',
  12: 'دشواری در تصمیم‌گیری',
  14: 'افت انرژی',
  15: 'تغییر الگوی خواب',
  16: 'خستگی زودرس',
  17: 'تغییر اشتها',
  18: 'افت تمرکز',
  20: 'تأثیر بر عملکرد روزمره',
};

export function analyzeBdi2(input: Bdi2Input): ScientificAnalysisReport {
  const score = Math.max(0, Math.min(63, Number(input?.score ?? 0)));
  const ans = input?.answers;
  const hasItems = Boolean(ans && ans.length >= 21 && ans.every((v) => v !== null && v !== undefined));

  const band: SeverityBand =
    score <= 13 ? 'normal' : score <= 19 ? 'mild' : score <= 28 ? 'moderate' : 'severe';
  const severityLabel =
    score <= 13 ? 'حداقلی / طبیعی' : score <= 19 ? 'افسردگی خفیف' : score <= 28 ? 'افسردگی متوسط' : 'افسردگی شدید';

  const item9Score = hasItems ? (ans![8] ?? 0) : 0;
  const cognitiveScore = hasItems
    ? BDI2_COGNITIVE_INDICES.reduce((s, idx) => s + (ans![idx] ?? 0), 0)
    : null;
  const somaticScore = hasItems
    ? BDI2_SOMATIC_INDICES.reduce((s, idx) => s + (ans![idx] ?? 0), 0)
    : null;

  const topSymptoms: string[] = [];
  if (hasItems) {
    Object.entries(BDI2_SYMPTOM_LABELS)
      .map(([idx, label]) => ({ label, val: ans![Number(idx)] ?? 0 }))
      .filter((x) => x.val >= 2)
      .sort((a, b) => b.val - a.val)
      .slice(0, 4)
      .forEach((x) => topSymptoms.push(x.label));
  }

  let safetyAlert: SafetyAlert | undefined;
  if (item9Score >= 1) {
    safetyAlert = {
      level: item9Score >= 2 ? 'urgent' : 'elevated',
      title:
        item9Score >= 2
          ? 'نیاز فوری به حمایت و حفظ ایمنی شما'
          : 'توجه مهم به پاسخ گویه افکار آسیب به خود',
      message:
        item9Score >= 2
          ? 'پاسخ شما به گویه ۹ نشان می‌دهد که افکار جدی مرتبط با آسیب به خود یا پایان دادن به زندگی داشته‌اید. شما مجبور نیستید این درد را به تنهایی تحمل کنید. لطفاً همین امروز با یک متخصص، یکی از نزدیکان قابل اعتماد یا خطوط حمایت زیر تماس بگیرید.'
          : 'پاسخ شما نشان می‌دهد گهگاه افکاری درباره آسیب به خود به ذهن‌تان خطور کرده است. حتی اگر قصدی برای عملی کردن آن ندارید، مطرح کردن این افکار در فضای امن جلسه با درمانگر بسیار مهم و کمک‌کننده است.',
      hotlines: IRAN_CRISIS_HOTLINES,
    };
  } else if (score >= 29) {
    safetyAlert = {
      level: 'elevated',
      title: 'توصیه جدی به دریافت همراهی تخصصی',
      message:
        'نمره شما در محدوده نشانه‌های شدید قرار دارد. در این سطح، همراهی منظم با روان‌شناس بالینی (و در صورت صلاحدید، ارزیابی روان‌پزشکی) مؤثرترین مسیر علمی برای بازگشت تدریجی انرژی و آرامش است.',
      hotlines: IRAN_CRISIS_HOTLINES,
    };
  }

  const headline =
    band === 'normal'
      ? 'وضعیت خلقی متعادل در دو هفته گذشته'
      : band === 'mild'
        ? 'نشانه‌های خفیف افت خلق و کاهش انرژی'
        : band === 'moderate'
          ? 'نشانه‌های متوسط افسردگی با اثر محسوس بر ذهن یا بدن'
          : 'نشانه‌های شدید افسردگی — اولویت بالا برای همراهی تخصصی';

  const executiveSummary =
    band === 'normal'
      ? 'نمره کل شما در دامنه حداقلی و طبیعی پرسشنامه بک (BDI-II) قرار دارد. نوسانات خفیف خلق در واکنش به رویدادهای زندگی کاملاً انسانی است و پاسخ‌های شما نشانگر پایداری نسبی انرژی و انگیزه است.'
      : band === 'mild'
        ? 'نتایج شما بیانگر نشانه‌های خفیف افت خلق است. این حالت ممکن است با خستگی زودتر از معمول، کاهش لذت یا خودانتقادی ملایم همراه باشد و در همین مرحله با اصلاح سبک زندگی و مداخلات کوتاه‌مدت پاسخ بسیار خوبی می‌دهد.'
        : band === 'moderate'
          ? 'نمره شما در محدوده متوسط قرار دارد؛ به این معنا که نشانه‌های افسردگی (اعم از افکار منفی خودکار یا علائم بدنی مثل خواب و خستگی) احتمالاً بخش قابل توجهی از انرژی و رضایت روزمره شما را کاهش داده‌اند. همراهی با روان‌شناس در این مرحله بسیار توصیه می‌شود.'
          : 'نمره شما نشان‌دهنده شدت بالای نشانه‌های افسردگی در دو هفته اخیر است. تجربه سنگینی روانی، کاهش توان روزمره یا دلسردی در این سطح یک وضعیت قابل‌درمان است و دریافت حمایت تخصصی منظم می‌تواند نقطه عطف بهبود شما باشد.';

  const patternInsights: PatternInsight[] = [];

  if (cognitiveScore !== null && somaticScore !== null) {
    const cogPct = Math.round((cognitiveScore / 39) * 100);
    const somPct = Math.round((somaticScore / 24) * 100);
    const dominance =
      somPct - cogPct >= 14
        ? 'غلبه علائم جسمانی-زیستی (خواب، انرژی، خستگی، تمرکز)'
        : cogPct - somPct >= 14
          ? 'غلبه علائم شناختی-عاطفی (غم، خودانتقادی، کاهش لذت)'
          : 'توزیع هم‌زمان علائم شناختی-عاطفی و جسمانی-زیستی';

    patternInsights.push({
      title: `ساختار دوعاملی بک (BDI-II): ${dominance}`,
      badge: `شناختی ${cogPct}٪ · جسمانی ${somPct}٪`,
      tone: mapSeverityToneToChartTone(band),
      body:
        somPct - cogPct >= 14
          ? 'سهم علائم بدنی و زیستی (مانند اختلال خواب، خستگی و افت انرژی) در پروفایل شما برجسته‌تر است. در کنار روان‌درمانی، بررسی عوامل جسمی هم‌پوشان (کمبود ویتامین D، آهن، تیروئید و کیفیت خواب) توسط پزشک نیز می‌تواند بسیار راهگشا باشد.'
          : cogPct - somPct >= 14
            ? 'بار اصلی علائم شما در حوزه شناختی و عاطفی (مانند خودسرزنشی، احساس شکست یا کاهش لذت) متمرکز است. رویکردهای شناختی-رفتاری (CBT) و درمان مبتنی بر شفقت به خود (CFT) دقیقاً این لایه را هدف قرار می‌دهند.'
            : 'هر دو بُعد شناختی-عاطفی و جسمانی-زیستی به شکل هم‌سو در نتیجه شما نقش داشته‌اند؛ بنابراین برنامه ترکیبی شامل تنظیم خواب و فعالیت تدریجی در کنار بازسازی افکار منفی بیشترین اثربخشی را خواهد داشت.',
    });
  }

  if (topSymptoms.length > 0) {
    patternInsights.push({
      title: 'برجسته‌ترین نشانه‌های گزارش‌شده در دو هفته اخیر',
      badge: `${topSymptoms.length} محور کلیدی`,
      tone: band === 'severe' ? 'error' : 'warning',
      body: `مواردی که بیشترین شدت را در پاسخ‌های شما داشته‌اند عبارت‌اند از: ${topSymptoms.join('، ')}. طرح مستقیم همین موارد در ابتدای جلسه با درمانگر، مسیر ارزیابی را بسیار دقیق‌تر می‌کند.`,
    });
  } else {
    patternInsights.push({
      title: 'نبود نشانه‌های متمرکز با شدت بالا',
      badge: 'پایداری نسبی',
      tone: 'success',
      body: 'هیچ‌یک از گویه‌های اصلی در سطح شدید گزارش نشده است که نشانه حفظ کارکردهای پایه روزمره در دو هفته اخیر است.',
    });
  }

  const recommendations: RecommendationItem[] = [];
  if (score >= 20 || item9Score >= 1) {
    recommendations.push({
      title: 'گفت‌وگوی تخصصی با روان‌شناس بالینی پناه',
      category: 'نیاز به مراجعه به متخصص',
      modality: 'روان‌درمانی مبتنی بر شواهد (CBT / ACT)',
      iconKey: 'stethoscope',
      description:
        'افسردگی متوسط تا شدید به شکل مؤثری به روان‌درمانی ساختارمند پاسخ می‌دهد. ارائه این کارنامه به درمانگر به تدوین دقیق‌ترین نقشه درمان کمک می‌کند.',
      isHighPriority: true,
    });
  }
  recommendations.push(
    {
      title: 'فعال‌سازی رفتاری تدریجی (Behavioral Activation)',
      category: 'فعالیت‌های روزانه',
      modality: 'فعال‌سازی رفتاری (BA)',
      iconKey: 'calendar',
      description:
        'به‌جای هدف‌های بزرگ و فرساینده، روزانه فقط دو فعالیت کوچک (یکی مراقبتی مانند دوش گرفتن یا پیاده‌روی کوتاه و یکی ارتباطی یا آرامش‌بخش) را در ساعت مشخصی انجام دهید.',
    },
    {
      title: 'پایش نور صبحگاهی، خواب منظم و بررسی پزشکی در صورت خستگی مزمن',
      category: 'سبک زندگی',
      modality: 'تنظیم ریتم شبانه‌روزی',
      iconKey: 'leaf',
      description:
        'دریافت ۱۰ تا ۱۵ دقیقه نور طبیعی روز در ساعت نخست بیداری و ثابت نگه داشتن ساعت بیدار شدن تأثیر اثبات‌شده‌ای بر تنظیم خلق و سطح انرژی دارد.',
    },
    {
      title: 'بازنگری لحن منتقد درونی و خطای تفکر سیاه‌وسفید',
      category: 'اصلاح شناختی',
      modality: 'CBT و شفقت به خود (CFT)',
      iconKey: 'lightbulb',
      description:
        'افسردگی عینک قضاوت را تیره‌تر می‌کند و شکست‌ها را بزرگ‌تر از واقعیت نشان می‌دهد. هنگام خودسرزنشی بپرسید: «اگر عزیزترین دوستم در همین موقعیت بود، واقع‌بینانه‌ترین و مهربانانه‌ترین جمله‌ای که به او می‌گفتم چه بود؟»',
    },
  );

  const dimensionBars: DimensionBarItem[] | undefined =
    cognitiveScore !== null && somaticScore !== null
      ? [
          {
            label: 'خوشه شناختی-عاطفی (غم، ناامیدی، خودانتقادی، کاهش لذت)',
            value: cognitiveScore,
            max: 39,
            displayValue: `${cognitiveScore} از ۳۹`,
            levelLabel: cognitiveScore >= 20 ? 'بالا' : cognitiveScore >= 10 ? 'متوسط' : 'پایین',
            tone: cognitiveScore >= 20 ? 'error' : cognitiveScore >= 10 ? 'warning' : 'success',
            description: 'شامل ۱۳ گویه مرتبط با خلق، نگرش به خود، آینده و لذت‌بردن از زندگی',
          },
          {
            label: 'خوشه جسمانی-زیستی (انرژی، خواب، خستگی، اشتها، تمرکز)',
            value: somaticScore,
            max: 24,
            displayValue: `${somaticScore} از ۲۴`,
            levelLabel: somaticScore >= 13 ? 'بالا' : somaticScore >= 7 ? 'متوسط' : 'پایین',
            tone: somaticScore >= 13 ? 'error' : somaticScore >= 7 ? 'warning' : 'success',
            description: 'شامل ۸ گویه مرتبط با بدن، توان اجرایی، تمرکز و ریتم‌های زیستی',
          },
        ]
      : undefined;

  return {
    testId: 'BDI2',
    testTitleFa: 'پرسشنامه افسردگی بک — ویرایش دوم (BDI-II)',
    instrumentCitation: 'Beck, Steer, & Brown (1996) — BDI-II',
    timeframeNote: 'بازه سنجش: دو هفته گذشته',
    scopeKind: 'clinical_screening',
    safetyAlert,
    headline,
    severityTone: band,
    severityLabel,
    executiveSummary,
    patternTitle: 'تحلیل ساختار دوعاملی و نشانه‌های برجسته BDI-II',
    patternInsights,
    spectrum: {
      label: 'موقعیت نمره شما روی طیف استاندارد BDI-II',
      value: score,
      min: 0,
      max: 63,
      bands: [
        { from: 0, to: 13, label: 'حداقلی', tone: 'success' },
        { from: 14, to: 19, label: 'خفیف', tone: 'info' },
        { from: 20, to: 28, label: 'متوسط', tone: 'warning' },
        { from: 29, to: 63, label: 'شدید', tone: 'error' },
      ],
    },
    dimensionBarsTitle: dimensionBars ? 'تفکیک دو عامل اصلی افسردگی بک' : undefined,
    dimensionBars,
    strengths: [
      score <= 19
        ? 'حفظ بخش قابل‌توجهی از منابع مقابله‌ای و کارکرد روزمره'
        : 'شجاعت و صداقت در بازبینی وضعیت درونی و برداشتن گام اول مراقبت',
      item9Score === 0
        ? 'نبود افکار آسیب به خود در گزارش دو هفته اخیر'
        : 'ثبت صادقانه افکار دشوار که امکان دریافت حمایت ایمن و به‌موقع را فراهم می‌کند',
    ],
    attentionAreas:
      topSymptoms.length > 0
        ? topSymptoms.map((s) => `توجه هدفمند به نشانه «${s}»`)
        : ['حفظ ریتم خواب، تحرک ملایم و ارتباطات حمایتی'],
    recommendations,
    exercise: {
      title: 'ثبت سه حرکت کوچک و بازبینی شواهد واقع‌بینانه',
      modality: 'فعال‌سازی رفتاری و CBT',
      duration: '۵ دقیقه در پایان روز',
      rationale:
        'در افت خلق، حافظه به‌طور خودکار بر ناتوانی‌ها متمرکز می‌شود؛ ثبت عینی کارهای انجام‌شده سوگیری منفی حافظه را تعدیل می‌کند.',
      steps: [
        'هر شب سه اقدام کوچک و واقعی که همان روز انجام داده‌اید را بنویسید (حتی کارهای ساده مثل نوشیدن آب کافی یا پاسخ به یک پیام).',
        'اگر فکر سرزنش‌گر «امروز هیچ کاری نکردم» آمد، به همان فهرست نگاه کنید و جمله را به واقعیت نزدیک‌تر کنید.',
        'برای فردا فقط یک گام کوچک و سبک (کمتر از ۱۰ دقیقه) مشخص کنید تا شروع روز ساده‌تر شود.',
      ],
    },
    therapistBrief: {
      readinessLevel:
        score >= 29 || item9Score >= 1
          ? 'priority_clinical_review'
          : score >= 14
            ? 'recommended_consultation'
            : 'routine_self_knowledge',
      readinessLabel:
        score >= 29 || item9Score >= 1
          ? 'اولویت فوری برای بررسی بالینی'
          : score >= 14
            ? 'پیشنهاد بررسی در جلسه مشاوره'
            : 'مناسب برای ثبت خط پایه خلقی',
      whatThisTellsTherapist:
        'درمانگر شما با مشاهده تفکیک علائم شناختی-عاطفی از علائم جسمانی-زیستی و وضعیت گویه ۹، می‌تواند اولویت مداخله، نیاز به ارزیابی پزشکی هم‌زمان و اهداف جلسات نخست را دقیق‌تر تنظیم کند.',
      suggestedSessionQuestions: [
        'تغییرات خلق و انرژی من از چه زمانی شروع شده و آیا با رویداد یا فشار خاصی هم‌زمان بوده است؟',
        'آیا بخش بدنی علائم من (خواب، خستگی، تمرکز) نیازمند بررسی پزشکی تکمیلی کنار روان‌درمانی است؟',
        'چگونه می‌توانیم یک برنامه بسیار سبک و واقع‌بینانه برای بازگرداندن انرژی روزانه طراحی کنیم؟',
      ],
      clinicalSummaryLine: `BDI-II | Total=${score}/63 (${severityLabel})${cognitiveScore !== null && somaticScore !== null ? ` · Cog=${cognitiveScore}/39 · Som=${somaticScore}/24` : ''}${item9Score >= 1 ? ` · Item9=${item9Score}` : ''}`,
    },
    scientificLimits:
      'پرسشنامه BDI-II شدت نشانه‌های افسردگی را در دو هفته اخیر می‌سنجد و جایگزین مصاحبه تشخیصی بالینی نیست. علائم مشابه افسردگی گاهی می‌تواند ناشی از سوگ طبیعی، کم‌خوابی شدید یا شرایط پزشکی (مانند کم‌کاری تیروئید یا کم‌خونی) باشد.',
  };
}

/* ----------------------------------------------------------------------------
   4. BAI (Beck Anxiety Inventory)
   ---------------------------------------------------------------------------- */
export interface BaiInput {
  score: number;
  somatic: number;
  cognitive: number;
  fear: number;
  answers?: ReadonlyArray<number | null>;
}

export function analyzeBai(input: BaiInput): ScientificAnalysisReport {
  const score = Math.max(0, Math.min(63, Number(input?.score ?? 0)));
  const somatic = Math.max(0, Math.min(39, Number(input?.somatic ?? 0)));
  const cognitive = Math.max(0, Math.min(9, Number(input?.cognitive ?? 0)));
  const fear = Math.max(0, Math.min(15, Number(input?.fear ?? 0)));

  const band: SeverityBand =
    score <= 7 ? 'normal' : score <= 15 ? 'mild' : score <= 25 ? 'moderate' : 'severe';
  const severityLabel =
    score <= 7
      ? 'حداقل / طبیعی'
      : score <= 15
        ? 'اضطراب خفیف'
        : score <= 25
          ? 'اضطراب متوسط'
          : 'اضطراب شدید';

  const somPct = Math.round((somatic / 39) * 100);
  const cogPct = Math.round((cognitive / 9) * 100);
  const fearPct = Math.round((fear / 15) * 100);

  const ranked = [
    { key: 'somatic' as const, label: 'علائم بدنی و فیزیولوژیک', pct: somPct },
    { key: 'cognitive' as const, label: 'تنش ذهنی و ناتوانی در آرامش', pct: cogPct },
    { key: 'fear' as const, label: 'هراس و ترس فاجعه‌انگارانه', pct: fearPct },
  ].sort((a, b) => b.pct - a.pct);

  const dominant = ranked[0];

  const headline =
    band === 'normal'
      ? 'آرامش فیزیولوژیک و حداقل علائم اضطرابی در هفته گذشته'
      : band === 'mild'
        ? 'اضطراب خفیف با تمرکز نسبی بر ' + dominant.label
        : band === 'moderate'
          ? `اضطراب متوسط — الگوی غالب: ${dominant.label}`
          : `اضطراب شدید با فعال‌سازی بالای ${dominant.label}`;

  const executiveSummary =
    band === 'normal'
      ? 'نمره کل شما در پرسشنامه اضطراب بک (BAI) نشان می‌دهد سیستم عصبی خودمختار شما طی هفته گذشته در وضعیت آرام و متعادل بوده و علائم آزاردهنده بدنی یا هراس را تجربه نکرده‌اید.'
      : band === 'mild'
        ? 'سطح علائم شما خفیف است. ممکن است در موقعیت‌های خاص نشانه‌های گذرایی از تنش یا دلشوره حس کرده باشید، اما سیستم عصبی شما همچنان توان بازگشت به تعادل را حفظ کرده است.'
        : band === 'moderate'
          ? `نمره شما در سطح متوسط قرار دارد و برجسته‌ترین بُعد شما «${dominant.label}» است. تمایز این سه محور اهمیت بالینی زیادی دارد؛ زیرا مداخله مؤثر برای علائم بدنی با مداخله برای افکار هراس‌انگیز متفاوت است.`
          : `نمره شما نشانگر سطح بالای علائم اضطراب در هفته گذشته (به‌ویژه در بُعد ${dominant.label}) است. در این شدت، واکنش‌های سیستم عصبی می‌توانند بسیار واقعی و ترسناک احساس شوند، اما با آموزش علمی و همراهی درمانگر کاملاً قابل‌کنترل و درمان‌پذیر هستند.`;

  const patternInsights: PatternInsight[] = [
    {
      title: `الگوی غالب علائم شما: ${dominant.label}`,
      badge: `${dominant.pct}٪ شدت نسبی`,
      tone: mapSeverityToneToChartTone(band),
      body:
        dominant.key === 'fear'
          ? 'بالاتر بودن محور ترس و هراس (ترس از از دست دادن کنترل، وقوع حادثه بد یا وحشت‌زدگی) در الگوی بک، نشانه حساسیت به چرخه هراس (Panic Cycle) است؛ جایی که حس‌های بدنی به‌عنوان نشانه خطر فوری تعبیر می‌شوند.'
          : dominant.key === 'somatic'
            ? 'علائم بدنی (تپش قلب، تنفس، لرزش، سرگیجه یا گرگرفتگی) محور اصلی تجربه شماست. این واکنش‌ها معمولاً حاصل ترشح آدرنالین در پاسخ «جنگ یا گریز» هستند، نه الزاماً آسیب جسمی.'
            : 'ناتوانی در آرام گرفتن، بی‌ثباتی و عصبی‌بودن سهم اصلی نمره شما را تشکیل داده‌اند که نشانگر تنش عصبی ممتد و خستگی سیستم تنظیم آرامش است.',
    },
  ];

  if (somPct >= 35) {
    patternInsights.push({
      title: 'توصیه علمی هم‌پوشانی علائم بدنی با وضعیت جسمانی',
      badge: 'اصل ایمنی بالینی',
      tone: 'info',
      body: 'چون BAI علائم جسمانی (تپش قلب، تنگی نفس، سرگیجه، تعریق) را می‌سنجد، اگر این علائم به‌تازگی شروع شده‌اند، انجام یک چکاپ پزشکی ساده (تیروئید، کم‌خونی، قند خون و قلب) کنار مشاوره روان‌شناسی یک اقدام علمی و هوشمندانه است.',
    });
  }

  const recommendations: RecommendationItem[] = [];
  if (score >= 16) {
    recommendations.push({
      title: 'ارزیابی تخصصی و یادگیری پروتکل CBT اضطراب با درمانگر',
      category: 'نیاز به مراجعه به متخصص',
      modality: 'رویکرد شناختی-رفتاری (CBT)',
      iconKey: 'stethoscope',
      description:
        'بررسی الگوی محرک‌ها و بازآموزی واکنش به علائم بدنی در کنار درمانگر پناه، از تثبیت رفتارهای اجتنابی جلوگیری می‌کند.',
      isHighPriority: true,
    });
  }
  recommendations.push(
    {
      title: 'تنظیم واکنش جنگ‌یاگریز با تنفس آهسته دیافراگمی',
      category: 'تنظیم هیجان',
      modality: 'تنظیم سیستم عصبی خودمختار',
      iconKey: 'wind',
      description:
        'تنفس سریع و سطحی سطح دی‌اکسیدکربن خون را پایین می‌آورد و سرگیجه و گزگز را تشدید می‌کند. دم آرام ۴ ثانیه‌ای از بینی و بازدم ۶ تا ۸ ثانیه‌ای این چرخه فیزیولوژیک را متوقف می‌کند.',
    },
    {
      title: 'بازتعبیر علائم بدنی بدون فاجعه‌سازی (Interoceptive Reframing)',
      category: 'اصلاح شناختی',
      modality: 'CBT هراس و اضطراب',
      iconKey: 'lightbulb',
      description:
        'هنگام تپش قلب یا گرگرفتگی به خود یادآوری کنید: «این موج آدرنالین و هشدار کاذب بدن من است؛ ناخوشایند است اما خطرناک نیست و ظرف چند دقیقه فروکش می‌کند.»',
    },
    {
      title: 'مدیریت محرک‌ها و تن‌آرامی پیش‌رونده عضلانی',
      category: 'سبک زندگی',
      modality: 'تن‌آرامی جاکوبسن (PMR)',
      iconKey: 'leaf',
      description:
        'کاهش کافئین، خواب کافی و اجرای روزانه ۱۰ دقیقه تن‌آرامی عضلانی آستانه تحریک‌پذیری بدنی شما را به‌تدریج پایین می‌آورد.',
    },
  );

  return {
    testId: 'BAI',
    testTitleFa: 'پرسشنامه اضطراب بک (BAI)',
    instrumentCitation: 'Beck, Epstein, Brown, & Steer (1988) — BAI',
    timeframeNote: 'بازه سنجش: یک هفته گذشته',
    scopeKind: 'clinical_screening',
    safetyAlert:
      score >= 26
        ? {
            level: 'elevated',
            title: 'شدت بالای علائم اضطرابی و نیاز به بررسی تخصصی',
            message:
              'نمره شما در محدوده شدید BAI قرار دارد. توصیه می‌شود ضمن بررسی کارنامه با روان‌شناس پناه، در صورت بروز علائم جسمی جدید مانند تنگی نفس یا تپش قلب شدید، ارزیابی پزشکی را نیز مدنظر قرار دهید.',
            hotlines: IRAN_CRISIS_HOTLINES,
          }
        : undefined,
    headline,
    severityTone: band,
    severityLabel,
    executiveSummary,
    patternTitle: 'تحلیل الگوی سه‌بعدی اضطراب بک',
    patternInsights,
    spectrum: {
      label: 'موقعیت نمره شما روی طیف استاندارد BAI',
      value: score,
      min: 0,
      max: 63,
      bands: [
        { from: 0, to: 7, label: 'حداقل', tone: 'success' },
        { from: 8, to: 15, label: 'خفیف', tone: 'info' },
        { from: 16, to: 25, label: 'متوسط', tone: 'warning' },
        { from: 26, to: 63, label: 'شدید', tone: 'error' },
      ],
    },
    radarTitle: 'توزیع نسبی سه بُعد اضطراب بک',
    radarAxes: [
      { label: 'علائم بدنی', shortLabel: 'بدنی', value: somatic, max: 39 },
      { label: 'تنش ذهنی', shortLabel: 'ذهنی', value: cognitive, max: 9 },
      { label: 'ترس و هراس', shortLabel: 'هراس', value: fear, max: 15 },
    ],
    dimensionBarsTitle: 'تفکیک شدت در ابعاد سه‌گانه',
    dimensionBars: [
      {
        label: 'علائم بدنی و فیزیولوژیک',
        value: somatic,
        max: 39,
        displayValue: `${somatic} از ۳۹ (${somPct}٪)`,
        levelLabel: somPct >= 50 ? 'بالا' : somPct >= 25 ? 'متوسط' : 'پایین',
        tone: somPct >= 50 ? 'error' : somPct >= 25 ? 'warning' : 'success',
      },
      {
        label: 'علائم ذهنی و شناختی',
        value: cognitive,
        max: 9,
        displayValue: `${cognitive} از ۹ (${cogPct}٪)`,
        levelLabel: cogPct >= 55 ? 'بالا' : cogPct >= 30 ? 'متوسط' : 'پایین',
        tone: cogPct >= 55 ? 'error' : cogPct >= 30 ? 'warning' : 'success',
      },
      {
        label: 'علائم ترس و هراس',
        value: fear,
        max: 15,
        displayValue: `${fear} از ۱۵ (${fearPct}٪)`,
        levelLabel: fearPct >= 50 ? 'بالا' : fearPct >= 25 ? 'متوسط' : 'پایین',
        tone: fearPct >= 50 ? 'error' : fearPct >= 25 ? 'warning' : 'success',
      },
    ],
    strengths: [
      fearPct < 25 ? 'نداشتن درگیری شدید با علائم هراس حاد (پانیک)' : 'آگاهی دقیق از نشانه‌های هراس که نقطه آغاز مهار آن است',
      'شناخت تفکیکی واکنش‌های بدن و ذهن نسبت به اضطراب',
    ],
    attentionAreas: [
      `مدیریت محور برجسته «${dominant.label}»`,
      ...(somPct >= 35 ? ['پایش علائم بدنی و انجام بررسی پزشکی تکمیلی در صورت تازه‌بودن نشانه‌ها'] : []),
    ],
    recommendations,
    exercise: {
      title: 'تنفس جعبه‌ای نرم و اسکن آرام‌سازی بدن',
      modality: 'تنظیم خودمختار و تن‌آرامی',
      duration: '۵ دقیقه',
      rationale:
        'هم‌زمانی بازدم کنترل‌شده با رهاسازی عضلات اصلی، ضربان قلب را آرام کرده و چرخه تشدید متقابل علائم بدنی و ترس را قطع می‌کند.',
      steps: [
        'یک دست را روی شکم بگذارید تا حرکت نرم دیافراگم را حس کنید.',
        '۴ ثانیه آرام از بینی دم بگیرید، ۲ ثانیه مکث نرم کنید و ۶ ثانیه از دهان بازدم کنید (۵ چرخه).',
        'توجه را به ترتیب از کف پا، شانه‌ها، دست‌ها و فک عبور دهید و هر تنش پنهان را رها کنید.',
        'در پایان یک جمله واقع‌بینانه و امن تکرار کنید: «بدن من در حال بازگشت به تعادل است.»',
      ],
    },
    therapistBrief: {
      readinessLevel:
        score >= 26
          ? 'priority_clinical_review'
          : score >= 16
            ? 'recommended_consultation'
            : 'routine_self_knowledge',
      readinessLabel:
        score >= 26
          ? 'اولویت بالا برای ارزیابی تخصصی'
          : score >= 16
            ? 'پیشنهاد بررسی با درمانگر'
            : 'مناسب برای ثبت خط پایه اضطراب',
      whatThisTellsTherapist:
        'پروفایل BAI به درمانگر نشان می‌دهد که اضطراب شما بیشتر در لایه فیزیولوژیک/بدنی بروز می‌کند یا در لایه هراس و شناخت، و آیا نیاز به مداخله ویژه پانیک یا بررسی پزشکی هم‌زمان وجود دارد.',
      suggestedSessionQuestions: [
        'کدام حس‌های بدنی بیش از همه برایم نگران‌کننده می‌شوند و چه فکری بلافاصله پس از آن‌ها می‌آید؟',
        'آیا به خاطر ترس از تکرار این علائم، از مکان‌ها یا موقعیت‌های خاصی اجتناب می‌کنم؟',
        'بهترین تمرین مرحله‌به‌مرحله برای کاهش حساسیت به این علائم در زندگی روزمره من چیست؟',
      ],
      clinicalSummaryLine: `BAI | Total=${score}/63 (${severityLabel}) · Somatic=${somatic}/39 · Cog=${cognitive}/9 · Fear=${fear}/15`,
    },
    scientificLimits:
      'پرسشنامه BAI به‌طور خاص برای تمایز اضطراب از افسردگی طراحی شده و تأکید بالایی بر علائم جسمانی دارد. این ابزار تشخیص پزشکی یا روان‌پزشکی نیست و تفسیر نهایی آن باید با در نظر گرفتن تاریخچه سلامت جسمانی و مصاحبه بالینی انجام شود.',
  };
}

/* ----------------------------------------------------------------------------
   5. SCL-90-R (Symptom Checklist-90-Revised — Derogatis)
   ---------------------------------------------------------------------------- */
export type SclDimKey = 'SOM' | 'OC' | 'INT' | 'DEP' | 'ANX' | 'HOS' | 'PHOB' | 'PAR' | 'PSY';

export interface Scl90Input {
  gsi: number;
  pst: number;
  psdi: number;
  totalRaw: number;
  dimMeans: Record<SclDimKey, number>;
  answers?: ReadonlyArray<number | null>;
}

const SCL_DIM_META: Record<
  SclDimKey,
  { name: string; short: string; meaning: string; guidance: string }
> = {
  SOM: {
    name: 'شکایات جسمانی (SOM)',
    short: 'جسمانی',
    meaning: 'تجربه ناراحتی‌های بدنی مرتبط با تنش مانند سردرد، درد عضلانی، فشار قفسه سینه یا گوارش.',
    guidance: 'بررسی هم‌زمان سلامت جسمانی و تمرین‌های آرام‌سازی بدنی برای کاهش تنش ذخیره شده در بدن.',
  },
  OC: {
    name: 'وسواس و اجبار (O-C)',
    short: 'وسواس',
    meaning: 'افکار تکرارشونده ناخواسته، تردید در تصمیم‌گیری، نیاز به وارسی یا افت تمرکز.',
    guidance: 'آشنایی با تکنیک فاصله‌گذاری از افکار مزاحم و کاهش رفتارهای وارسی تکراری (رویکرد ERP/CBT).',
  },
  INT: {
    name: 'حساسیت بین‌فردی (INT)',
    short: 'بین‌فردی',
    meaning: 'احساس کم‌ارزشی، حساسیت بالا به قضاوت یا ناراحتی و شرم در تعاملات اجتماعی.',
    guidance: 'کار روی مرزبندی سالم، شفقت به خود و بازبینی فرض‌های منفی درباره نگاه دیگران.',
  },
  DEP: {
    name: 'افسردگی (DEP)',
    short: 'افسردگی',
    meaning: 'افت خلق و انگیزه، احساس تنهایی، خستگی درونی، خودسرزنشی یا کاهش امید.',
    guidance: 'فعال‌سازی رفتاری تدریجی، تنظیم ریتم خواب و بررسی ریشه‌های افت خلق در جلسه درمان.',
  },
  ANX: {
    name: 'اضطراب (ANX)',
    short: 'اضطراب',
    meaning: 'تنش درونی، دلشوره، بی‌قراری، تپش قلب و پیش‌بینی حوادث ناخوشایند.',
    guidance: 'تنظیم تنفس و سیستم عصبی خودمختار در کنار مدیریت افکار فاجعه‌انگار.',
  },
  HOS: {
    name: 'پرخاشگری و خصومت (HOS)',
    short: 'خشم',
    meaning: 'تحریک‌پذیری بالا، احساس خشم انباشته و دشواری در مهار واکنش‌های تند.',
    guidance: 'شناسایی محرک‌های خشم، تمرین مکث پیش از واکنش و بیان نیازها با جرئت‌ورزی سالم.',
  },
  PHOB: {
    name: 'ترس مرضی / فوبیا (PHOB)',
    short: 'فوبیا',
    meaning: 'ترس و اجتناب از فضاهای شلوغ، سفر، مکان‌های باز یا تنها ماندن.',
    guidance: 'مواجهه تدریجی و ایمن زیر نظر درمانگر برای شکستن چرخه اجتناب.',
  },
  PAR: {
    name: 'افکار پارانوئیدی (PAR)',
    short: 'بدبینی',
    meaning: 'بی‌اعتمادی، گوش‌به‌زنگی در روابط و احساس آسیب‌پذیری در برابر نیت دیگران.',
    guidance: 'بررسی شواهد عینی در تعاملات و گفت‌وگو درباره تجارب گذشته بی‌اعتمادی در فضای امن درمان.',
  },
  PSY: {
    name: 'روان‌گسسته‌گرایی / بیگانگی (PSY)',
    short: 'بیگانگی',
    meaning: 'طیفی از احساس انزوا و بیگانگی عاطفی تا تجربه‌های ادراکی یا فکری غیرمعمول.',
    guidance: 'ارزیابی دقیق بالینی توسط متخصص برای تمایز میان انزوای ناشی از فشار شدید و علائم نیازمند پیگیری تخصصی.',
  },
};

export function analyzeScl90(input: Scl90Input): ScientificAnalysisReport {
  const gsi = Math.max(0, Math.min(4, Number(input?.gsi ?? 0)));
  const pst = Math.max(0, Math.min(90, Number(input?.pst ?? 0)));
  const psdi = Math.max(0, Math.min(4, Number(input?.psdi ?? 0)));
  const totalRaw = Math.max(0, Math.min(360, Number(input?.totalRaw ?? 0)));
  const dimMeans = input?.dimMeans || {
    SOM: 0, OC: 0, INT: 0, DEP: 0, ANX: 0, HOS: 0, PHOB: 0, PAR: 0, PSY: 0,
  };
  const ans = input?.answers;

  // Critical safety checks (0-indexed: Q15 suicidal ideation -> idx 14, Q59 thoughts of death -> idx 58, Q63 urges to harm -> idx 62)
  const q15 = ans ? (ans[14] ?? 0) : 0;
  const q59 = ans ? (ans[58] ?? 0) : 0;
  const q63 = ans ? (ans[62] ?? 0) : 0;

  const band: SeverityBand =
    gsi < 0.7 ? 'normal' : gsi < 1.2 ? 'mild' : gsi < 1.8 ? 'moderate' : 'severe';
  const severityLabel =
    gsi < 0.7
      ? 'بهنجار و متعادل'
      : gsi < 1.2
        ? 'پریشانی خفیف'
        : gsi < 1.8
          ? 'پریشانی متوسط (نیازمند بررسی)'
          : 'پریشانی بالینی معنادار';

  const rankedDims = (Object.keys(SCL_DIM_META) as SclDimKey[])
    .map((key) => ({ key, mean: Number(dimMeans[key] ?? 0), meta: SCL_DIM_META[key] }))
    .sort((a, b) => b.mean - a.mean);

  const elevatedDims = rankedDims.filter((d) => d.mean >= 1.0);
  const topElevated = elevatedDims.slice(0, 3);

  let safetyAlert: SafetyAlert | undefined;
  if (q15 >= 1 || q59 >= 2 || q63 >= 3) {
    safetyAlert = {
      level: q15 >= 2 ? 'urgent' : 'elevated',
      title: 'توجه ایمنی به گویه‌های حساس بالینی',
      message:
        q15 >= 1
          ? 'در پاسخ‌های شما به گویه‌های مرتبط با افکار آسیب به خود یا مرگ، شدت قابل‌توجهی ثبت شده است. لطفاً این تجربه را جدی بگیرید و در اسرع وقت با یک متخصص، فردی مورد اعتماد یا خطوط حمایت زیر تماس بگیرید.'
          : 'پاسخ شما به یکی از گویه‌های حساس (افکار مکرر مرگ یا تکانه‌های پرخاشگرانه شدید) نیازمند گفت‌وگوی ایمن و تخصصی با درمانگر در اولویت است.',
      hotlines: IRAN_CRISIS_HOTLINES,
    };
  }

  const headline =
    band === 'normal'
      ? 'سلامت روانی عمومی متعادل در شاخص‌های کلان SCL-90-R'
      : topElevated.length > 0
        ? `پریشانی ${band === 'mild' ? 'خفیف' : band === 'moderate' ? 'متوسط' : 'بالینی'} با تمرکز بر ${topElevated.slice(0, 2).map((d) => d.meta.short).join(' و ')}`
        : 'نشانه‌های پراکنده نیازمند پایش و مراقبت';

  const executiveSummary =
    band === 'normal'
      ? `شاخص شدت کلی شما (GSI = ${gsi.toFixed(2)}) پایین‌تر از نقطه برش غربالگری (۰.۷۰) قرار دارد و گستردگی علائم (${pst} از ۹۰) نشان‌دهنده ثبات روانی مطلوب طی هفته گذشته است.`
      : `شاخص شدت کلی شما (GSI = ${gsi.toFixed(2)}) بالاتر از آستانه غربالگری ۰.۷۰ قرار گرفته است. ترکیب تعداد علائم گزارش‌شده (PST = ${pst}) و شدت خالص آن‌ها (PSDI = ${psdi.toFixed(2)}) تصویر روشنی از الگوی فشار روانی هفته اخیر در اختیار شما و درمانگر قرار می‌دهد.`;

  // Derogatis Global Indices Triangulation
  const patternInsights: PatternInsight[] = [];
  if (pst >= 45 && psdi < 1.8) {
    patternInsights.push({
      title: 'تحلیل سه‌گانه شاخص‌های کلان: گستردگی زیاد با شدت ملایم',
      badge: `PST=${pst} · PSDI=${psdi.toFixed(2)}`,
      tone: 'warning',
      body: 'شما نشانه‌های متنوعی را در سطوح خفیف گزارش کرده‌اید اما شدت میانگین آن‌ها در سطح بحرانی نیست. این الگو اغلب در دوره‌های استرس فراگیر یا خستگی عمومی دیده می‌شود.',
    });
  } else if (pst > 0 && pst <= 25 && psdi >= 2.2) {
    patternInsights.push({
      title: 'تحلیل سه‌گانه شاخص‌های کلان: علائم متمرکز اما پرشدت',
      badge: `PST=${pst} · PSDI=${psdi.toFixed(2)}`,
      tone: 'warning',
      body: 'تعداد نشانه‌های شما محدود است اما هر نشانه‌ای که تجربه می‌کنید با شدت بالایی آزاردهنده بوده است. این الگو معمولاً برای درمانگر نشانه‌ای روشن برای مداخله متمرکز بر همان محورهای مشخص است.',
    });
  } else if (gsi >= 1.5) {
    patternInsights.push({
      title: 'تحلیل سه‌گانه شاخص‌های کلان: فشار گسترده و هم‌زمان',
      badge: `GSI=${gsi.toFixed(2)}`,
      tone: 'error',
      body: 'هم تنوع نشانه‌ها و هم شدت آن‌ها بالاست. در تفسیر بالینی دروگوتیس، این وضعیت لزوماً به معنای داشتن چندین اختلال هم‌زمان نیست، بلکه اغلب بازتاب یک دوره پریشانی حاد و فشار شدید است که نیازمند ارزیابی دقیق توسط متخصص است.',
    });
  } else {
    patternInsights.push({
      title: 'توازن میان گستردگی و شدت علائم',
      badge: `GSI=${gsi.toFixed(2)} · PST=${pst}`,
      tone: band === 'normal' ? 'success' : 'info',
      body: 'نسبت میان تعداد علائم مثبت (PST) و میانگین شدت آن‌ها (PSDI) متعادل است و الگوی اغراق یا بحران حاد دیده نمی‌شود.',
    });
  }

  // Add top elevated dimension insights
  topElevated.forEach((d) => {
    patternInsights.push({
      title: `بُعد برجسته: ${d.meta.name}`,
      badge: `میانگین ${d.mean.toFixed(2)} از ۴`,
      tone: d.mean >= 2.0 ? 'error' : 'warning',
      body: `${d.meta.meaning} ${d.meta.guidance}`,
    });
  });

  const recommendations: RecommendationItem[] = [];
  if (gsi >= 1.0 || elevatedDims.some((d) => d.mean >= 2.0) || q15 >= 1) {
    recommendations.push({
      title: 'بررسی جامع کارنامه ۹ بُعدی با روان‌شناس بالینی',
      category: 'نیاز به مراجعه به متخصص',
      modality: 'مصاحبه تشخیصی و فرمول‌بندی بالینی',
      iconKey: 'stethoscope',
      description:
        'SCL-90-R نقشه اولیه ارزشمندی برای درمانگر است؛ اما تفسیر دقیق ابعاد بالا نیازمند مصاحبه بالینی جهت بررسی زمینه زندگی، مدت علائم و تفکیک علل اصلی از علائم ثانویه است.',
      isHighPriority: true,
    });
  }

  topElevated.slice(0, 2).forEach((d) => {
    recommendations.push({
      title: `مداخله هدفمند برای بُعد ${d.meta.short}`,
      category: d.key === 'INT' || d.key === 'PAR' || d.key === 'HOS' ? 'ارتباطات و مرزبندی' : d.key === 'OC' ? 'اصلاح شناختی' : 'تنظیم هیجان',
      modality: 'پروتکل مبتنی بر شواهد',
      iconKey: d.key === 'SOM' || d.key === 'ANX' ? 'wind' : d.key === 'INT' ? 'shield' : 'lightbulb',
      description: d.meta.guidance,
    });
  });

  recommendations.push({
    title: 'پایش کیفیت خواب، تغذیه و عوامل استرس‌زای هفته اخیر',
    category: 'سبک زندگی',
    modality: 'خودمراقبتی پایه',
    iconKey: 'leaf',
    description:
      'چون این پرسشنامه وضعیت «یک هفته گذشته» را می‌سنجد، توجه به کیفیت خواب، فشارهای ناگهانی کاری یا عاطفی اخیر به درک درست‌تر نمرات کمک می‌کند.',
  });

  const dimensionBars: DimensionBarItem[] = rankedDims.map((d) => ({
    label: d.meta.name,
    value: d.mean,
    max: 4,
    displayValue: `${d.mean.toFixed(2)} از ۴`,
    levelLabel:
      d.mean >= 2.5 ? 'بالای آستانه بالینی' : d.mean >= 1.5 ? 'قابل‌توجه' : d.mean >= 1.0 ? 'خفیف' : 'طبیعی',
    tone: d.mean >= 2.5 ? 'error' : d.mean >= 1.5 ? 'warning' : d.mean >= 1.0 ? 'info' : 'success',
    cutoffPct: Math.round((1.5 / 4) * 100),
  }));

  const calmDims = rankedDims.filter((d) => d.mean < 0.7).slice(-3);

  return {
    testId: 'SCL90',
    testTitleFa: 'پرسشنامه جامع نشانه‌های روانی (SCL-90-R)',
    instrumentCitation: 'Derogatis, L. R. (1977, 1994) — SCL-90-R',
    timeframeNote: 'بازه سنجش: یک هفته گذشته',
    scopeKind: 'clinical_screening',
    safetyAlert,
    headline,
    severityTone: band,
    severityLabel,
    executiveSummary,
    patternTitle: 'تحلیل شاخص‌های کلان و ابعاد برجسته SCL-90-R',
    patternInsights,
    spectrum: {
      label: 'شاخص شدت کلی ناراحتی (GSI)',
      value: gsi,
      min: 0,
      max: 4,
      bands: [
        { from: 0, to: 0.7, label: 'بهنجار', tone: 'success' },
        { from: 0.7, to: 1.2, label: 'خفیف', tone: 'info' },
        { from: 1.2, to: 1.8, label: 'متوسط', tone: 'warning' },
        { from: 1.8, to: 4, label: 'بالینی', tone: 'error' },
      ],
    },
    dimensionBarsTitle: 'رتبه‌بندی ۹ بُعد بالینی از بیشترین تا کمترین شدت (خط عمودی: ۱.۵)',
    dimensionBars,
    strengths: [
      ...(calmDims.length > 0
        ? [`پایداری و آرامش مطلوب در ابعاد ${calmDims.map((d) => d.meta.short).join('، ')}`]
        : []),
      'تکمیل دقیق ارزیابی جامع ۹۰ سؤالی برای ارائه تصویر شفاف به درمانگر',
    ],
    attentionAreas:
      topElevated.length > 0
        ? topElevated.map((d) => `${d.meta.name} با میانگین ${d.mean.toFixed(2)}`)
        : ['حفظ تعادل فعلی و پایش دوره‌ای سلامت روان'],
    recommendations,
    exercise: {
      title: 'نقشه‌برداری محرک-نشانه هفته اخیر',
      modality: 'خودپایشگری بالینی (CBT Assessment)',
      duration: '۱۰ دقیقه پیش از جلسه با درمانگر',
      rationale:
        'ارتباط دادن نشانه‌های برتر کارنامه با موقعیت‌های واقعی هفته گذشته، بهره‌وری جلسه نخست درمان را چند برابر می‌کند.',
      steps: [
        'دو بُعدی را که بیشترین نمره را گرفته‌اند انتخاب کنید.',
        'برای هر کدام یادداشت کنید در هفته گذشته کدام ساعت‌ها یا موقعیت‌ها این احساس شدیدتر بوده است.',
        'بنویسید چه کار یا حمایتی حتی کمی از شدت آن کم کرده است.',
        'این یادداشت کوتاه را هنگام جلسه با درمانگر پناه همراه داشته باشید.',
      ],
    },
    therapistBrief: {
      readinessLevel:
        gsi >= 1.5 || q15 >= 1
          ? 'priority_clinical_review'
          : gsi >= 0.7
            ? 'recommended_consultation'
            : 'routine_self_knowledge',
      readinessLabel:
        gsi >= 1.5 || q15 >= 1
          ? 'اولویت بالا برای بررسی بالینی'
          : gsi >= 0.7
            ? 'پیشنهاد بررسی در جلسه مشاوره'
            : 'گزارش خط پایه سالم',
      whatThisTellsTherapist:
        'ترکیب GSI، PST و PSDI به همراه ۹ بُعد بالینی و وضعیت گویه‌های حساس (خواب، اشتها، گناه، افکار مرگ) نمای اولیه بسیار جامعی از وضعیت هفته گذشته شما در اختیار درمانگر قرار می‌دهد.',
      suggestedSessionQuestions: [
        'کدام‌یک از ابعاد بالای این کارنامه نشانه اصلی هستند و کدام‌یک واکنش ثانویه به فشار فعلی من بوده‌اند؟',
        'تغییرات خواب، خستگی یا علائم بدنی هفته اخیرم چگونه با فشارهای روانی‌ام ارتباط دارند؟',
        'برای گام اول درمان، تمرکز روی کدام محور بیشترین اثر آرام‌بخش را بر کل زندگی‌ام می‌گذارد؟',
      ],
      clinicalSummaryLine: `SCL-90-R | GSI=${gsi.toFixed(2)} · PST=${pst}/90 · PSDI=${psdi.toFixed(2)} · Raw=${totalRaw}/360`,
    },
    scientificLimits:
      'پرسشنامه SCL-90-R صرفاً شدت نشانه‌های خودگزارشی در «یک هفته گذشته» را غربالگری می‌کند. بالا بودن یک بُعد (حتی ابعاد حساس مانند PSY یا PAR) به‌هیچ‌وجه معادل تشخیص اختلال روان‌پزشکی نیست و تفسیر آن منحصراً در بافت مصاحبه بالینی معنا دارد.',
  };
}
