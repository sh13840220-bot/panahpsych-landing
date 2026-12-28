export type AssessmentKey =
  | 'ROSENBERG'
  | 'GAD7'
  | 'DASS21'
  | 'BDI2'
  | 'BAI'
  | 'SCL90'
  | 'CFI'
  | 'BARON'
  | 'MBTI'
  | 'NEOFFI'
  | 'NEO240';

export type AssessmentCategory =
  | 'mood_mental_health'
  | 'anxiety_stress'
  | 'personality'
  | 'cognitive_emotional';

export type SceneTheme =
  | 'catalog-hero'
  | 'mood-emotion'
  | 'calm-nervous'
  | 'personality-self'
  | 'skills-growth';

export interface AssessmentMeta {
  key: AssessmentKey;
  slug: string;
  link: string;
  title: string;
  shortTitle: string;
  abbreviation: string;
  category: AssessmentCategory;
  categoryLabel: string;
  sceneTheme: SceneTheme;
  description: string;
  clinicalPurpose: string;
  durationLabel: string;
  estimatedMinutes: number;
  questionCount: number;
  questionsLabel: string;
  timeframe: string;
  citation: string;
  status: 'active' | 'soon';
  /** Number of items between gentle optional breathing micro-breaks (0 = no automatic break) */
  breakInterval: number;
  /** Whether to offer local draft auto-save */
  supportsDraft: boolean;
  /** Stored test_type string variants in Supabase assessment_results */
  storedTypeAliases: string[];
}

export const ASSESSMENT_CATEGORIES: ReadonlyArray<{
  id: 'all' | AssessmentCategory;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'all',
    label: 'همه آزمون‌ها',
    subtitle: 'مجموعه کامل ابزارهای استاندارد غربالگری و خودشناسی',
  },
  {
    id: 'mood_mental_health',
    label: 'خلق و سلامت روان',
    subtitle: 'غربالگری افسردگی، نشانه‌های هیجانی و سلامت روان عمومی',
  },
  {
    id: 'anxiety_stress',
    label: 'اضطراب و استرس',
    subtitle: 'سنجش اضطراب فراگیر، علائم بدنی هراس و فشار روانی',
  },
  {
    id: 'personality',
    label: 'شخصیت‌شناسی',
    subtitle: 'شناخت الگوهای پایدار شخصیتی، ترجیحات شناختی و سبک ارتباطی',
  },
  {
    id: 'cognitive_emotional',
    label: 'مهارت‌های شناختی و هیجانی',
    subtitle: 'عزت‌نفس، انعطاف‌پذیری فکری و هوش هیجانی',
  },
];

export const ASSESSMENTS_CATALOG: readonly AssessmentMeta[] = [
  {
    key: 'ROSENBERG',
    slug: 'rosenberg',
    link: '/assessments/rosenberg',
    title: 'آزمون عزت‌نفس روزنبرگ (RSES)',
    shortTitle: 'عزت‌نفس روزنبرگ',
    abbreviation: 'RSES',
    category: 'cognitive_emotional',
    categoryLabel: 'مهارت‌های شناختی و هیجانی',
    sceneTheme: 'personality-self',
    description:
      'یکی از معتبرترین ابزارهای جهانی برای سنجش خودارزشمندی کلی، نگرش مثبت به خود و شدت منتقد درونی.',
    clinicalPurpose: 'کمک به شناخت تصویر از خود و ریشه‌های خودانتقادی در جلسه درمان',
    durationLabel: '۳ دقیقه',
    estimatedMinutes: 3,
    questionCount: 10,
    questionsLabel: '۱۰ سؤال',
    timeframe: 'نگرش کلی و پایدار به خود',
    citation: 'Rosenberg, M. (1965). Society and the Adolescent Self-Image',
    status: 'active',
    breakInterval: 0,
    supportsDraft: false,
    storedTypeAliases: ['عزت نفس روزنبرگ', 'RSES', 'ROSENBERG'],
  },
  {
    key: 'GAD7',
    slug: 'gad-7',
    link: '/assessments/gad-7',
    title: 'آزمون اضطراب فراگیر (GAD-7)',
    shortTitle: 'اضطراب فراگیر GAD-7',
    abbreviation: 'GAD-7',
    category: 'anxiety_stress',
    categoryLabel: 'اضطراب و استرس',
    sceneTheme: 'calm-nervous',
    description:
      'ابزار استاندارد غربالگری نشانه‌های اضطراب فراگیر، چرخه نگرانی کنترل‌ناپذیر و تنش عصبی در دو هفته اخیر.',
    clinicalPurpose: 'سنجش خط پایه شدت اضطراب و تفکیک نگرانی ذهنی از بی‌قراری بدنی',
    durationLabel: '۲ دقیقه',
    estimatedMinutes: 2,
    questionCount: 7,
    questionsLabel: '۷ سؤال',
    timeframe: 'دو هفته گذشته',
    citation: 'Spitzer, Kroenke, Williams, & Löwe (2006) — Archives of Internal Medicine',
    status: 'active',
    breakInterval: 0,
    supportsDraft: false,
    storedTypeAliases: ['GAD-7', 'GAD7'],
  },
  {
    key: 'DASS21',
    slug: 'dass-21',
    link: '/assessments/dass-21',
    title: 'آزمون افسردگی، اضطراب و استرس (DASS-21)',
    shortTitle: 'DASS-21 سه‌بعدی',
    abbreviation: 'DASS-21',
    category: 'mood_mental_health',
    categoryLabel: 'خلق و سلامت روان',
    sceneTheme: 'mood-emotion',
    description:
      'سنجش هم‌زمان و تفکیک‌شده افسردگی، اضطراب و استرس بر پایه مدل سه‌گانه کلارک و واتسون.',
    clinicalPurpose: 'تفکیک افت خلق، برانگیختگی اضطرابی و فرسودگی ناشی از استرس برای درمانگر',
    durationLabel: '۵ دقیقه',
    estimatedMinutes: 5,
    questionCount: 21,
    questionsLabel: '۲۱ سؤال',
    timeframe: 'یک تا دو هفته گذشته',
    citation: 'Lovibond, P. F., & Lovibond, S. H. (1995) — Behaviour Research and Therapy',
    status: 'active',
    breakInterval: 0,
    supportsDraft: true,
    storedTypeAliases: ['DASS-21', 'DASS21'],
  },
  {
    key: 'BDI2',
    slug: 'bdi-ii',
    link: '/assessments/bdi-ii',
    title: 'آزمون افسردگی بک (BDI-II)',
    shortTitle: 'افسردگی بک BDI-II',
    abbreviation: 'BDI-II',
    category: 'mood_mental_health',
    categoryLabel: 'خلق و سلامت روان',
    sceneTheme: 'mood-emotion',
    description:
      'ارزیابی استاندارد شدت نشانه‌های شناختی-عاطفی و جسمانی-زیستی افسردگی در دو هفته اخیر.',
    clinicalPurpose: 'شناسایی الگوی خلق پایین، تغییرات خواب و انرژی و نشانه‌های نیازمند توجه فوری',
    durationLabel: '۵–۸ دقیقه',
    estimatedMinutes: 7,
    questionCount: 21,
    questionsLabel: '۲۱ سؤال',
    timeframe: 'دو هفته گذشته',
    citation: 'Beck, A. T., Steer, R. A., & Brown, G. K. (1996) — BDI-II Manual',
    status: 'active',
    breakInterval: 0,
    supportsDraft: true,
    storedTypeAliases: ['BDI-II', 'BDI2', 'آزمون افسردگی بک'],
  },
  {
    key: 'BAI',
    slug: 'bai',
    link: '/assessments/bai',
    title: 'پرسشنامه اضطراب بک (BAI)',
    shortTitle: 'اضطراب بک BAI',
    abbreviation: 'BAI',
    category: 'anxiety_stress',
    categoryLabel: 'اضطراب و استرس',
    sceneTheme: 'calm-nervous',
    description:
      'سنجش تخصصی شدت نشانه‌های اضطراب با تفکیک علائم بدنی-فیزیولوژیک، ذهنی و ترس و هراس در هفته گذشته.',
    clinicalPurpose: 'تمایز اضطراب جسمانی و نشانه‌های شبه‌پانیک از افسردگی در ارزیابی اولیه',
    durationLabel: '۵–۷ دقیقه',
    estimatedMinutes: 6,
    questionCount: 21,
    questionsLabel: '۲۱ سؤال',
    timeframe: 'یک هفته گذشته',
    citation: 'Beck, Epstein, Brown, & Steer (1988) — Journal of Consulting and Clinical Psychology',
    status: 'active',
    breakInterval: 0,
    supportsDraft: true,
    storedTypeAliases: ['BAI (اضطراب بک)', 'BAI'],
  },
  {
    key: 'CFI',
    slug: 'cfi',
    link: '/assessments/cfi',
    title: 'آزمون انعطاف‌پذیری شناختی (CFI)',
    shortTitle: 'انعطاف‌پذیری شناختی CFI',
    abbreviation: 'CFI',
    category: 'cognitive_emotional',
    categoryLabel: 'مهارت‌های شناختی و هیجانی',
    sceneTheme: 'skills-growth',
    description:
      'سنجش توانمندی خلق راه‌حل‌های جایگزین، ادراک کنترل در شرایط دشوار و دیدگاه‌گیری در تعامل با دیگران.',
    clinicalPurpose: 'بررسی آمادگی شناختی و سبک حل مسئله برای طراحی تمرین‌های درمانی',
    durationLabel: '۵–۷ دقیقه',
    estimatedMinutes: 6,
    questionCount: 20,
    questionsLabel: '۲۰ سؤال',
    timeframe: 'سبک فکری معمول در شرایط دشوار',
    citation: 'Dennis, J. P., & Vander Wal, J. S. (2010) — Cognitive Therapy and Research',
    status: 'active',
    breakInterval: 0,
    supportsDraft: true,
    storedTypeAliases: ['انعطاف‌پذیری شناختی (CFI)', 'CFI'],
  },
  {
    key: 'NEOFFI',
    slug: 'neo-ffi',
    link: '/assessments/neo-ffi',
    title: 'آزمون ۵ عامل بزرگ شخصیت (NEO-FFI)',
    shortTitle: 'پنج عامل شخصیت NEO-FFI',
    abbreviation: 'NEO-FFI',
    category: 'personality',
    categoryLabel: 'شخصیت‌شناسی',
    sceneTheme: 'personality-self',
    description:
      'ارزیابی علمی و فشرده پنج بُعد بنیادین شخصیت (روان‌رنجورخویی، برون‌گرایی، گشودگی، توافق‌پذیری و وظیفه‌شناسی).',
    clinicalPurpose: 'ترسیم نیمرخ تعاملی سبک هیجانی، بین‌فردی و کاری مراجع برای درمانگر',
    durationLabel: '۱۰–۱۲ دقیقه',
    estimatedMinutes: 11,
    questionCount: 60,
    questionsLabel: '۶۰ سؤال',
    timeframe: 'ویژگی‌های پایدار شخصیتی',
    citation: 'Costa, P. T., & McCrae, R. R. (1992) — NEO Five-Factor Inventory',
    status: 'active',
    breakInterval: 20,
    supportsDraft: true,
    storedTypeAliases: ['NEO-FFI', 'NEOFFI'],
  },
  {
    key: 'MBTI',
    slug: 'mbti',
    link: '/assessments/mbti',
    title: 'آزمون ترجیحات شخصیتی (MBTI)',
    shortTitle: 'ترجیحات شخصیتی MBTI',
    abbreviation: 'MBTI',
    category: 'personality',
    categoryLabel: 'شخصیت‌شناسی',
    sceneTheme: 'personality-self',
    description:
      'شناخت ترجیحات فردی در چهار محور انرژی، ادراک، تصمیم‌گیری و سبک زندگی به همراه شفافیت هر ترجیح و کارکردهای شناختی.',
    clinicalPurpose: 'درک سبک ارتباطی، شیوه تصمیم‌گیری و ترجیحات کاری و تعاملی شما',
    durationLabel: '۱۵–۲۰ دقیقه',
    estimatedMinutes: 17,
    questionCount: 87,
    questionsLabel: '۸۷ سؤال',
    timeframe: 'ترجیحات طبیعی و خودشناسی',
    citation: 'Myers, I. B., & Briggs, K. C. (1962) — Myers-Briggs Type Indicator (Form M)',
    status: 'active',
    breakInterval: 25,
    supportsDraft: true,
    storedTypeAliases: ['MBTI'],
  },
  {
    key: 'BARON',
    slug: 'bar-on',
    link: '/assessments/bar-on',
    title: 'پرسشنامه هوش هیجانی بار-آن (Bar-On EQ-i)',
    shortTitle: 'هوش هیجانی بار-آن',
    abbreviation: 'EQ-i',
    category: 'cognitive_emotional',
    categoryLabel: 'مهارت‌های شناختی و هیجانی',
    sceneTheme: 'skills-growth',
    description:
      'سنجش جامع ۱۵ مهارت هوش هیجانی و اجتماعی در ۵ حیطه درون‌فردی، بین‌فردی، سازگاری، مدیریت استرس و خلق عمومی.',
    clinicalPurpose: 'تعیین دقیق نقاط قوت هیجانی و مهارت‌های نیازمند تمرین در روابط و مدیریت فشار',
    durationLabel: '۱۵–۲۰ دقیقه',
    estimatedMinutes: 18,
    questionCount: 90,
    questionsLabel: '۹۰ سؤال',
    timeframe: 'شایستگی‌های هیجانی و ارتباطی معمول',
    citation: 'Bar-On, R. (1997) — Emotional Quotient Inventory (فرم ۹۰ سؤالی هنجاریابی‌شده ایران)',
    status: 'active',
    breakInterval: 25,
    supportsDraft: true,
    storedTypeAliases: ['هوش هیجانی بار-آن (Bar-On EQ-i)', 'BARON', 'Bar-On'],
  },
  {
    key: 'SCL90',
    slug: 'scl-90',
    link: '/assessments/scl-90',
    title: 'پرسشنامه جامع نشانه‌های روانی (SCL-90-R)',
    shortTitle: 'نشانه‌های روانی SCL-90-R',
    abbreviation: 'SCL-90-R',
    category: 'mood_mental_health',
    categoryLabel: 'خلق و سلامت روان',
    sceneTheme: 'mood-emotion',
    description:
      'غربالگری چندبُعدی وضعیت سلامت روان در ۹ بُعد بالینی و ۳ شاخص کلان (GSI, PST, PSDI) همراه با بررسی گویه‌های حساس.',
    clinicalPurpose: 'ارائه نمای جامع اولیه از گستردگی و شدت نشانه‌های روان‌شناختی پیش از مصاحبه بالینی',
    durationLabel: '۱۵–۲۰ دقیقه',
    estimatedMinutes: 18,
    questionCount: 90,
    questionsLabel: '۹۰ سؤال',
    timeframe: 'یک هفته گذشته',
    citation: 'Derogatis, L. R. (1977, 1994) — Symptom Checklist-90-Revised',
    status: 'active',
    breakInterval: 25,
    supportsDraft: true,
    storedTypeAliases: ['SCL-90-R (نشانه‌های روانی)', 'SCL-90-R', 'SCL90'],
  },
  {
    key: 'NEO240',
    slug: 'neo',
    link: '/assessments/neo',
    title: 'آزمون جامع شخصیت NEO PI-R (۲۴۰ سؤالی)',
    shortTitle: 'شخصیت جامع NEO PI-R',
    abbreviation: 'NEO PI-R',
    category: 'personality',
    categoryLabel: 'شخصیت‌شناسی',
    sceneTheme: 'personality-self',
    description:
      'کامل‌ترین ارزیابی پنج عاملی شخصیت شامل ۵ بُعد اصلی، ۳۰ خرده‌مقیاس تخصصی و شاخص‌های اعتبارسنجی پاسخنامه.',
    clinicalPurpose: 'عمیق‌ترین نیمرخ علمی صفات شخصیتی برای روان‌درمانی بلندمدت، زوج‌درمانی و مسیر شغلی',
    durationLabel: '۳۰–۴۰ دقیقه',
    estimatedMinutes: 35,
    questionCount: 240,
    questionsLabel: '۲۴۰ سؤال',
    timeframe: 'الگوهای پایدار شخصیت بزرگسالی',
    citation: 'Costa, P. T., & McCrae, R. R. (1992) — Revised NEO Personality Inventory (Form S)',
    status: 'active',
    breakInterval: 30,
    supportsDraft: true,
    storedTypeAliases: ['NEO (پرسشنامه جامع ۲۴۰ سؤالی شخصیت)', 'NEO PI-R', 'NEO240'],
  },
];

export const ASSESSMENT_BY_KEY: Record<AssessmentKey, AssessmentMeta> = ASSESSMENTS_CATALOG.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<AssessmentKey, AssessmentMeta>,
);

/** Resolves a stored Supabase `test_type` string back to its AssessmentMeta if known. */
export function resolveAssessmentMetaByStoredType(storedType: string): AssessmentMeta | undefined {
  const normalized = (storedType || '').trim().toLowerCase();
  return ASSESSMENTS_CATALOG.find(
    (item) =>
      item.key.toLowerCase() === normalized ||
      item.abbreviation.toLowerCase() === normalized ||
      item.title.toLowerCase() === normalized ||
      item.storedTypeAliases.some((a) => a.toLowerCase() === normalized) ||
      item.storedTypeAliases.some((a) => normalized.includes(a.toLowerCase())),
  );
}
