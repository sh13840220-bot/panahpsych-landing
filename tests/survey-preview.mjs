// Standalone, loopback-only demo. No real accounts, payment gateways or production database.
import { createServer } from 'vite';
import { setup, researcher, participant, other } from './survey-db.mjs';

const { call, publish, db } = await setup();
const catalog = [
  [
    'sleep',
    'کیفیت خواب و استفاده از موبایل',
    'رابطهٔ عادت‌های شبانه و استفاده از تلفن همراه با کیفیت خواب دانشجویان',
    'پیش از خواب از تلفن همراه استفاده می‌کنم.',
    10,
    120,
    76,
  ],
  [
    'education',
    'انگیزه و فرسودگی تحصیلی',
    'بررسی تأثیر حجم درس‌ها و حمایت آموزشی بر انگیزهٔ دانشجویان',
    'برای شروع کارهای دانشگاهی انگیزه دارم.',
    15,
    200,
    125,
  ],
  [
    'relationships',
    'روابط عاطفی و سبک دلبستگی',
    'بررسی نقش اعتماد و گفت‌وگو در احساس امنیت در روابط عاطفی',
    'در رابطهٔ نزدیک می‌توانم از احساساتم حرف بزنم.',
    12,
    150,
    48,
  ],
  [
    'health',
    'ذهن‌آگاهی و آرامش روزمره',
    'مطالعهٔ ارتباط توجه به لحظهٔ حال با احساس آرامش در طول روز',
    'هنگام انجام کارها به تنفسم توجه می‌کنم.',
    6,
    80,
    52,
  ],
  [
    'work',
    'تعادل بین کار و زندگی',
    'بررسی تجربهٔ افراد شاغل از مرز بین ساعات کاری و زمان شخصی',
    'بعد از کار برای خودم وقت کافی دارم.',
    8,
    100,
    25,
  ],
  [
    'lifestyle',
    'عادت‌های روزانه و نشاط',
    'نقش فعالیت‌های روزمره و اوقات فراغت در تجربهٔ شادی',
    'برای فعالیت‌های مورد علاقه‌ام وقت می‌گذارم.',
    5,
    120,
    90,
  ],
];
const prompts = [
  'برای استراحت در طول روز زمان مشخصی دارم.',
  'در بیشتر روزها سرحال از خواب بیدار می‌شوم.',
  'در هفتهٔ گذشته برای فعالیت‌های موردعلاقه‌ام وقت داشتم.',
  'در کارهای روزمره تمرکز کافی دارم.',
  'برنامهٔ روزانه‌ام قابل پیش‌بینی است.',
  'با دوستانم دربارهٔ نگرانی‌هایم حرف می‌زنم.',
  'در پایان روز از عملکردم رضایت دارم.',
  'زمانی را در فضای باز می‌گذرانم.',
  'برای فردا برنامه‌ریزی می‌کنم.',
  'با تغییر برنامه‌ها به‌راحتی کنار می‌آیم.',
  'در انجام کارها از اطرافیانم کمک می‌گیرم.',
  'برای یادگیری چیزهای جدید انرژی دارم.',
  'می‌توانم به کارهای غیرضروری نه بگویم.',
  'بین کارهای طولانی استراحت کوتاه دارم.',
];
for (const [category, title, description, first, n, target, received] of catalog.reverse()) {
  const questions = [first, ...prompts].slice(0, n).map((text) => ({ text, kind: 'scale' }));
  const id = await call(
    other,
    'survey_create',
    JSON.stringify({ title, category, description, questions, target }),
    n * target * 50,
  );
  await publish(id, other, String(n));
  await db.query('update student_surveys set received=$1 where id=$2', [received, id]);
}
const actions = {
  survey_home: (user, p) => call(user, 'survey_home', p.sid),
  survey_create: (user, p) => call(user, 'survey_create', JSON.stringify(p.payload), p.quoted_fee),
  survey_submit: (user, p) => call(user, 'survey_submit', p.sid, JSON.stringify(p.responses)),
  survey_results: (user, p) => call(user, 'survey_results', p.sid, p.after_position),
  pay: (user, p) => publish(p.sid, user),
};
const server = await createServer({
  server: { host: '127.0.0.1', port: 5180, strictPort: true },
  plugins: [
    {
      name: 'local-survey-demo',
      transformIndexHtml() {
        return [{ tag: 'meta', attrs: { name: 'survey-demo', content: 'true' } }];
      },
      configureServer(vite) {
        vite.middlewares.use('/__survey', async (req, res) => {
          if (req.method !== 'POST' || req.headers.origin !== 'http://127.0.0.1:5180') {
            res.writeHead(403);
            res.end();
            return;
          }
          try {
            let raw = '';
            for await (const chunk of req) {
              raw += chunk;
              if (raw.length > 500000) throw Error('size');
            }
            const { name, params, role } = JSON.parse(raw);
            if (!Object.hasOwn(actions, name)) throw Error('unknown');
            const data = await actions[name](role === 'participant' ? participant : researcher, params);
            res.end(JSON.stringify({ data }));
          } catch (e) {
            res.end(JSON.stringify({ error: e.message }));
          }
        });
      },
    },
  ],
});
await server.listen();
console.log('http://127.0.0.1:5180/surveys');
