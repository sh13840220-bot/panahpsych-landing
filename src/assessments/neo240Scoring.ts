/* ============================================================================
   Costa & McCrae (1992) NEO-PI-R Form S (240 Items) — Verified Scoring Key
   Each block of 30 items cycles across the 30 facets in canonical order:
   1..5:   N1, E1, O1, A1, C1
   6..10:  N2, E2, O2, A2, C2
   11..15: N3, E3, O3, A3, C3
   16..20: N4, E4, O4, A4, C4
   21..25: N5, E5, O5, A5, C5
   26..30: N6, E6, O6, A6, C6
   Reverse-keyed item numbers are verified individually against the Persian
   wording of NEO_240_QUESTIONS and Costa & McCrae Form S.
   ============================================================================ */

export type NeoDomainCode = 'N' | 'E' | 'O' | 'A' | 'C';

export interface NeoFacetSpec {
  code: string;
  name: string;
  domain: NeoDomainCode;
  /** 1-indexed item numbers belonging to this facet (8 items per facet). */
  items: readonly number[];
  /** 1-indexed item numbers within `items` that are reverse-scored (4 - raw). */
  reverseItems: readonly number[];
  description: string;
  highMeaning: string;
  lowMeaning: string;
}

export const NEO_240_FACETS: readonly NeoFacetSpec[] = [
  // ── Domain N: Neuroticism ───────────────────────────────────────────────
  {
    code: 'N1',
    name: 'اضطراب',
    domain: 'N',
    items: [1, 31, 61, 91, 121, 151, 181, 211],
    reverseItems: [1, 61, 121, 181],
    description: 'میزان آمادگی ذهن برای نگرانی، پیش‌بینی خطر و تنش عصبی.',
    highMeaning: 'حساسیت بالا به ابهام، نگرانی پیش‌بینی‌کننده و تنش ذهنی در شرایط نامطمئن.',
    lowMeaning: 'آرامش درونی نسبی، آسودگی خاطر و نگرانی کمتر درباره رویدادهای پیش‌رو.',
  },
  {
    code: 'N2',
    name: 'خشم و خصومت',
    domain: 'N',
    items: [6, 36, 66, 96, 126, 156, 186, 216],
    reverseItems: [36, 96, 156],
    description: 'گرایش به تجربه ناکامی، تحریک‌پذیری و واکنش خشمگینانه در برابر بی‌عدالتی.',
    highMeaning: 'برانگیختگی سریع‌تر در برابر ناکامی یا برخوردهای ناعادلانه و تجربه شدیدتر خشم.',
    lowMeaning: 'آستانه تحمل بالا، بردباری و آرامش در مواجهه با تنش‌ها و رفتارهای ناخوشایند.',
  },
  {
    code: 'N3',
    name: 'افسردگی و غمگینی',
    domain: 'N',
    items: [11, 41, 71, 101, 131, 161, 191, 221],
    reverseItems: [11, 71],
    description: 'آمادگی برای تجربه غم، دلسردی، احساس گناه یا خودسرزنشی.',
    highMeaning: 'تجربه عمیق‌تر غم، خودانتقادی یا دلسردی پس از ناکامی‌ها.',
    lowMeaning: 'تاب‌آوری خلقی مناسب و فاصله بیشتر از احساس گناه یا ناامیدی مزمن.',
  },
  {
    code: 'N4',
    name: 'کم‌رویی و خودآگاهی اجتماعی',
    domain: 'N',
    items: [16, 46, 76, 106, 136, 166, 196, 226],
    reverseItems: [46, 106, 166],
    description: 'حساسیت نسبت به قضاوت دیگران، شرم اجتماعی و احساس معذب‌بودن در جمع.',
    highMeaning: 'توجه زیاد به ارزیابی دیگران و حساسیت نسبت به اشتباه در موقعیت‌های اجتماعی.',
    lowMeaning: 'احساس راحتی در حضور دیگران و آسیب‌پذیری کمتر در برابر قضاوت بیرونی.',
  },
  {
    code: 'N5',
    name: 'تکانشگری',
    domain: 'N',
    items: [21, 51, 81, 111, 141, 171, 201, 231],
    reverseItems: [21, 81, 141, 231],
    description: 'میزان دشواری در به تعویق انداختن خواست‌ها و میل‌های آنی تحت فشار هیجانی.',
    highMeaning: 'دشواری بیشتر در مهار میل‌های فوری یا واکنش‌های هیجانی لحظه‌ای.',
    lowMeaning: 'خویشتن‌داری هیجانی بالا و توانایی مقاومت در برابر وسوسه‌ها و تکانه‌های آنی.',
  },
  {
    code: 'N6',
    name: 'آسیب‌پذیری در برابر استرس',
    domain: 'N',
    items: [26, 56, 86, 116, 146, 176, 206, 236],
    reverseItems: [56, 116, 176, 206, 236],
    description: 'میزان احساس درماندگی یا حفظ خونسردی در موقعیت‌های بحرانی و پرفشار.',
    highMeaning: 'احساس فشار شدید یا سردرگمی در بحران‌ها و نیاز بیشتر به تکیه‌گاه در شرایط حاد.',
    lowMeaning: 'حفظ خونسردی، کارآمدی تصمیم‌گیری و استحکام روانی در شرایط اضطراری.',
  },

  // ── Domain E: Extraversion ──────────────────────────────────────────────
  {
    code: 'E1',
    name: 'صمیمیت و گرمی',
    domain: 'E',
    items: [2, 32, 62, 92, 122, 152, 182, 212],
    reverseItems: [32, 92],
    description: 'سهولت ایجاد پیوند عاطفی گرم، خونگرمی و علاقه واقعی به ارتباط با افراد.',
    highMeaning: 'برخورد گرم، صمیمی و توانایی طبیعی در ایجاد حس نزدیکی با دیگران.',
    lowMeaning: 'سبک ارتباطی رسمی‌تر، محتاط‌تر و سنجیده‌تر در گشودن فضای عاطفی.',
  },
  {
    code: 'E2',
    name: 'جمع‌گرایی',
    domain: 'E',
    items: [7, 37, 67, 97, 127, 157, 187, 217],
    reverseItems: [7, 67, 127, 187],
    description: 'ترجیح حضور در جمع‌های پرانرژی در برابر خلوت و کارهای فردی.',
    highMeaning: 'کسب انرژی از جمع، معاشرت گسترده و لذت بردن از محیط‌های اجتماعی پویا.',
    lowMeaning: 'ترجیح فضاهای آرام، روابط گزیده و بازیابی انرژی در خلوت فردی.',
  },
  {
    code: 'E3',
    name: 'قاطعیت و ابراز وجود',
    domain: 'E',
    items: [12, 42, 72, 102, 132, 162, 192, 222],
    reverseItems: [42, 102, 162, 222],
    description: 'پیش‌قدمی در بیان دیدگاه‌ها، اثرگذاری اجتماعی و پذیرش نقش هدایت‌گری.',
    highMeaning: 'بیان صریح دیدگاه‌ها، ابتکار عمل در گروه و آمادگی برای پذیرش نقش رهبری.',
    lowMeaning: 'ترجیح نقش‌های حمایتی یا تخصصی به‌جای رقابت برای رهبری و مرکز توجه.',
  },
  {
    code: 'E4',
    name: 'فعالیت و پویایی',
    domain: 'E',
    items: [17, 47, 77, 107, 137, 167, 197, 227],
    reverseItems: [17, 77, 137],
    description: 'ریتم حرکت، سرعت عمل و نیاز به درگیر بودن با فعالیت‌های پیوسته.',
    highMeaning: 'پرانرژی، تندریتم و علاقه‌مند به برنامه‌های پرجنب‌وجوش و پویا.',
    lowMeaning: 'ریتم آرام، پیوسته و بدون شتاب‌زدگی در کار و زندگی روزمره.',
  },
  {
    code: 'E5',
    name: 'هیجان‌خواهی',
    domain: 'E',
    items: [22, 52, 82, 112, 142, 172, 202, 232],
    reverseItems: [52, 112],
    description: 'کشش نسبت به محرک‌های قوی، فضاهای پرهیجان و تجربه‌های پرانرژی.',
    highMeaning: 'استقبال از تنوع هیجانی، محیط‌های پرشور و تجربه‌های پرانرژی.',
    lowMeaning: 'ترجیح آرامش محیطی، امنیت پیش‌بینی‌پذیر و پرهیز از شلوغی و ریسک غیرضروری.',
  },
  {
    code: 'E6',
    name: 'هیجان‌های مثبت',
    domain: 'E',
    items: [27, 57, 87, 117, 147, 177, 207, 237],
    reverseItems: [27, 87, 147, 207],
    description: 'ظرفیت تجربه و ابراز شادی، سرخوشی، شوخ‌طبعی و سرزندگی.',
    highMeaning: 'ابراز آزادانه شادی، شور زندگی و نگاه پرانرژی به لحظات خوشایند.',
    lowMeaning: 'خلق آرام‌تر و کم‌تظاهرتر؛ تجربه رضایت به شکل عمیق و درونی‌تر تا پرهیاهو.',
  },

  // ── Domain O: Openness to Experience ────────────────────────────────────
  {
    code: 'O1',
    name: 'تخیل و تصویرسازی',
    domain: 'O',
    items: [3, 33, 63, 93, 123, 153, 183, 213],
    reverseItems: [33, 93, 153, 183, 213],
    description: 'پویایی ذهن در خیال‌پردازی خلاق و ساخت سناریوهای درونی.',
    highMeaning: 'جهان درونی غنی، تخیل خلاق و لذت بردن از ایده‌پردازی آزاد.',
    lowMeaning: 'تمرکز عملی بر واقعیت‌های ملموس اینجا و اکنون به‌جای رویاپردازی.',
  },
  {
    code: 'O2',
    name: 'زیبایی‌شناسی و هنر',
    domain: 'O',
    items: [8, 38, 68, 98, 128, 158, 188, 218],
    reverseItems: [8, 68, 128],
    description: 'عمق تأثیرپذیری از هنر، موسیقی، شعر و ظرافت‌های زیبایی‌شناختی.',
    highMeaning: 'حساسیت عمیق به هنر، موسیقی، ادبیات و زیبایی‌های طبیعت.',
    lowMeaning: 'اولویت دادن به کارکرد و کاربرد عملی امور بیش از جنبه‌های صرفاً هنری.',
  },
  {
    code: 'O3',
    name: 'گشودگی به احساسات',
    domain: 'O',
    items: [13, 43, 73, 103, 133, 163, 193, 223],
    reverseItems: [43, 103, 163],
    description: 'پذیرش، ژرفا و تمایزیافتگی تجربه حالات عاطفی درونی.',
    highMeaning: 'تجربه عمیق و آگاهانه هیجان‌ها و ارزش‌گذاری بالا بر جهان عاطفی.',
    lowMeaning: 'حالات هیجانی متعادل‌تر و کم‌نوسان‌تر با تکیه بیشتر بر منطق عینی.',
  },
  {
    code: 'O4',
    name: 'تنوع‌طلبی در عمل',
    domain: 'O',
    items: [18, 48, 78, 108, 138, 168, 198, 228],
    reverseItems: [18, 78, 138, 198, 228],
    description: 'تمایل به آزمودن فعالیت‌ها، مسیرها و تجربه‌های عملی جدید.',
    highMeaning: 'استقبال از تغییر روال‌ها، تجربه‌های تازه و یادگیری مهارت‌های متنوع.',
    lowMeaning: 'احساس امنیت در روتین‌های آزموده‌شده، ثبات و تداوم روش‌های مطمئن.',
  },
  {
    code: 'O5',
    name: 'کنجکاوی فکری و ایده‌ها',
    domain: 'O',
    items: [23, 53, 83, 113, 143, 173, 203, 233],
    reverseItems: [53, 113, 173],
    description: 'کشش نسبت به مفاهیم انتزاعی، تحلیل، فلسفه و حل معماهای فکری.',
    highMeaning: 'کنجکاوی ذهنی بالا، اشتیاق به مباحث تحلیلی و کاوش در نظریه‌های نو.',
    lowMeaning: 'ترجیح موضوعات مشخص، کاربردی و نتیجه‌محور به‌جای بحث‌های نظری طولانی.',
  },
  {
    code: 'O6',
    name: 'انعطاف در ارزش‌ها',
    domain: 'O',
    items: [28, 58, 88, 118, 148, 178, 208, 238],
    reverseItems: [28, 88, 148, 208, 238],
    description: 'آمادگی برای بازنگری در چارچوب‌های سنتی و درک تنوع دیدگاه‌های اجتماعی.',
    highMeaning: 'سعه‌صدر فکری و آمادگی برای بازبینی باورها در مواجهه با دیدگاه‌های تازه.',
    lowMeaning: 'پایبندی استوار به ارزش‌های تثبیت‌شده، سنت و چارچوب‌های اخلاقی روشن.',
  },

  // ── Domain A: Agreeableness ─────────────────────────────────────────────
  {
    code: 'A1',
    name: 'اعتماد به دیگران',
    domain: 'A',
    items: [4, 34, 64, 94, 124, 154, 184, 214],
    reverseItems: [4, 64, 124],
    description: 'پیش‌فرض خوش‌بینانه یا محتاطانه درباره حسن نیت و صداقت دیگران.',
    highMeaning: 'تمایل اولیه به اعتماد و باور به حسن نیت انسان‌ها در تعاملات.',
    lowMeaning: 'احتیاط و تردید محافظت‌کننده پیش از اعتماد کامل به دیگران.',
  },
  {
    code: 'A2',
    name: 'صداقت و بی‌پیرایگی',
    domain: 'A',
    items: [9, 39, 69, 99, 129, 159, 189, 219],
    reverseItems: [39, 99, 159, 189, 219],
    description: 'شفافیت، روراستی و پرهیز از بازی‌های سیاسی یا دستکاری ارتباطی.',
    highMeaning: 'شفافیت رفتاری، صراحت صادقانه و دوری از تملق یا پیچیدگی‌های پنهان.',
    lowMeaning: 'نگاه راهبردی و ملاحظه‌کارانه به مذاکره و مدیریت برداشت دیگران.',
  },
  {
    code: 'A3',
    name: 'نوع‌دوستی و یاری‌رسانی',
    domain: 'A',
    items: [14, 44, 74, 104, 134, 164, 194, 224],
    reverseItems: [14, 74, 134],
    description: 'توجه فعال به رفاه دیگران، مهربانی و اشتیاق به کمک کردن.',
    highMeaning: 'حساسیت بالا نسبت به نیاز دیگران و رضایت درونی از حمایت و همراهی.',
    lowMeaning: 'اولویت‌بخشی به استقلال فردی و تمرکز بر مسئولیت‌های شخصی پیش از مداخله.',
  },
  {
    code: 'A4',
    name: 'همسازی و مدارا',
    domain: 'A',
    items: [19, 49, 79, 109, 139, 169, 199, 229],
    reverseItems: [49, 169, 199, 229],
    description: 'شیوه مواجهه با تعارض بین‌فردی: همکاری و گذشت در برابر رقابت و تقابل.',
    highMeaning: 'ترجیح گفت‌وگو، بخشش و حفظ صلح در روابط به جای درگیری مستقیم.',
    lowMeaning: 'روحیه صریح و رقابتی؛ آمادگی برای دفاع قاطع از موضع خود در تعارض‌ها.',
  },
  {
    code: 'A5',
    name: 'تواضع و فروتنی',
    domain: 'A',
    items: [24, 54, 84, 114, 144, 174, 204, 234],
    reverseItems: [24, 84, 144, 234],
    description: 'فروتنی در ارزیابی خود در برابر خودنمایی یا برجسته‌سازی جایگاه.',
    highMeaning: 'فروتنی، دوری از خودستایی و نگاه برابر به جایگاه خود و دیگران.',
    lowMeaning: 'اعتماد به نفس آشکار در بیان دستاوردها و باور قوی به شایستگی‌های خود.',
  },
  {
    code: 'A6',
    name: 'نرم‌دلی و همدردی',
    domain: 'A',
    items: [29, 59, 89, 119, 149, 179, 209, 239],
    reverseItems: [59, 119],
    description: 'شفقت انسانی و وزن دادن به ابعاد عاطفی و حمایتی در قضاوت‌های اجتماعی.',
    highMeaning: 'شفقت بالا و اولویت دادن به کرامت انسانی و همدلی در تصمیم‌ها.',
    lowMeaning: 'تکیه بر معیارهای منطقی، عینی و واقع‌گرایانه در قضاوت مسائل اجتماعی.',
  },

  // ── Domain C: Conscientiousness ─────────────────────────────────────────
  {
    code: 'C1',
    name: 'کفایت و کارآمدی',
    domain: 'C',
    items: [5, 35, 65, 95, 125, 155, 185, 215],
    reverseItems: [35, 95, 155],
    description: 'احساس توانمندی، آمادگی و کارآمدی شخصی در اداره چالش‌های زندگی.',
    highMeaning: 'باور قوی به کارآمدی شخصی، آمادگی و عقل سلیم در حل مسائل.',
    lowMeaning: 'احساس تردید نسبت به آمادگی خود یا نیاز به ساختار حمایتی بیشتر.',
  },
  {
    code: 'C2',
    name: 'نظم و سامان‌دهی',
    domain: 'C',
    items: [10, 40, 70, 100, 130, 160, 190, 220],
    reverseItems: [10, 70, 130, 190, 220],
    description: 'اهمیت دادن به نظم محیطی، ساختارمندی و برنامه‌ریزی دقیق.',
    highMeaning: 'سازمان‌یافتگی بالا، آراستگی محیط و ترجیح برنامه‌های مشخص.',
    lowMeaning: 'سبک آزادتر و غیررسمی‌تر با انعطاف بیشتر در برابر بی‌نظمی محیطی.',
  },
  {
    code: 'C3',
    name: 'وظیفه‌شناسی و تعهد',
    domain: 'C',
    items: [15, 45, 75, 105, 135, 165, 195, 225],
    reverseItems: [45, 105],
    description: 'پایبندی دقیق به قول‌ها، اصول اخلاقی و مسئولیت‌های پذیرفته‌شده.',
    highMeaning: 'تعهد اخلاقی قوی، قابل اعتماد بودن و پایبندی جدی به وعده‌ها.',
    lowMeaning: 'رویکرد منعطف‌تر به قوانین رسمی و پرهیز از سخت‌گیری‌های خشک.',
  },
  {
    code: 'C4',
    name: 'تلاش برای پیشرفت',
    domain: 'C',
    items: [20, 50, 80, 110, 140, 170, 200, 230],
    reverseItems: [20, 80, 140],
    description: 'سطح جاه‌طلبی، پشتکار هدفمند و میل به استانداردهای بالای عملکرد.',
    highMeaning: 'هدف‌گذاری روشن، پشتکار بالا و انگیزه درونی قوی برای رشد و موفقیت.',
    lowMeaning: 'رضایت از ریتم متعادل زندگی بدون فشار مستمر برای رقابت و پیشرفت.',
  },
  {
    code: 'C5',
    name: 'خویشتن‌داری و پیگیری',
    domain: 'C',
    items: [25, 55, 85, 115, 145, 175, 205, 235],
    reverseItems: [55, 115, 175, 205],
    description: 'توانایی آغاز به‌موقع کارها و به پایان رساندن آن‌ها با وجود خستگی یا حواس‌پرتی.',
    highMeaning: 'پشتکار اجرایی، آغازگری سریع و به ثمر رساندن پروژه‌ها بدون تعلل.',
    lowMeaning: 'گرایش به تعلل در کارهای کم‌جاذبه یا پراکنده شدن تمرکز میان کارها.',
  },
  {
    code: 'C6',
    name: 'تأمل و دوراندیشی',
    domain: 'C',
    items: [30, 60, 90, 120, 150, 180, 210, 240],
    reverseItems: [30, 90, 150],
    description: 'میزان سنجیدن پیامدها و فکر کردن پیش از تصمیم‌گیری و اقدام.',
    highMeaning: 'تصمیم‌گیری سنجیده، آینده‌نگر و پرهیز از اقدامات شتاب‌زده.',
    lowMeaning: 'تصمیم‌گیری سریع، خودجوش و تکیه بر واکنش آنی در موقعیت‌ها.',
  },
];

const FACET_BY_ITEM_MOD30: Record<number, NeoFacetSpec> = (() => {
  const map: Record<number, NeoFacetSpec> = {};
  for (const facet of NEO_240_FACETS) {
    const mod = facet.items[0] % 30;
    map[mod] = facet;
  }
  return map;
})();

/** Returns the exact NEO-PI-R facet for a 0-based question index (0..239). */
export function getNeo240FacetForIndex(zeroBasedIndex: number): NeoFacetSpec {
  const itemNum = zeroBasedIndex + 1;
  return FACET_BY_ITEM_MOD30[itemNum % 30] ?? NEO_240_FACETS[0];
}

export interface Neo240ComputedResult {
  facetScores: Record<string, number>;
  domainScores: Record<NeoDomainCode, number>;
  validity: {
    missingCount: number;
    agreeCount: number;
    randomFlags: number[];
    isInvalid: boolean;
    hasAgreementWarning: boolean;
  };
}

/**
 * Computes exact Costa & McCrae NEO-PI-R Form S domain scores (0..192),
 * 30 facet scores (0..32), and psychometric validity indicators.
 */
export function scoreNeo240(answers: ReadonlyArray<number | null>): Neo240ComputedResult {
  const missingCount = answers.filter((v) => v === null || v === undefined).length;
  const agreeCount = answers.filter((v) => v === 3 || v === 4).length;

  // Standard Costa & McCrae Form S consecutive identical-response thresholds
  const limits: Record<number, number> = { 0: 6, 1: 9, 2: 10, 3: 14, 4: 9 };
  const randomFlags: number[] = [];
  let runVal: number | null = null;
  let runCount = 0;

  answers.forEach((v) => {
    if (v === runVal && v !== null && v !== undefined) {
      runCount += 1;
    } else {
      runVal = v ?? null;
      runCount = v !== null && v !== undefined ? 1 : 0;
    }
    if (v !== null && v !== undefined && runCount > limits[v] && !randomFlags.includes(v)) {
      randomFlags.push(v);
    }
  });

  const facetScores: Record<string, number> = {};
  for (const facet of NEO_240_FACETS) {
    const revSet = new Set(facet.reverseItems);
    facetScores[facet.code] = facet.items.reduce((sum, itemNum) => {
      const raw = answers[itemNum - 1];
      // Costa & McCrae rule: missing items default to neutral (2) when profile is valid (<41 missing)
      const val = raw === null || raw === undefined ? 2 : raw;
      return sum + (revSet.has(itemNum) ? 4 - val : val);
    }, 0);
  }

  const domainScores: Record<NeoDomainCode, number> = { N: 0, E: 0, O: 0, A: 0, C: 0 };
  for (const facet of NEO_240_FACETS) {
    domainScores[facet.domain] += facetScores[facet.code];
  }

  return {
    facetScores,
    domainScores,
    validity: {
      missingCount,
      agreeCount,
      randomFlags,
      isInvalid: missingCount > 41 || randomFlags.length > 0,
      hasAgreementWarning: agreeCount > 150 || agreeCount <= 50,
    },
  };
}
