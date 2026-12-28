import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Reveal } from '../components/Reveal';
import { SmartAnalysisCard } from '../components/SmartAnalysisCard';
import { saveAssessmentResult } from '../lib/saveAssessmentResult';
import {
  NEO_240_FACETS,
  scoreNeo240,
  type NeoDomainCode,
} from '../assessments/neo240Scoring';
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
   ۱. بانک ۲۴۰ گویه آزمون شخصیت NEO (فرم جامع NEO PI-R)
   ========================================================================= */

export const NEO_240_QUESTIONS: string[] = [
  'من آدم نگرانی نیستم',
  'من بیشتر افرادی را که می‌شناسم دوست دارم',
  'من قدرت تخیل و تصور خیلی زنده و فعالی دارم',
  'من معمولاً در مورد قصد و نیت دیگران بدبین و بدگمان هستم',
  'من به محتاط بودن و داشتن عقل سلیم، مشهورم.',
  'من از نحوه برخورد دیگران با خودم عصبانی می‌شوم',
  'من معمولاً از جمعیت‌های بزرگ و شلوغ دوری و پرهیز می‌کنم',
  'مطالب مربوط به هنر و زیباشناسی برای من اهمیت چندانی ندارند',
  'من آدم حیله‌گر و مکاری نیستم',
  'من ترجیح می‌دهم با ذهن باز به استقبال اتفاقات آینده بروم تا اینکه برای هر کاری طرح و نقشه قبلی داشته باشم.',
  'من به ندرت احساس تنهایی و غمگینی می‌کنم.',
  'من آدمی مسلط، قوی و قاطع هستم',
  'بدون هیجانات قوی، زندگی برای من چیز جالبی نخواهد بود',
  'بعضی از مردم مرا آدمی خودخواه و خودمحور می‌دانند.',
  'من سعی می‌کنم تا وظایف محوله به خود را با صداقت و درستی انجام دهم.',
  'من در معامله با مردم همیشه از این می‌ترسم که نکند مرتکب اشتباه بزرگی شوم.',
  'من در موقع کار یا تفریح عجله و شتاب به خرج نمی‌دهم',
  'من در کارهای خود از روش نسبتاً ثابت و جا افتاده‌ای پیروی می‌کنم.',
  'من ترجیح می‌دهم با دیگران همکاری کنم تا اینکه با آنان به رقابت بپردازم.',
  'من آدم راحت‌طلب و تنبلی هستم',
  'من به ندرت در کارها زیاده‌روی می‌کنم.',
  'من اغلب تشنه هیجان و تحریک هستم',
  'من اغلب از بازی کردن با ایده‌ها و افکار انتزاعی لذت می‌برم.',
  'من از لاف زدن درباره استعدادها و موفقیت‌های خودم بدم نمی‌آید.',
  'من به خوبی می‌توانم وقت و فعالیت خودم را طوری تنظیم کنم که کارهای محوله به موقع تمام شود.',
  'اغلب احساس درماندگی و ناتوانی می‌کنم و میل دارم شخص دیگری مسائلم را حل کند.',
  'من هرگز آن‌قدر احساس خوشحالی نکرده‌ام که به اصطلاح از خوشی به هوا بپرم.',
  'من معتقدم اگر به دانشجویان اجازه داده شود تا به سخنرانی‌های بحث‌انگیز و متناقض گوش دهند، فقط باعث سردرگمی و انحراف فکری بیشتر آنان خواهد شد.',
  'رهبران سیاسی باید درباره جنبه‌های انسانی برنامه‌های خود آگاهی بیشتری داشته باشند.',
  'در طی سال‌ها، من بعضی کارهای بی‌ربط را انجام داده‌ام.',
  'من به آسانی دچار ترس می‌شوم.',
  'من از صحبت کردن با دیگران چندان لذت نمی‌برم',
  'من سعی می‌کنم همه افکارم را در راستای واقعیت‌ها هدایت کنم و از پناه بردن به عالم رویا و تخیل خودداری می‌نمایم.',
  'من معتقدم اکثر مردم اساساً دارای قصد و نیت خوب و دوستانه‌ای هستند',
  'من مسئولیت‌های اجتماعی از قبیل رأی دادن را خیلی جدی نمی‌گیرم',
  'خلق و روحیه من بیشتر وقت‌ها ثابت است و زیاد بالا و پایین نمی‌رود',
  'من دوست دارم همیشه افراد زیادی دوروبرم باشند.',
  'من بعضی مواقع در موسیقی‌ای که گوش می‌دهم غرق می‌شوم',
  'اگر نیاز باشد حاضرم از افراد دیگر برای رسیدن به مقاصد خود سوءاستفاده کنم',
  'من اشیاء متعلق به خود را تمیز و پاکیزه نگه می‌دارم.',
  'من بعضی وقت‌ها احساس بی‌ارزشی می‌کنم.',
  'من گاهی نمی‌توانم آن‌طور که باید از خود قاطعیت نشان دهم',
  'من به ندرت دچار احساسات و عواطف قوی می‌شوم',
  'من سعی می‌کنم با همه افرادی که ملاقات می‌کنم، رفتاری مؤدب و با نزاکت داشته باشم',
  'گاهی من آن‌طور که باید صادق و قابل اعتماد نیستم',
  'من وقتی با افراد دیگری هستم به ندرت احساس خجالت می‌کنم',
  'من وقتی کاری را انجام می‌دهم، آن را با تمام علاقه و سرعت انجام می‌دهم',
  'من فکر می‌کنم یادگرفتن و تمرین سرگرمی‌ها و کارهای ذوقی جدید جالب است',
  'در مواردی که لازم باشد، من می‌توانم از دیگران ایراد بگیرم و به آن‌ها کنایه بزنم',
  'من دارای اهداف روشن و مشخصی هستم و برای دستیابی به آن‌ها طبق برنامه منظمی عمل می‌کنم',
  'مقاومت در برابر خواست‌ها و هوس‌های آنی برای من آسان نیست',
  'من از گذراندن تعطیلات خود در جاهای شلوغ و پرهیجان لذت نمی‌برم.',
  'من بحث و استدلال درباره مطالب فلسفی را کاری بی‌فایده و کسل‌کننده می‌دانم',
  'من ترجیح می‌دهم که در مورد خودم و موقعیت‌هایم حرفی نزنم',
  'من قبل از شروع به هر کاری مقدار زیادی وقت تلف می‌کنم',
  'احساس می‌کنم قادر هستم با بسیاری از مشکلات خود کنار بیایم',
  'من بعضی وقت‌ها حالات شادی یا نشاط بسیار شدیدی را تجربه کرده‌ام',
  'من معتقدم که قوانین و سیاست‌های اجتماعی باید تغییر کنند تا نیازهای یک دنیای در حال تحول را به خوبی منعکس سازند',
  'من از لحاظ نگرش‌های اجتماعی آدمی سخت‌گیر و بی‌گذشت هستم',
  'من قبل از اینکه تصمیمی بگیرم، در مورد جوانب مختلف مسأله به دقت فکر می‌کنم.',
  'من به ندرت احساس ترس و اضطراب می‌کنم',
  'من به آدمی خونگرم و خوش‌رو معروف هستم',
  'من زندگی تخیلی بسیار فعالی دارم',
  'من عقیده دارم که اکثر مردم اگر به آن‌ها اجازه داده شود، از آدم سوءاستفاده خواهند کرد',
  'من خود را درباره حوادث جاری مطلع نگه می‌دارم و معمولاً تصمیمات عاقلانه اتخاذ می‌کنم',
  'من به آدم جوشی و عصبی معروف هستم',
  'من معمولاً ترجیح می‌دهم کارها را به تنهایی انجام دهم',
  'تماشای صحنه‌های رقص باله یا هنرهای نمایشی جدید مرا خسته و کسل می‌کند',
  'من حتی اگر بخواهم نمی‌توانم کسی را گول بزنم',
  'من آدم بسیار منظم و با برنامه‌ای نیستم',
  'من به ندرت افسرده و غمگین می‌شوم',
  'من غالباً در گروه‌هایی که عضو بوده‌ام سمت رهبری را بر عهده داشته‌ام',
  'احساس و عاطفه‌ای که اشیای مختلف در من ایجاد می‌کنند برایم مهم است',
  'بعضی افراد فکر می‌کنند من آدم فاقد احساسات و حسابگری هستم',
  'من بدهی‌های خود را به موقع و به طور کامل می‌پردازم',
  'بعضی وقت‌ها طوری احساس خجالت کرده‌ام که دلم می‌خواسته خودم را از دیگران مخفی کنم',
  'ممکن است کار من کند باشد ولی با ثبات و یکنواخت است',
  'وقتی که روش صحیح انجام دادن کار را یافتم، به همان روش می‌چسبم و ادامه می‌دهم',
  'در نشان دادن خشم و عصبانیت درنگ و تأمل می‌کنم، حتی اگر احساس کنم حق با من است',
  'هرگاه برنامه‌ای برای اصلاح پاره‌ای از رفتارهای خود شروع کنم معمولاً بعد از چند روز آن را کنار می‌گذارم',
  'مقاومت در برابر وسوسه‌ها و خواهش‌های نفسانی برای من مشکل نیست',
  'من بعضی وقت‌ها کارهایی را انجام داده‌ام که هدف آن‌ها فقط هیجان و لذت بردن بوده است',
  'من از حل مسأله‌های مشکل یا معما لذت می‌برم',
  'من از بیشتر مردم بهتر هستم و این را می‌دانم',
  'آدم سازنده و مولدی هستم و همیشه مسئولیت‌های خود را به انجام می‌رسانم',
  'بعضی مواقع وقتی که تحت فشار روانی زیاد هستم، احساس می‌کنم که دارم از هم می‌پاشم',
  'من آدم خوشحال و امیدواری نیستم',
  'من معتقدم که برای اخذ تصمیم درباره موضوعات اخلاقی باید از رهبران مذهبی خود کسب تکلیف و تقلید کنیم',
  'هرچه در مورد افراد فقیر و سالمند انجام دهیم باز هم کم است',
  'گهگاه من اول عمل می‌کنم و بعد می‌اندیشم',
  'من اغلب دچار تنش بوده و عصبی هستم',
  'بیشتر مردم مرا فردی کم و بیش سرد و غیر اجتماعی می‌دانند',
  'من دوست ندارم وقتم را با خیالبافی تلف کنم',
  'فکر می‌کنم بیشتر مردمی که با آن‌ها در تماس هستم، افرادی درستکار و قابل اطمینان هستند',
  'من غالباً بدون آمادگی کافی در موقعیت‌های مختلف حاضر می‌شوم',
  'بیشتر مردم مرا آدمی زودرنج و بداخلاق نمی‌دانند',
  'اگر برای مدت طولانی تنها باشم، واقعاً احساس می‌کنم به افراد دیگر نیازمند هستم',
  'نظم و ترتیب خاصی که در هنر و طبیعت می‌بینم برای من بسیار جالب و شوق‌انگیز است',
  'صادق و درستکار بودن برای تجارت و کاسبی خوب نیست',
  'دوست دارم هر چیزی را در جای مخصوص آن نگهدارم تا جای آن را به خوبی بدانم',
  'من گاهی دچار احساس پشیمانی و گناهکاری شدید شده‌ام',
  'در جلسات جمعی من می‌گذارم دیگران بیشتر حرف‌ها را بزنند',
  'به ندرت به احساس آنی خودم توجه می‌کنم',
  'من غالباً سعی می‌کنم نسبت به افکار و احساسات دیگران آگاهی و احترام نشان دهم',
  'من گاهی در بازی شطرنج یا مسابقات تقلب می‌کنم',
  'اگر مردم مرا دست بیاندازند من زیاد احساس ناراحتی و خجالت نمی‌کنم',
  'من اغلب احساس می‌کنم که سرشار از نیرو و توان هستم',
  'من اغلب غذاهای جدید و ناآشنا را امتحان می‌کنم',
  'من اگر اشخاصی را دوست نداشته باشم آن را از آن‌ها مخفی می‌کنم',
  'من برای دستیابی به اهداف خود سخت تلاش می‌کنم',
  'وقتی به غذای مورد علاقه‌ام دسترسی پیدا کنم غالباً بیش از حد معمول می‌خورم',
  'من معمولاً از تماشای فیلم‌های منزجرکننده یا وحشتناک خودداری می‌کنم',
  'بعضی مواقع که مردم در مورد مسائل خیلی انتزاعی صحبت می‌کنند من علاقه‌ام را از دست می‌دهم',
  'من سعی می‌کنم آدم افتاده و فروتنی باشم',
  'من به زحمت می‌توانم خود را وادار به کاری کنم که باید انجام دهم',
  'من در مواقع اضطراری می‌توانم خونسردی خودم را حفظ کنم',
  'من گاهی بیش از اندازه احساس خوشبختی می‌کنم',
  'من معتقدم که عقاید متفاوت افراد جوامع دیگر در مورد حق و ناحق از نظر خود آن‌ها معتبر است',
  'من در مورد آدم‌هایی که در خیابان‌ها گدایی می‌کنند هیچ گونه احساس همدردی نمی‌کنم',
  'من همیشه قبل از اینکه دست به عملی بزنم پیامدهای آن را مورد توجه قرار می‌دهم',
  'من به ندرت درباره آینده احساس ترس و نگرانی می‌کنم',
  'من واقعاً از صحبت کردن با دیگران لذت می‌برم',
  'من از تمرکز حواس روی یک موضوع خیالی و بررسی امکانات مختلف ناشی از آن لذت می‌برم',
  'هرگاه شخصی در مورد من کار خوبی انجام می‌دهد نسبت به او احساس بدگمانی و سوءظن می‌کنم',
  'من به خاطر درستی قضاوتم به خود می‌بالم',
  'من اغلب نسبت به افرادی که با آن‌ها سروکار دارم احساس تنفر و بیزاری می‌کنم',
  'من کارهایی را ترجیح می‌دهم که بتوانم به تنهایی و بدون تحمل مزاحمت دیگران انجام دهم',
  'شعر تأثیر چندانی روی من ندارد',
  'از اینکه به عنوان آدم ریاکاری شناخته شوم متنفرم',
  'به نظر نمی‌رسد که هرگز بتوانم کارهای خود را نظم و ترتیب بدهم',
  'هرگاه اشتباهی رخ دهد یا عیب و ایرادی پیش بیاید من خودم را سرزنش می‌کنم',
  'افراد دیگر اغلب در تصمیم‌گیری خود از من کسب تکلیف یا الگوبرداری می‌کنند',
  'هیجانات و احساسات گوناگونی به من دست می‌دهد',
  'من به سخاوت و دست‌ودلبازی مشهور نیستم',
  'همیشه وقتی قول انجام دادن کاری را می‌دهم مردم می‌توانند به انجام گرفتن آن اطمینان کنند',
  'من اغلب نسبت به دیگران احساس حقارت می‌کنم',
  'من به اندازه دیگران چابک و سرزنده نیستم',
  'ترجیح می‌دهم وقتم را در محیط‌های مأنوس و آشنا بگذرانم',
  'وقتی شخصی به من توهین کند من فقط سعی می‌کنم او را ببخشم و فراموش کنم',
  'من احساس نمی‌کنم که مجبورم با دیگران رقابت نموده و از آنان بهتر باشم',
  'من به ندرت در مقابل خواست‌های آنی خود تسلیم می‌شوم',
  'من ترجیح می‌دهم در جاهایی باشم که کانون فعالیت و کار است',
  'من از سر و کله زدن با مسائل و معماهایی که ذهن آدم را به چالش وادار می‌کند لذت می‌برم',
  'من در مورد خودم نظر بسیار مثبتی دارم',
  'وقتی کاری را شروع می‌کنم معمولاً همیشه آن را به اتمام می‌رسانم',
  'غالباً تصمیم گرفتن و اتخاذ یک روش قطعی برای من مشکل است',
  'من خودم را آدم خیلی شنگول و سرزنده‌ای نمی‌دانم',
  'من معتقدم که وفاداری به آرمان‌ها و اصول مورد قبول خودم، بیش از آزادمنشی و بی‌تعصب بودن اهمیت دارد',
  'نیازهای انسانی افراد همیشه باید بر ملاحظات صرفاً اقتصادی اولویت داده شود',
  'من غالباً کارها را بدون تأمل قبلی و به خاطر یک انگیزه آنی انجام می‌دهم',
  'من اغلب نگران این هستم که مبادا کارها طبق نقشه و به درستی پیش نروند',
  'لبخند زدن به افراد غریبه و برقراری ارتباط با آن‌ها برای من آسان است',
  'هر وقت احساس کنم ذهنم در جهت خیال‌پردازی می‌رود معمولاً خودم را به کاری مشغول می‌کنم',
  'واکنش اولیه من به مردم آن است که به آن‌ها اعتماد کنم',
  'من ظاهراً در هیچ کاری موفق نمی‌شوم',
  'من خیلی به ندرت واقعاً عصبانی می‌شوم',
  'ترجیح می‌دهم تعطیلات خود را در یک ساحل شلوغ بگذرانم تا در یک کلبه دورافتاده',
  'انواع خاصی از موسیقی بیش از اندازه برای من شورانگیز هستند',
  'بعضی وقت‌ها مردم را با چرب‌زبانی به انجام دادن کارهای مورد نظر خودم وادار می‌کنم',
  'من معمولاً آدمی کم‌رو و زیاد سخت‌گیر و پرتوقع هستم',
  'من نسبت به خودم نظری منفی دارم',
  'ترجیح می‌دهم دنبال کارهای خودم را بگیرم تا اینکه رهبر گروه بشوم',
  'به ندرت متوجه خلق و عواطفی می‌شوم که محیط‌های مختلف به وجود می‌آورند',
  'بیشتر مردمی که می‌شناسم مرا دوست دارند',
  'من دقیقاً از اصول اخلاقی پیروی می‌کنم',
  'من در حضور رؤسای خود و افراد صاحب قدرت احساس آرامش و راحتی می‌کنم',
  'من معمولاً در حال عجله به نظر می‌رسم',
  'بعضی مواقع تنها برای اینکه کار تازه‌ای انجام داده باشم چیدمان اثاثیه خانه را تغییر می‌دهم',
  'اگر کسی با من شروع به دعوا کند من آماده‌ام جواب او را با دعوا بدهم',
  'من تلاش می‌کنم تمام چیزهایی را که می‌توانم، به دست آورم',
  'من گاهی آن‌قدر پرخوری می‌کنم که حالم بد می‌شود',
  'من عاشق ترس و هیجانی هستم که وسایل تفریحی پرسرعت یا کارهای پرریسک ایجاد می‌کنند',
  'من علاقه‌ای به تأمل و تفکر جدی درباره سرنوشت جهان یا انسان ندارم',
  'من احساس می‌کنم که مزیتی بر افراد دیگر ندارم',
  'وقتی در اجرای یک طرح با مشکل روبه‌رو می‌شوم تمایل پیدا می‌کنم طرح دیگری را شروع کنم',
  'در یک موقعیت بحرانی به خوبی می‌توانم خودم را کنترل و اداره کنم',
  'من آدم خوش‌مشرب، شاد و با روحیه‌ای هستم',
  'من خود را آدمی با سعه‌صدر می‌دانم که می‌تواند راه و رسم و طرز تفکر دیگران را به خوبی قبول نماید',
  'من معتقدم که همه انسان‌ها با ارزش و قابل احترام‌اند',
  'من به ندرت تصمیمی عجولانه می‌گیرم',
  'در مقایسه با بیشتر مردم من از چیزهای کمتری می‌ترسم',
  'من به دوستان خود وابستگی عاطفی زیادی دارم',
  'بچه که بودم هرگز از بازی‌هایی که مستلزم تقلید نقش دیگران باشد لذت نمی‌بردم',
  'من معمولاً در مورد افراد دیگر خوش‌بین هستم',
  'من فرد بسیار شایسته و کارایی هستم',
  'بعضی وقت‌ها نسبت به دیگران احساس خصومت و آزردگی کرده‌ام',
  'معمولاً معاشرت و گردهمایی‌های اجتماعی برای من ناخوشایند و کسل‌کننده هستند',
  'بعضی مواقع که شعری را می‌خوانم یا به اثری نگاه می‌کنم موجی از احساسات مرا در بر می‌گیرد',
  'من بعضی وقت‌ها با اعمال زور یا تملق مردم را به انجام دادن کارهای مورد نظرم وادار می‌کنم',
  'من در مورد تمیز کردن چیزها وسواس ندارم',
  'بعضی وقت‌ها زندگی به نظرم تیره و نومیدکننده می‌آید',
  'در موقع صحبت کردن با دیگران من غالباً بیشتر از دیگران حرف می‌زنم',
  'هم‌حس شدن با دیگران یعنی داشتن همان احساسی که دیگران دارند، برای من آسان است',
  'من خودم را آدم خیر و نیکوکاری می‌دانم',
  'من سعی می‌کنم کارهای خودم را با دقت انجام دهم تا الزامی برای تکرار آنها پیش نیاید',
  'اگر در مورد فردی حرف بدی زده باشم به سختی می‌توانم بار دیگر به روی او نگاه کنم',
  'همه زندگی و کارهای من با سرعت انجام می‌شود',
  'در موقع مسافرت ترجیح می‌دهم به جاهایی بروم که قبلاً آن‌ها را امتحان کرده و شناخته‌ام',
  'من آدم کله‌شق و سرسختی هستم',
  'سعی می‌کنم همه کارهای خودم را به بهترین نحو انجام دهم',
  'من بعضی مواقع کارهایی را بدون تأمل انجام می‌دهم و بعداً پشیمان می‌شوم',
  'من از رنگ‌های روشن و لباس‌های شاداب خوشم می‌آید',
  'من کنجکاوی فکری زیادی دارم',
  'من ترجیح می‌دهم از دیگران تمجید کنم تا اینکه خودم مورد تمجید قرار گیرم',
  'آن‌قدر خرده‌کاری برای انجام دادن وجود دارد که گاهی همه آن‌ها را نادیده می‌گیرم',
  'در شرایطی که به نظر می‌رسد همه چیز غلط پیش می‌رود، من باز هم می‌توانم تصمیمات خوبی بگیرم',
  'من به ندرت برای توصیف تجارب خود از کلماتی چون فوق‌العاده استفاده می‌کنم',
  'فکر می‌کنم اگر شخصی در سن ۲۵ سالگی هنوز نداند به چه چیزهایی اعتقاد دارد باید در سلامت او شک کرد',
  'نسبت به افرادی که کمتر از من خوشبخت هستند احساس همدردی می‌کنم',
  'من قبل از رفتن به یک مسافرت به دقت برنامه‌ریزی می‌کنم',
  'بعضی مواقع افکار ترسناکی به ذهن من می‌آیند',
  'من نسبت به همکاران خود نوعی علاقه و مسئولیت احساس می‌کنم',
  'من نمی‌توانم اجازه دهم افکارم در هر جهتی که می‌خواهند سیر کنند',
  'من به طبیعت و ذات نیک انسان بسیار اعتقاد دارم',
  'من در کار خود فردی مؤثر و کارآمد هستم',
  'حتی آزردگی‌ها و ناراحتی‌های خیلی کوچک می‌توانند در من احساس محرومیت ایجاد کنند',
  'من از میهمانی‌های بزرگ و پرجمعیت لذت می‌برم',
  'من از خواندن اشعاری که بر احساسات تأکید دارند بیشتر لذت می‌برم تا اشعاری که صرفاً داستان می‌گویند',
  'من از زیرکی خودم در کنترل و اداره مردم به خود می‌بالم',
  'من وقت زیادی را برای پیدا کردن اشیایی که در جای اشتباه گذاشته‌ام، می‌گذرانم',
  'بیشتر وقت‌ها که کارها طبق نقشه پیش نمی‌روند احساس دلسردی می‌کنم و می‌خواهم آن‌ها را رها کنم',
  'قبول مسئولیت اداره یا رهبری یک موقعیت برای من آسان نیست',
  'اشیای غیرعادی از قبیل بعضی عطرها می‌توانند احساسات و عواطف شدیدی در من ایجاد کنند',
  'اگر بتوانم به دیگران کمک کنم به آسانی و بدون درخواست آن‌ها این کار را انجام می‌دهم',
  'من واقعاً باید بیمار باشم تا یک روز بر سر کار حاضر نشوم',
  'وقتی آشنایان من کار اشتباهی انجام می‌دهند، به جای آن‌ها من احساس خجالت می‌کنم',
  'من شخص بسیار فعالی هستم',
  'من وقتی به جایی می‌روم از همان مسیر همیشگی استفاده می‌کنم',
  'من اغلب با اعضای خانواده و همکارانم بگو مگو دارم',
  'من از جمله افراد معتاد به کار هستم که نمی‌توانند هرگز بیکار بنشینند',
  'من همیشه می‌توانم احساساتم را کنترل کنم',
  'در حوادث ورزشی دوست دارم جزیی از جمعیت باشم و مثل بقیه رفتار کنم',
  'من علائق فکری وسیع و متنوعی دارم',
  'من آدم مهم و برتری هستم',
  'من آدم بسیار باانضباطی هستم و می‌توانم خود را خوب کنترل کنم',
  'من از لحاظ عاطفی فردی کاملاً باثبات و متعادل هستم',
  'من زود خنده‌ام می‌گیرد',
  'به عقیده من فلسفه جدید آزادی فردی بدون قید، فلسفه قابل قبولی نیست',
  'ترجیح می‌دهم دیگران مرا فردی دل‌رحم و خطابخش بشناسند تا صرفاً طرفدار اجرای سخت‌گیرانه عدالت.',
  'من قبل از پاسخ دادن به هر سؤال به دقت درباره آن فکر می‌کنم.',
];

export const NEO_FACETS = NEO_240_FACETS;

export const NEO_DOMAINS_INFO: Record<
  NeoDomainCode,
  {
    code: NeoDomainCode;
    name: string;
    persianName: string;
    high: string;
    mid: string;
    low: string;
  }
> = {
  N: {
    code: 'N',
    name: 'Neuroticism',
    persianName: 'روان‌نژندی / حساسیت هیجانی',
    high: 'حساسیت بالاتر نسبت به استرس و تجربه عمیق‌تر هیجان‌هایی مانند اضطراب، ناکامی و خودانتقادی.',
    mid: 'ثبات هیجانی متعادل؛ شدت واکنش‌ها متناسب با شرایط واقعی زندگی تغییر می‌کند.',
    low: 'ثبات عاطفی و آرامش بالا، انعطاف در برابر فشارها و گرایش کمتر به آشفتگی.',
  },
  E: {
    code: 'E',
    name: 'Extraversion',
    persianName: 'برون‌گرایی / جامعه‌پذیری',
    high: 'گرایش بالا به معاشرت، پویایی، ابراز وجود، ارتباطات گسترده و تجربه شور و هیجان مثبت.',
    mid: 'تعادل مناسب میان حضور اجتماعی و نیاز به خلوت فردی متناسب با شرایط.',
    low: 'گرایش به آرامش، خلوت، استقلال و فعالیت‌های فردی عمیق؛ تمرکز بیشتر بر دنیای درونی.',
  },
  O: {
    code: 'O',
    name: 'Openness to Experience',
    persianName: 'گشودگی به تجربه / انعطاف‌پذیری',
    high: 'کنجکاوی ذهنی فراوان، تخیل پویا، علاقه عمیق به هنر و استقبال از ایده‌های نوآورانه.',
    mid: 'ترکیب متوازنی از علاقه به تجربه‌های تازه همراه با احترام به روش‌های تثبیت‌شده.',
    low: 'ترجیح روش‌های عملی، مأنوس و قابل پیش‌بینی؛ تمرکز بر کاربرد عینی امور.',
  },
  A: {
    code: 'A',
    name: 'Agreeableness',
    persianName: 'دلپذیر بودن / توافق‌پذیری',
    high: 'همدلی بالا، نوع‌دوستی، اعتماد به دیگران، همکاری صمیمانه و توجه عمیق به احساسات دیگران.',
    mid: 'توافق‌پذیری متعادل؛ ایجاد توازن میان منافع فردی و جمعی متناسب با موقعیت.',
    low: 'استقلال فکری و رفتاری، صراحت و نگاه تحلیلی-رقابتی در روابط بین‌فردی.',
  },
  C: {
    code: 'C',
    name: 'Conscientiousness',
    persianName: 'باوجدان بودن / مسئولیت‌پذیری',
    high: 'هدف‌مندی، پشتکار، برنامه‌ریزی دقیق، وقت‌شناسی و پایبندی بالا به تعهدات.',
    mid: 'سطح مطلوبی از مسئولیت‌پذیری و سازمان‌دهی بدون کمال‌گرایی افراطی.',
    low: 'انعطاف‌پذیری بالا، خودجوشی در عمل و نیاز بیشتر به ساختارهای بیرونی سبک.',
  },
};

export const NEO_OPTIONS = [
  { val: 4, label: 'کاملاً موافقم', sub: 'کاملاً با ویژگی من هم‌خوان است' },
  { val: 3, label: 'موافقم', sub: 'تا حد زیادی صادق است' },
  { val: 2, label: 'نظری ندارم', sub: 'خنثی یا بینابین' },
  { val: 1, label: 'مخالفم', sub: 'تا حد زیادی صادق نیست' },
  { val: 0, label: 'کاملاً مخالفم', sub: 'اصلاً با ویژگی من هم‌خوان نیست' },
];

export function NeoQuizPage() {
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
    new Array(NEO_240_QUESTIONS.length).fill(null),
  );

  const { savedDraft, persistDraft, clearDraft } = useQuizDraft<number | null>(
    'NEO240',
    user?.id,
    NEO_240_QUESTIONS.length,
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
    if (nextIdx > 0 && nextIdx % 30 === 0 && !shownMilestones.includes(nextIdx)) {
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

    if (currentIndex < NEO_240_QUESTIONS.length - 1) {
      const targetNext = currentIndex + 1;
      window.setTimeout(() => {
        advanceTo(targetNext, updated);
      }, 220);
    }
  };

  const handleNext = () => {
    if (answers[currentIndex] === null) {
      setNotice('لطفاً یکی از گزینه‌ها را برای این عبارت انتخاب فرمایید.');
      return;
    }
    setNotice('');
    if (currentIndex < NEO_240_QUESTIONS.length - 1) {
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
    setAnswers(new Array(NEO_240_QUESTIONS.length).fill(null));
    setConsent(false);
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useQuizKeyboardShortcuts({
    enabled: screen === 'quiz' && !showBreak,
    optionCount: NEO_OPTIONS.length,
    onSelectIndex: (idx) => handleSelectOption(NEO_OPTIONS[idx].val),
    onNext: handleNext,
    onPrev: handlePrev,
    canNext: answers[currentIndex] !== null,
    canPrev: currentIndex > 0,
  });

  // Verified Costa & McCrae Form S scoring (exact per-item facet & reverse keying)
  const { facetScores, domainScores, validity } = scoreNeo240(answers);
  const domainOrder: NeoDomainCode[] = ['N', 'E', 'O', 'A', 'C'];

  const getDomainCategory = (sc: number) => {
    if (sc < 73) return 'پایین';
    if (sc <= 119) return 'متوسط';
    return 'بالا';
  };

  const getFacetCategory = (sc: number) => {
    if (sc <= 10) return 'پایین';
    if (sc < 22) return 'متوسط';
    return 'بالا';
  };

  const answeredCount = answers.filter((a) => a !== null).length;
  const currentQuestionText = NEO_240_QUESTIONS[currentIndex];

  useEffect(() => {
    if (screen !== 'result' || resultSavedRef.current) return;
    resultSavedRef.current = true;

    const resultSummary = `عوامل پنج‌گانه: روان‌نژندی (N: ${domainScores.N}/۱۹۲ - ${getDomainCategory(
      domainScores.N,
    )}) | برون‌گرایی (E: ${domainScores.E}/۱۹۲ - ${getDomainCategory(
      domainScores.E,
    )}) | گشودگی (O: ${domainScores.O}/۱۹۲ - ${getDomainCategory(
      domainScores.O,
    )}) | توافق‌پذیری (A: ${domainScores.A}/۱۹۲ - ${getDomainCategory(
      domainScores.A,
    )}) | مسئولیت‌پذیری (C: ${domainScores.C}/۱۹۲ - ${getDomainCategory(
      domainScores.C,
    )}) | وضعیت اعتبار: ${validity.isInvalid ? 'نامعتبر' : 'معتبر'}`;

    void import('../assessments/analysisEngine').then(({ buildStoredAssessmentDetails }) =>
      saveAssessmentResult({
        testType: 'NEO (پرسشنامه جامع ۲۴۰ سؤالی شخصیت)',
        result: resultSummary,
        details: buildStoredAssessmentDetails('NEO240', {
          domainScores,
          facetScores,
          validity,
        }),
      }),
    );
  }, [screen, domainScores.N, domainScores.E, domainScores.O, domainScores.A, domainScores.C, validity.isInvalid]);

  return (
    <main className="container dass21-page">
      <div className="max-w-[880px] mx-auto">
        <QuizBackLink />

        {screen === 'intro' && (
          <Reveal className="dass-card">
            <QuizIntroHero
              testKey="NEO240"
              disclaimerText="در این پرسشنامه پاسخ «درست» یا «غلط» وجود ندارد. چون این آزمون ۲۴۰ گویه دارد، در هر ۳۰ سؤال یک مکث کوتاه تنفسی برای آرامش ذهن پیش‌بینی شده و پاسخ‌های شما به‌صورت خودکار ذخیره می‌شوند."
              isLoggedIn={Boolean(user)}
              savedDraftCount={savedDraft?.answers.filter((a) => a !== null).length || 0}
              onResumeDraft={handleResumeDraft}
              onDiscardDraft={clearDraft}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {domainOrder.map((dKey) => (
                  <div
                    key={dKey}
                    className="p-3 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-1"
                  >
                    <span className="inline-block text-[11px] font-extrabold text-[var(--pnh-primary-text)]">
                      عامل {dKey}
                    </span>
                    <div className="text-xs font-bold text-[var(--pnh-text)]">
                      {NEO_DOMAINS_INFO[dKey].persianName}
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
                دستورالعمل آزمون را مطالعه کردم و با آرامش و صداقت آماده پاسخ‌گویی به ۲۴۰ سؤال هستم.
              </span>
            </label>

            <button
              type="button"
              className="btn-primary-pill mt-5 w-full"
              onClick={handleStart}
              disabled={!consent}
            >
              {user ? 'شروع آزمون جامع ۲۴۰ سؤالی NEO PI-R' : 'ورود / ثبت‌نام برای شروع آزمون'}
            </button>
          </Reveal>
        )}

        {screen === 'quiz' && (
          <Reveal className="dass-card">
            <QuizProgressStudio
              testKey="NEO240"
              currentIndex={currentIndex}
              totalQuestions={NEO_240_QUESTIONS.length}
              answeredCount={answeredCount}
              sectionLabel={`بخش ${Math.min(8, Math.floor(currentIndex / 30) + 1).toLocaleString('fa-IR')} از ۸`}
              onOpenBreak={() => setShowBreak(true)}
            />

            {showBreak ? (
              <BreathingBreakCard
                answeredCount={answeredCount}
                totalQuestions={NEO_240_QUESTIONS.length}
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
                    تا چه اندازه این عبارت با ویژگی‌های معمول شخصیتی شما هم‌خوانی دارد؟
                  </p>
                  <h2 className="question-text">{currentQuestionText}</h2>

                  <div className="options-group">
                    {NEO_OPTIONS.map((opt, idx) => {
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
                          <span className="option-label">
                            <span className="block">{opt.label}</span>
                            <span className="block text-xs font-normal text-[var(--pnh-text-muted)]">
                              {opt.sub}
                            </span>
                          </span>
                          <span className="option-scale-dots" aria-hidden="true">
                            {NEO_OPTIONS.map((_, dotIdx) => (
                              <span
                                key={dotIdx}
                                className={`option-scale-dot ${dotIdx <= 4 - idx ? 'filled' : ''}`}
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
                    {currentIndex === NEO_240_QUESTIONS.length - 1 ? 'مشاهده کارنامه و تفسیر علمی' : 'سؤال بعدی'}
                  </button>
                </div>

                <div className="quiz-keyboard-hint">
                  <span>کلیدهای ۱ تا ۵ برای انتخاب سریع گزینه · کلیدهای جهت‌دار برای جابه‌جایی</span>
                </div>

                <div className="mt-6 p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
                  <div className="flex justify-between text-xs font-bold text-[var(--pnh-text-muted)] mb-2.5">
                    <span>دسترسی سریع به سؤالات (۲۴۰ گویه):</span>
                    <span>
                      {answeredCount.toLocaleString('fa-IR')} از ۲۴۰ پاسخ داده شده
                    </span>
                  </div>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(30px,1fr))] gap-1 max-h-[150px] overflow-y-auto p-1">
                    {NEO_240_QUESTIONS.map((_, idx) => {
                      const isAnswered = answers[idx] !== null;
                      const isCurrent = idx === currentIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`h-7 rounded-[5px] text-[10.5px] font-bold cursor-pointer border transition-colors ${
                            isCurrent
                              ? 'bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] border-transparent'
                              : isAnswered
                                ? 'bg-[var(--pnh-success-bg)] text-[var(--pnh-success)] border-[var(--pnh-success-border)]'
                                : 'bg-[var(--pnh-surface)] text-[var(--pnh-text-muted)] border-[var(--pnh-border)]'
                          }`}
                        >
                          {(idx + 1).toLocaleString('fa-IR')}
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
            <QuizPrintHeader testKey="NEO240" />

            <h1 className="dass-title">کارنامه جامع شخصیت NEO PI-R</h1>
            <p className="dass-subtitle">
              بر اساس کلید استاندارد کوستا و مک‌کری (فرم S)، نمرات ۵ عامل اصلی، ۳۰ خرده‌مقیاس و شاخص‌های اعتبارسنجی پاسخنامه محاسبه شده‌اند.
            </p>

            {/* 5 Domains Summary Grid */}
            <div className="result-grid">
              {domainOrder.map((dKey) => {
                const domain = NEO_DOMAINS_INFO[dKey];
                const score = domainScores[dKey];
                const cat = getDomainCategory(score);
                return (
                  <div key={dKey} className="result-item">
                    <div className="result-scale-label">
                      عامل {dKey}: {domain.persianName}
                    </div>
                    <div className="result-score-text">
                      {score.toLocaleString('fa-IR')} از ۱۹۲
                    </div>
                    <div className="level-badge level-normal">سطح {cat}</div>
                  </div>
                );
              })}
            </div>

            {/* Scientific Analysis Card (Validity + Radar + Circumplex + Facet Peaks + Therapist Brief) */}
            <SmartAnalysisCard
              testType="NEO240"
              data={{
                domainScores,
                facetScores,
                validity,
              }}
            />

            {/* Complete 30 Facets Breakdown */}
            <div className="space-y-4 pt-2">
              <h3 className="text-base font-extrabold text-[var(--pnh-text)] flex items-center gap-2 m-0">
                <Layers className="w-4 h-4 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                <span>جدول تفصیلی ۳۰ خرده‌مقیاس تخصصی (Facets)</span>
              </h3>

              <div className="space-y-4">
                {domainOrder.map((dKey) => {
                  const domain = NEO_DOMAINS_INFO[dKey];
                  const facetsInDomain = NEO_240_FACETS.filter((f) => f.domain === dKey);
                  return (
                    <div
                      key={dKey}
                      className="p-5 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--pnh-divider)]">
                        <h4 className="text-sm sm:text-base font-extrabold text-[var(--pnh-text)] m-0">
                          خرده‌مقیاس‌های {domain.persianName} ({dKey})
                        </h4>
                        <span className="text-xs font-bold text-[var(--pnh-primary-text)]">
                          مجموع عامل: {domainScores[dKey].toLocaleString('fa-IR')} از ۱۹۲
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {facetsInDomain.map((f) => {
                          const fScore = facetScores[f.code];
                          const fCat = getFacetCategory(fScore);
                          const fPct = Math.round((fScore / 32) * 100);
                          return (
                            <div
                              key={f.code}
                              className="p-3.5 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <strong className="text-xs sm:text-sm text-[var(--pnh-text)]">
                                  {f.code}: {f.name}
                                </strong>
                                <span className="px-2 py-0.5 rounded-full bg-[var(--pnh-surface-muted)] text-[11px] font-bold text-[var(--pnh-primary-text)] shrink-0">
                                  {fCat} ({fScore.toLocaleString('fa-IR')}/۳۲)
                                </span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-[var(--pnh-surface-muted)] overflow-hidden" dir="ltr">
                                <div
                                  className="h-full rounded-full bg-[var(--pnh-primary-strong)]"
                                  style={{ width: `${fPct}%` }}
                                />
                              </div>
                              <p className="text-[11.5px] text-[var(--pnh-text-muted)] leading-relaxed m-0">
                                {f.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <QuizResultFooter
              ctaTitle="می‌خواهید نقشه ۳۰ خرده‌مقیاس خود را در جلسه تخصصی بررسی کنید؟"
              onRestart={handleRestart}
            />
          </Reveal>
        )}
      </div>
    </main>
  );
}
