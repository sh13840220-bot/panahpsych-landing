import { clearDraft, loadFiles, readDraft, saveDraft, saveFiles } from '../draft';
import React from 'react';
import { Link, useSearchParams as useIntakeParams } from 'react-router-dom';
import {
  BookOpen,
  Check,
  FlaskConical,
  Heart,
  HeartHandshake,
  Lock,
  Shield,
  Sprout,
  UserRound,
} from 'lucide-react';
import { Reveal, StaggerGrid, StaggerItem } from '../components/Reveal';
import { Footer } from '../components/Footer';
import CypressTreeAchievements from '../components/CypressTreeAchievements';
import { Badge, Button, Card, Container, Section } from '../ui';
import { supabase as intakeClient } from '../lib/supabase';

export function CollaborationPage() {
  const [params]=useIntakeParams()
  if(params.get('apply')==='1')return <TherapistIntake/>
  return (
    <>
      <main className="pt-[112px] sm:pt-[132px]">
        {/* Hero Section */}
        <section className="py-10 sm:py-14">
          <Container className="text-center space-y-5">
            <Reveal delay={0.05} className="flex justify-center">
              <Badge tone="neutral" className="px-4 py-1.5 text-sm">
                <Heart className="w-4 h-4 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                <span>راهنمای آغاز همکاری درمانگران • نسخه ۲.۰</span>
              </Badge>
            </Reveal>

            <Reveal delay={0.1}>
              <h1 className="font-[var(--pnh-font-display)] font-black text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.3] text-[var(--pnh-text)]">
                به پناه خوش آمدید
              </h1>
            </Reveal>

            <Reveal delay={0.15}>
              <p className="max-w-2xl mx-auto text-base sm:text-lg text-[var(--pnh-text-muted)] leading-relaxed">
                راهنمای جامع آشنایی با ارزش‌ها، فرآیندها و استانداردهای همکاری درمانگران در پناه
              </p>
            </Reveal>

            <Reveal delay={0.2} className="pt-3">
              <div className="max-w-xl mx-auto px-6 py-4 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] border-s-4 border-s-[var(--pnh-primary-strong)] shadow-[var(--pnh-shadow-sm)] text-base sm:text-lg font-medium text-[var(--pnh-text)]">
                «هر مراجعه، فرصتی برای تغییر یک زندگی است.»
              </div>
            </Reveal>
          </Container>
        </section>

        {/* Founder Letter Section */}
        <Section>
          <Container size="md">
            <Reveal>
              <Card variant="glass" padding="lg" className="space-y-6 text-start">
                <div className="flex items-center gap-3.5 pb-4 border-b border-[var(--pnh-divider)]">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[var(--pnh-text)]">
                      چند کلمه از طرف بنیان‌گذار پناه
                    </h2>
                    <span className="text-sm text-[var(--pnh-text-muted)]">
                      پیام خوش‌آمدگویی سینا هاشمی
                    </span>
                  </div>
                </div>

                <div className="space-y-4 text-[16px] leading-[1.95] text-[var(--pnh-text)] max-w-[70ch]">
                  <p>سلام.</p>
                  <p>
                    اگر این راهنما را می‌خوانید، احتمالاً به همکاری با پناه فکر می‌کنید و از همین حالا بابت وقتی که برای آشنایی با ما گذاشته‌اید از شما صمیمانه سپاسگزاریم.
                  </p>

                  <div className="my-4 px-5 py-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-center font-bold text-base sm:text-lg text-[var(--pnh-text)]">
                    «چرا مراجعه به روانشناس، با وجود نیاز بسیاری از مردم، هنوز برای خیلی‌ها سخت، ترسناک یا همراه با قضاوت است؟»
                  </div>

                  <p>
                    ما در پناه باور داریم که سلامت روان نباید یک موضوع لوکس یا دور از دسترس باشد. همان‌طور که مراجعه به پزشک برای سلامت جسم طبیعی است، مراجعه به روانشناس هم باید بخشی عادی و محترمانه از مراقبت از خود باشد. پناه تلاش می‌کند این مسیر را برای مردم ساده‌تر، امن‌تر و قابل اعتمادتر کند.
                  </p>
                  <p>
                    اگر شما هم به این نگاه باور دارید، بسیار خرسندیم که شاید بخشی از این مسیر ارزشمند را کنار هم طی کنیم.
                  </p>

                  <div className="pt-4 text-end font-bold text-[var(--pnh-text)] text-base">
                    با احترام
                    <br />
                    <span className="text-sm font-medium text-[var(--pnh-text-muted)]">
                      سینا هاشمی — بنیان‌گذار پناه
                    </span>
                  </div>
                </div>
              </Card>
            </Reveal>
          </Container>
        </Section>

        {/* What is Panah? Section */}
        <Section>
          <Container className="space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">
                پناه دقیقاً چیست؟
              </h2>
              <p className="text-base text-[var(--pnh-text-muted)]">
                شفافیت در ماموریت و مسئولیت ما
              </p>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-6" staggerDelay={0.12}>
              <StaggerItem className="lg:col-span-8">
                <Card variant="glass" padding="lg" className="h-full space-y-5 text-start">
                  <h3 className="text-xl font-bold text-[var(--pnh-text)]">
                    یک پلتفرم تخصصی و ارتباطی
                  </h3>
                  <p className="text-base leading-[1.9] text-[var(--pnh-text-muted)]">
                    پناه یک <strong>کلینیک روانشناسی</strong> یا جایگزین <strong>روانشناس</strong> نیست؛ بلکه پلتفرمی حرفه‌ای است که زیرساخت لازم برای ارتباط شفاف، امن و بدون قضاوت میان مراجعین و متخصصان را فراهم می‌آورد.
                  </p>
                  <ul className="space-y-3 list-none p-0">
                    {[
                      'انتخاب روانشناس مناسب را ساده‌تر کند.',
                      'مراجعه به روانشناس را در جامعه عادی‌تر کند.',
                      'با تولید محتوای علمی، سواد سلامت روان را ارتقا دهد.',
                      'میان مراجع و درمانگر، ارتباطی امن، محرمانه و شفاف ایجاد کند.',
                    ].map((item, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-[15px] text-[var(--pnh-text)]">
                        <span className="w-6 h-6 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] inline-flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </StaggerItem>

              <StaggerItem className="lg:col-span-4">
                <Card
                  variant="surface"
                  padding="lg"
                  className="h-full flex flex-col justify-center items-start gap-4 text-start"
                >
                  <div className="w-12 h-12 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Shield className="w-6 h-6" strokeWidth={1.7} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--pnh-text)]">اصل حریم خصوصی</h3>
                  <p className="text-[15px] text-[var(--pnh-text-muted)] leading-relaxed">
                    امنیت داده‌ها، رازپوشی حرفه‌ای و احترام به حریم خصوصی مراجعه‌کننده و درمانگر، شالوده اصلی تمام خدمات پناه را تشکیل می‌دهد.
                  </p>
                </Card>
              </StaggerItem>
            </StaggerGrid>
          </Container>
        </Section>

        {/* Our Values Section */}
        <Section>
          <Container className="space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">ارزش‌های ما</h2>
              <p className="text-base text-[var(--pnh-text-muted)]">
                چارچوبی که تمام مسیر ما را هدایت می‌کند
              </p>
            </Reveal>

            <StaggerGrid
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
              staggerDelay={0.1}
            >
              <StaggerItem>
                <Card variant="surface" interactive padding="md" className="h-full space-y-3 text-start">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <FlaskConical className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--pnh-text)]">علم قبل از وایرال شدن</h3>
                  <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                    تلاش می‌کنیم محتوایی منتشر کنیم که جذاب باشد، اما هرگز از دقت علمی و استانداردهای حرفه‌ای فاصله نگیرد.
                  </p>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" interactive padding="md" className="h-full space-y-3 text-start">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Lock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--pnh-text)]">احترام به محرمانگی</h3>
                  <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                    اعتماد مراجعین و درمانگران، ارزشمندترین و غیرقابل جایگزین‌ترین دارایی پناه است.
                  </p>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" interactive padding="md" className="h-full space-y-3 text-start">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Heart className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--pnh-text)]">تجربه بهتر برای مراجع</h3>
                  <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                    ساخت فضایی امن و آرام؛ از اولین پیام کاربر تا پایان جلسات مشاوره و پیگیری.
                  </p>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" interactive padding="md" className="h-full space-y-3 text-start">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Sprout className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--pnh-text)]">رشد درمانگران</h3>
                  <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                    ما باور داریم رشد پناه بدون رشد، پیشرفت، امنیت خاطر و رضایت درمانگران معنا ندارد.
                  </p>
                </Card>
              </StaggerItem>
            </StaggerGrid>
          </Container>
        </Section>

        {/* Why Collaborate with Panah? - Cypress Tree Section */}
        <Section>
          <Container className="space-y-8">
            <Reveal className="text-center">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">
                چرا با پناه همکاری کنیم؟
              </h2>
            </Reveal>

            <CypressTreeAchievements />
          </Container>
        </Section>

        {/* 5-Step Process Timeline Section */}
        <Section>
          <Container className="space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">فرآیند همکاری</h2>
              <p className="text-base text-[var(--pnh-text-muted)]">مراحل ساده و شفاف آغاز فعالیت</p>
            </Reveal>

            <StaggerGrid
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
              staggerDelay={0.08}
            >
              {[
                { num: '۱', title: 'تکمیل فرم', desc: 'تکمیل اطلاعات اولیه و رزومه در فرم همکاری' },
                { num: '۲', title: 'بررسی مدارک', desc: 'بررسی مدارک تحصیلی و مجوزهای نظام مشاوره' },
                { num: '۳', title: 'امضای قرارداد', desc: 'تنظیم و امضای قرارداد شفاف و دوطرفه' },
                { num: '۴', title: 'شروع همکاری', desc: 'فعال‌سازی پروفایل تخصصی در سامانه پناه' },
                { num: '۵', title: 'معرفی مراجع', desc: 'آغاز ارجاع مراجعین متناسب با حوزه تخصصی' },
              ].map((step, idx) => (
                <StaggerItem key={idx}>
                  <Card variant="surface" padding="md" className="h-full text-center space-y-3">
                    <div className="w-11 h-11 mx-auto rounded-full bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] flex items-center justify-center text-lg font-bold">
                      {step.num}
                    </div>
                    <h3 className="text-base font-bold text-[var(--pnh-text)]">{step.title}</h3>
                    <p className="text-xs sm:text-[13.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                      {step.desc}
                    </p>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </Container>
        </Section>

        {/* Mutual Expectations Section */}
        <Section>
          <Container size="md" className="space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">
                آنچه از هم انتظار داریم
              </h2>
              <p className="text-base text-[var(--pnh-text-muted)]">
                تعهدات متقابل برای ساخت تجربه‌ای اثربخش
              </p>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.12}>
              <StaggerItem>
                <Card variant="surface" padding="lg" className="h-full space-y-5 text-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                      <UserRound className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-[var(--pnh-text)]">انتظارات از درمانگر</h3>
                  </div>
                  <ul className="space-y-3 list-none p-0">
                    {[
                      'رفتار کاملاً حرفه‌ای و رعایت اخلاق درمان',
                      'احترام به مراجع در تمام مراحل درمان',
                      'پایبندی دقیق به اصول و شواهد علمی',
                      'نظم و انضباط در برگزاری به‌موقع جلسات',
                    ].map((text, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-[15px] text-[var(--pnh-text)]">
                        <Check className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" padding="lg" className="h-full space-y-5 text-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                      <HeartHandshake className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-[var(--pnh-text)]">تعهدات پناه</h3>
                  </div>
                  <ul className="space-y-3 list-none p-0">
                    {[
                      'تسویه‌حساب شفاف، دقیق و به‌موقع',
                      'احترام متقابل به جایگاه تخصصی درمانگر',
                      'پاسخگویی سریع به دغدغه‌ها و پیشنهادات',
                      'حمایت همه‌جانبه از رشد فنی و زیرساختی',
                    ].map((text, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-[15px] text-[var(--pnh-text)]">
                        <Check className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </StaggerItem>
            </StaggerGrid>
          </Container>
        </Section>

        {/* CTA Section */}
        <Section className="pb-16">
          <Container size="md">
            <Reveal>
              <Card variant="glass" padding="lg" className="text-center space-y-5">
                <h2 className="text-2xl font-bold text-[var(--pnh-text)]">خوشحال می‌شویم کنار هم باشیم</h2>
                <p className="max-w-xl mx-auto text-[15.5px] sm:text-base text-[var(--pnh-text-muted)] leading-relaxed">
                  اگر بعد از مطالعه این راهنما احساس می‌کنید نگاه ما به سلامت روان با نگاه شما همسو است، کافی است فرم همکاری را تکمیل کنید. ما مدارک شما را بررسی می‌کنیم و در صورت تأیید، قرارداد همکاری برایتان ارسال خواهد شد.
                </p>
                <div className="flex justify-center pt-1">
                  <Button
                    as={Link}
                    to="/collaboration?apply=1"
                    variant="primary"
                    size="lg"
                  >
                    تکمیل فرم همکاری
                  </Button>
                </div>
              </Card>
            </Reveal>
          </Container>
        </Section>
      </main>

      <Footer showCollabNote={false} />
    </>
  );
}

const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() || '';

const readDoc = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error('file_read_error'));
    reader.readAsDataURL(file);
  });

const roles = {
  ir: 'روان‌شناس مقیم ایران',
  abroad: 'روان‌شناس مقیم خارج از ایران',
  md: 'روان‌پزشک مقیم ایران',
} as const;

const months = 'فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const digits = (s: string) => s.replace(/[۰-۹٠-٩]/g, (c) => String(c.charCodeAt(0) & 15));
const fmt = new Intl.DateTimeFormat('en-US-u-ca-persian', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function isValidNationalId(raw: string): boolean {
  const n = digits(raw).replace(/[\s-]/g, '');
  if (!/^\d{10}$/.test(n) || /^(\d)\1{9}$/.test(n)) return false;
  const check = Number(n[9]);
  const sum = n
    .slice(0, 9)
    .split('')
    .reduce((acc, ch, i) => acc + Number(ch) * (10 - i), 0);
  const rem = sum % 11;
  return check === (rem < 2 ? rem : 11 - rem);
}

function isValidCardNumber(raw: string): boolean {
  const n = digits(raw).replace(/[\s-]/g, '');
  if (!/^\d{16}$/.test(n) || /^(\d)\1{15}$/.test(n)) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let v = Number(n[i]) * (i % 2 === 0 ? 2 : 1);
    if (v > 9) v -= 9;
    sum += v;
  }
  return sum % 10 === 0;
}

function isValidIban(raw: string): boolean {
  const s = digits(raw).replace(/[\s-]/g, '').toUpperCase();
  if (!/^IR\d{24}$/.test(s)) return false;
  try {
    return BigInt(s.slice(4) + '1827' + s.slice(2, 4)) % 97n === 1n;
  } catch {
    return false;
  }
}

function TurnstileBox({
  siteKey,
  onToken,
  resetSignal,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  resetSignal: number;
}) {
  const boxRef = React.useRef<HTMLDivElement | null>(null);
  const widgetIdRef = React.useRef<string | null>(null);
  const onTokenRef = React.useRef(onToken);
  onTokenRef.current = onToken;

  React.useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    const renderWidget = () => {
      const ts = (window as unknown as { turnstile?: { render: Function; remove: Function; reset: Function } })
        .turnstile;
      if (cancelled || !ts || !boxRef.current) return;
      if (widgetIdRef.current) {
        try {
          ts.remove(widgetIdRef.current);
        } catch {}
        widgetIdRef.current = null;
      }
      widgetIdRef.current = ts.render(boxRef.current, {
        sitekey: siteKey,
        action: 'intake',
        language: 'fa',
        callback: (token: string) => onTokenRef.current(token),
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => onTokenRef.current(''),
      });
    };
    const w = window as unknown as { turnstile?: unknown };
    if (w.turnstile) {
      renderWidget();
    } else {
      let script = document.querySelector<HTMLScriptElement>('script[data-panah-turnstile]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.panahTurnstile = '1';
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderWidget, { once: true });
    }
    return () => {
      cancelled = true;
      const ts = (window as unknown as { turnstile?: { remove: Function } }).turnstile;
      if (ts && widgetIdRef.current) {
        try {
          ts.remove(widgetIdRef.current);
        } catch {}
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  React.useEffect(() => {
    if (!resetSignal || !widgetIdRef.current) return;
    const ts = (window as unknown as { turnstile?: { reset: Function } }).turnstile;
    try {
      ts?.reset(widgetIdRef.current);
    } catch {}
    onTokenRef.current('');
  }, [resetSignal]);

  if (!siteKey) return null;
  return <div ref={boxRef} className="my-2" />;
}

function Calendar({ choose }: { choose: (s: string) => void }) {
  const [year, Y] = React.useState(1370);
  const [month, M] = React.useState(1);
  const start = new Date(Date.UTC(year + 621, 2, 18));
  while (start.getUTCMonth() === 2 && fmt.format(start).split(' ')[0] !== '1/1/' + year) {
    start.setUTCDate(start.getUTCDate() + 1);
  }
  start.setUTCDate(start.getUTCDate() + Math.min(month - 1, 6) * 31 + Math.max(month - 7, 0) * 30);
  return (
    <div className="p-3.5 border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] rounded-[var(--pnh-radius-md)] space-y-3">
      <div className="flex gap-2">
        <select
          aria-label="سال"
          className="flex-1 p-2 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-[var(--pnh-text)]"
          value={year}
          onChange={(e) => Y(+e.target.value)}
        >
          {Array.from({ length: 100 }, (_, i) => (
            <option key={i} value={1399 - i}>
              {1399 - i}
            </option>
          ))}
        </select>
        <select
          aria-label="ماه"
          className="flex-1 p-2 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-[var(--pnh-text)]"
          value={month}
          onChange={(e) => M(+e.target.value)}
        >
          {months.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {weekDays.map((x) => (
          <b key={x} className="text-[var(--pnh-text-muted)] py-1">
            {x}
          </b>
        ))}
        {Array.from({ length: (start.getUTCDay() + 1) % 7 }, (_, i) => (
          <span key={'s' + i} />
        ))}
        {Array.from(
          { length: 31 },
          (_, i) =>
            fmt.format(new Date(+start + i * 86400000)).startsWith(month + '/') && (
              <button
                type="button"
                className="p-2 rounded-lg text-[var(--pnh-text)] hover:bg-[var(--pnh-surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--pnh-primary-strong)] cursor-pointer"
                key={i}
                onClick={() =>
                  choose([year, month, i + 1].map((n) => String(n).padStart(2, '0')).join('/'))
                }
              >
                {i + 1}
              </button>
            ),
        )}
      </div>
    </div>
  );
}

const banks =
  '012:610433:ملت|017:603799:ملی|015:589210:سپه|019:603769:صادرات|018:627353:تجارت|056:621986:سامان|057:502229:پاسارگاد|054:622106:پارسیان|016:603770:کشاورزی|014:628023:مسکن|055:627412:اقتصاد نوین|060:606373:مهر ایران|053:627488:کارآفرین|059:639346:سینا|013:589463:رفاه|022:627760:توسعه تعاون|021:627648:پست بانک|070:504172:رسالت|066:502938:دی|069:505785:ایران زمین|020:627961:توسعه صادرات|064:505416:گردشگری'
    .split('|')
    .map((v) => v.split(':'));

function TherapistIntake() {
  const [s, S] = React.useState(-1);
  const [f, F] = React.useState<Record<string, string>>({});
  const [files, A] = React.useState<Record<string, File>>({});
  const [busy, B] = React.useState(false);
  const [err, E] = React.useState('');
  const [ticket, T] = React.useState('');
  const [open, O] = React.useState(false);
  const [status, H] = React.useState('');
  const [summary, R] = React.useState('');
  const [turnstileToken, setTurnstileToken] = React.useState('');
  const [turnstileReset, setTurnstileReset] = React.useState(0);
  const uid = React.useRef('');
  const draftKey = React.useRef('');
  const [hint, hintSet] = React.useState('');
  const [ready, readySet] = React.useState(false);
  const keyFor = (id: string) => 'intake-v1.' + (id || 'guest');
  const warn = () => hintSet('ذخیره موقت کامل نشد. این صفحه را باز نگه دارید.');

  async function resolveConfirmedUserId(): Promise<string> {
    const {
      data: { session },
    } = await intakeClient.auth.getSession();
    if (!session?.user?.email_confirmed_at || session.user.is_anonymous) return '';
    try {
      const {
        data: { user },
      } = await intakeClient.auth.getUser();
      if (user?.id && user.email_confirmed_at && !user.is_anonymous) return user.id;
    } catch {
      // Stale/expired session falls back cleanly to guest intake
    }
    return '';
  }

  React.useEffect(() => {
    let active = true;
    const role = new URLSearchParams(location.search).get('role');
    async function restore() {
      const confirmedId = await resolveConfirmedUserId();
      if (!active) return;
      uid.current = confirmedId;
      const key = keyFor(uid.current);
      draftKey.current = key;
      const d = readDraft(key);
      if (d && d.s >= 1 && d.s <= 4 && Object.hasOwn(roles, d.f?.role) && (!role || role === d.f.role)) {
        let restoredDocs: Record<string, File> = {};
        try {
          restoredDocs = await loadFiles(key);
        } catch {}
        if (!active) return;
        const missing = (Array.isArray(d.labels) ? d.labels : []).filter((k: string) => !restoredDocs[k]);
        F(d.f);
        A(restoredDocs);
        T(d.ticket || '');
        R(d.summary || '');
        S(d.s);
        hintSet(
          missing.length
            ? 'اطلاعات برگشت. فایل‌های زیر را دوباره انتخاب کنید: ' + missing.join('، ')
            : 'پیش‌نویس این تب بازیابی شد.',
        );
      } else if (role && Object.hasOwn(roles, role)) {
        await start(role);
      }
      if (active) readySet(true);
    }
    void restore().catch(() => {
      if (active) {
        readySet(true);
        warn();
      }
    });
    const {
      data: { subscription },
    } = intakeClient.auth.onAuthStateChange((_, session) => {
      const nextId =
        session?.user?.email_confirmed_at && !session.user.is_anonymous ? session.user.id : '';
      if (draftKey.current && uid.current !== nextId) {
        clearDraft(draftKey.current);
        draftKey.current = '';
        location.reload();
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  React.useLayoutEffect(() => {
    if (!ready || s < 1 || s > 4 || !draftKey.current) return;
    try {
      saveDraft(draftKey.current, { s, f, ticket, summary, labels: Object.keys(files) });
    } catch {
      warn();
    }
  }, [ready, s, f, ticket, summary, files]);

  React.useEffect(() => {
    let active = true;
    if (ready && draftKey.current && (Object.keys(files).length || f.role)) {
      void saveFiles(draftKey.current, files, () => active).catch(() => {
        if (active) warn();
      });
    }
    return () => {
      active = false;
    };
  }, [ready, files]);

  const abroad = f.role === 'abroad';
  const md = f.role === 'md';
  const action =
    'rounded-[var(--pnh-radius-pill)] bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] font-semibold px-6 py-3 inline-block cursor-pointer disabled:opacity-50 transition-opacity hover:opacity-90';
  const box =
    'min-w-0 max-w-full w-full p-3 border border-[var(--pnh-border)] rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-elevated)] text-[var(--pnh-text)] placeholder:text-[var(--pnh-text-muted)] focus:outline-none focus:border-[var(--pnh-primary-strong)]';
  const docs = abroad
    ? ['آپلود رزومه', 'آپلود پروانه فعالیت']
    : md
      ? ['آپلود رزومه', 'آپلود پروانه فعالیت', 'تصویر کارت ملی']
      : ['آپلود رزومه', 'تصویر کارت ملی'];
  const stage3Docs = docs.filter((k) => k !== 'تصویر کارت ملی');

  function set(k: string, v: string) {
    F((prev) => ({ ...prev, [k]: v }));
    E('');
  }
  function move(i: number) {
    S(i);
    E('');
    O(false);
    window.scrollTo(0, 0);
  }
  async function call(body: Record<string, unknown>) {
    const { data, error } = await intakeClient.functions.invoke('panah-intake-v3', { body });
    if (error || !data) throw Error('intake_call_failed');
    return data;
  }
  function receipt(d: Record<string, unknown>) {
    if (d.existing) {
      clearDraft(draftKey.current);
      draftKey.current = '';
      A({});
      F({});
      T('');
      H(
        'با این نشانی ایمیل قبلاً درخواست همکاری ثبت شده است. برای پیگیری وضعیت یا مشاهده دعوت‌نامه، ایمیل خود را بررسی کنید یا وارد حساب کاربری خود شوید.',
      );
      move(5);
      return true;
    }
    if (typeof d.receipt !== 'string' || !d.receipt) return false;
    clearDraft(draftKey.current);
    draftKey.current = '';
    A({});
    F({});
    T('');
    const statusLabel = d.approved
      ? 'تأیید نهایی شد'
      : d.signed || d.phase === 'signed'
        ? 'قرارداد ثبت شد و در انتظار تأیید نهایی مدیریت است'
        : d.phase === 'rejected'
          ? 'پذیرفته نشد'
          : d.phase === 'correction'
            ? 'نیاز به اصلاح مدارک، ایمیل را بررسی کنید'
            : d.gateway === 'verified'
              ? 'احراز هویت بایومتریک تأیید شد؛ قرارداد آماده ثبت است'
              : d.gateway === 'payment_pending'
                ? 'مرحله تصویر انجام شد؛ در انتظار تکمیل پرداخت احراز هویت در جیبیت'
                : d.gateway === 'pending'
                  ? 'در انتظار تکمیل احراز هویت بایومتریک در جیبیت'
                  : d.sent
                    ? 'دعوت‌نامه قرارداد ارسال شد، ایمیل خود را بررسی کنید'
                    : 'در انتظار بررسی مدارک';
    H(`${statusLabel} • کد پیگیری ${d.receipt.slice(0, 8).toUpperCase()}`);
    move(5);
    return true;
  }
  async function start(role: string) {
    clearDraft(draftKey.current);
    hintSet('');
    F({ role });
    A({});
    T('');
    R('');
    E('');
    B(true);
    try {
      const confirmedId = await resolveConfirmedUserId();
      uid.current = confirmedId;
      draftKey.current = keyFor(uid.current);
      if (confirmedId) {
        try {
          if (!receipt(await call({ action: 'status' }))) move(1);
          return;
        } catch {
          uid.current = '';
          draftKey.current = keyFor('');
        }
      }
      move(1);
    } catch {
      E('ارتباط برقرار نشد. دوباره تلاش کنید.');
    } finally {
      B(false);
    }
  }

  const bank = (k: string) =>
    banks.find((row) => (k === 'card' ? f.card?.startsWith(row[1]) : f.iban?.slice(4, 7) === row[0]))?.[2];
  function field(k: string, label: string, pattern?: string, opts?: string[]) {
    const maxLen = k === 'region' ? 90 : 300;
    return (
      <label className="block space-y-1.5 text-sm text-[var(--pnh-text)]">
        <span className="font-medium">{label}</span>
        {opts ? (
          <select
            required
            className={box}
            value={f[k] || ''}
            onChange={(e) => set(k, e.target.value)}
          >
            <option value="">انتخاب کنید</option>
            {opts.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        ) : (
          <input
            required
            className={box}
            dir={pattern ? 'ltr' : 'auto'}
            maxLength={maxLen}
            pattern={pattern}
            title={label}
            value={f[k] || ''}
            onChange={(e) =>
              set(
                k,
                pattern
                  ? digits(e.target.value)
                      .replace(/[\s-]/g, '')
                      .toUpperCase()
                  : e.target.value,
              )
            }
          />
        )}
        {['card', 'iban'].includes(k) && f[k] && (
          <small className="block text-xs text-[var(--pnh-text-muted)]">
            {bank(k) ? 'بانک ' + bank(k) : 'بانک از روی پیش‌شماره تشخیص داده نشد'}
          </small>
        )}
      </label>
    );
  }
  function shortFileName(name: string) {
    const chars = Array.from(name.replace(/[\u202a-\u202e\u2066-\u2069]/g, ''));
    return chars.length <= 18 ? chars.join('') : chars.slice(0, 9).join('') + '…' + chars.slice(-7).join('');
  }
  function upload(k: string) {
    const selected = files[k];
    return (
      <label
        key={k}
        style={{
          display: 'block',
          position: 'relative',
          contain: 'inline-size',
          minWidth: 0,
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
        className="block min-w-0 w-full max-w-full cursor-pointer rounded-[var(--pnh-radius-md)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] p-3.5 focus-within:ring-2 focus-within:ring-[var(--pnh-primary-strong)]"
      >
        <span className="block font-medium text-[var(--pnh-text)]">{k}</span>
        <span className="block text-xs leading-6 text-[var(--pnh-text-muted)]">
          JPG، PNG یا PDF تا ۲ مگابایت
        </span>
        <input
          type="file"
          accept="image/png,image/jpeg,application/pdf"
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            minWidth: 0,
            padding: 0,
            border: 0,
            opacity: 0,
            clipPath: 'inset(50%)',
          }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            e.target.value = '';
            if (
              !file.size ||
              file.size > 2097152 ||
              !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)
            ) {
              A((prev) => Object.fromEntries(Object.entries(prev).filter(([name]) => name !== k)));
              E(k + ' باید JPG، PNG یا PDF و حداکثر ۲ مگابایت باشد.');
              return;
            }
            E('');
            A((prev) => ({ ...prev, [k]: file }));
          }}
        />
        <span style={{ display: 'block', marginTop: 8 }}>
          <span className="inline-block rounded-lg bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] px-3.5 py-1 text-sm font-medium">
            {selected ? 'تغییر فایل' : 'انتخاب فایل'}
          </span>
          {selected && (
            <span
              style={{ display: 'block', width: '100%', marginTop: 8, overflow: 'hidden', textAlign: 'right' }}
              className="text-xs"
              aria-live="polite"
            >
              <bdi
                dir="ltr"
                title={selected.name}
                style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                className="text-[var(--pnh-text)]"
              >
                {shortFileName(selected.name)}
              </bdi>
              <span className="block text-[var(--pnh-success)] font-medium">
                انتخاب شد · {Math.ceil(selected.size / 1024).toLocaleString('fa-IR')} کیلوبایت
              </span>
            </span>
          )}
        </span>
      </label>
    );
  }
  function group(k: string, title: string, list: string[]) {
    const selected = f[k]?.split('، ').filter(Boolean) || [];
    return (
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-[var(--pnh-text)] mb-1">{title} • چند انتخاب</legend>
        <div className="flex flex-wrap gap-1.5">
          {list.map((v) => (
            <label
              key={v}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] text-sm text-[var(--pnh-text)] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(v)}
                onChange={() =>
                  set(k, (selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]).join('، '))
                }
              />
              {v}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    B(true);
    E('');
    try {
      if (s === 1) {
        if (!f.birth) return E('تاریخ تولد را از تقویم انتخاب کنید.');
        if (!uid.current && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((f.email || '').trim())) {
          return E('نشانی ایمیل معتبر وارد کنید.');
        }
        if (!abroad && !isValidNationalId(f.national || '')) {
          return E('کد ملی ۱۰ رقمی معتبر نیست. لطفاً ارقام کد ملی را بررسی کنید.');
        }
        if (!uid.current && TURNSTILE_SITE_KEY && !turnstileToken) {
          return E('لطفاً تأیید امنیتی را تکمیل کنید.');
        }
      }
      if (s === 2) {
        if (!isValidCardNumber(f.card || '')) {
          return E('شماره کارت ۱۶ رقمی معتبر نیست. ارقام کارت را بررسی کنید.');
        }
        if (!isValidIban(f.iban || '')) {
          return E('شماره شبا با IR و ۲۴ رقم معتبر نیست. لطفاً آن را بررسی کنید.');
        }
      }
      for (const k of docs.filter((item) => s === 4 || (item === 'تصویر کارت ملی' ? s === 1 : s === 3))) {
        const v = files[k];
        if (!v?.size || v.size > 2097152 || !['application/pdf', 'image/jpeg', 'image/png'].includes(v.type)) {
          return E(k + ' الزامی است. فایل معتبر تا ۲ مگابایت انتخاب کنید.');
        }
      }
      if (s === 3) {
        if (!md && !abroad) {
          if (!/^\d{1,10}$/.test(f.member || '')) return E('شماره عضویت نظام روان‌شناسی معتبر وارد کنید.');
          if (!/^\d{1,16}$/.test(f.license || '')) return E('شماره پروانه اشتغال معتبر وارد کنید.');
        }
        if (!f.subject?.trim() || !f.university?.trim()) return E('رشته و دانشگاه را بنویسید.');
      }
      if (s === 4) {
        if (!f.fee?.trim() || !f.region?.trim() || !f.city?.trim()) {
          return E('شهر، استان یا کشور و تعرفه را بنویسید.');
        }
        if (f.region.trim().length > 90) {
          return E('نام استان یا کشور باید حداکثر ۹۰ کاراکتر باشد.');
        }
        if (!f.mode || !f.specialty) return E('حداقل یک زمینه تخصصی و نوع جلسه انتخاب کنید.');
      }
      const details = Object.fromEntries(
        ['degree', 'subject', 'years', 'university', 'specialty', 'mode', 'region', 'city', 'fee'].map((k) => [
          k,
          f[k]?.trim(),
        ]),
      );
      const d = await call(
        s === 4
          ? {
              action: 'submit',
              identity: f,
              ticket,
              details,
              consent: true,
              files: Object.fromEntries(await Promise.all(docs.map(async (k) => [k, await readDoc(files[k])]))),
            }
          : {
              action: 'check',
              stage: s,
              identity: f,
              ticket,
              ...(s === 1 && turnstileToken ? { turnstileToken } : {}),
            },
      );
      if (s === 1 && TURNSTILE_SITE_KEY) setTurnstileReset((n) => n + 1);
      if (receipt(d)) return;
      if (d.captcha) return E('تأیید امنیتی نامعتبر یا منقضی است. لطفاً دوباره تلاش کنید.');
      if (d.fileError) {
        return E('یکی از فایل‌های پیوست نامعتبر است یا حجم آن بیش از ۲ مگابایت است. فایل‌ها را بررسی کنید.');
      }
      if (d.expired) {
        move(1);
        return E('اعتبار بررسی قبلی تمام شده. اطلاعات را دوباره تأیید کنید.');
      }
      if (d.limit || d.ipLimit) return E('سقف تلاش امروز تکمیل شده. فردا دوباره تلاش کنید.');
      if (d.invalid) {
        return E(
          s === 2
            ? 'شماره کارت و شبا همراه IR را بررسی کنید.'
            : s === 3
              ? 'شماره عضویت، شماره پروانه و مشخصات تحصیلی را بررسی کنید.'
              : 'نام، ایمیل، شماره‌ها و اطلاعات واردشده را بررسی کنید.',
        );
      }
      const report = Object.entries(d.result || {})
        .map(([k, v]) => k + ' — ' + v)
        .join(' • ');
      if (!d.ticket) return E(report || 'ثبت انجام نشد. مدارک و اطلاعات را بررسی کنید.');
      T(d.ticket);
      R(report);
      move(abroad && s === 1 ? 3 : s + 1);
    } catch {
      E('پاسخ سامانه دریافت نشد. دوباره تلاش کنید.');
    } finally {
      B(false);
    }
  }
  return (
    <main dir="rtl" className="min-h-screen pt-36 pb-20 px-4 text-[var(--pnh-text)]">
      <section className="mx-auto w-full min-w-0 max-w-xl rounded-[var(--pnh-radius-xl)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] shadow-[var(--pnh-shadow-sm)] p-5 sm:p-7 space-y-5 leading-8">
        <h1 className="text-2xl font-bold text-[var(--pnh-text)]">درخواست همکاری با پناه</h1>
        {!ready ? (
          <p className="text-[var(--pnh-text-muted)]">در حال بررسی پیش‌نویس…</p>
        ) : s === -1 ? (
          <div className="space-y-3">
            <p className="text-[var(--pnh-text-muted)]">برای شروع درخواست همکاری، مسیر خود را انتخاب کنید.</p>
            {Object.entries(roles).map(([k, v]) => (
              <button
                type="button"
                key={k}
                disabled={busy}
                className={
                  box +
                  ' text-start font-medium cursor-pointer transition-colors hover:border-[var(--pnh-primary-strong)] disabled:opacity-50'
                }
                onClick={() => start(k)}
              >
                {v}
              </button>
            ))}
          </div>
        ) : s === 5 ? (
          <div
            role="status"
            className="p-4 rounded-[var(--pnh-radius-md)] border border-[var(--pnh-success-border)] bg-[var(--pnh-success-bg)] text-[var(--pnh-success)] font-semibold"
          >
            {status}
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-[var(--pnh-text-muted)]">
              {roles[f.role as keyof typeof roles]}
            </p>
            <progress
              className="w-full accent-[var(--pnh-primary-strong)]"
              value={abroad && s > 2 ? s - 1 : s}
              max={abroad ? 3 : 4}
            />
            <h2 className="text-xl font-bold text-[var(--pnh-text)]">
              مرحله {abroad && s > 2 ? s - 1 : s} از {abroad ? 3 : 4} ·{' '}
              {['', 'مشخصات فردی', 'اطلاعات تسویه', 'مدارک حرفه‌ای', 'تکمیل درخواست'][s]}
            </h2>
            {s > 0 && s < 5 && (
              <div className="text-xs text-[var(--pnh-text-muted)] flex flex-wrap items-center justify-between gap-2">
                <p role="status" className="m-0">
                  {hint || 'اطلاعات تا ۲۴ ساعت در همین تب نگه داشته می‌شود.'}
                </p>
                <button
                  type="button"
                  disabled={busy}
                  className="underline cursor-pointer text-[var(--pnh-primary-text)]"
                  onClick={() => {
                    if (confirm('پیش‌نویس این درخواست پاک شود؟')) {
                      clearDraft(draftKey.current);
                      F({});
                      A({});
                      T('');
                      R('');
                      hintSet('');
                      move(-1);
                    }
                  }}
                >
                  پاک کردن پیش‌نویس
                </button>
              </div>
            )}
            {summary && (
              <p
                role="status"
                className="p-3 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-success-border)] bg-[var(--pnh-success-bg)] text-[var(--pnh-success)] text-sm font-medium"
              >
                {summary}
              </p>
            )}
            <form onSubmit={submit}>
              <fieldset
                disabled={busy}
                className="space-y-4 w-full min-w-0"
                style={{ minInlineSize: 0, margin: 0, padding: 0, maxWidth: '100%', boxSizing: 'border-box' }}
                key={s}
              >
                {s === 1 && (
                  <>
                    {field('first', 'نام')}
                    {field('last', 'نام خانوادگی')}
                    {!uid.current && (
                      <label className="block space-y-1.5 text-sm text-[var(--pnh-text)]">
                        <span className="font-medium">ایمیل</span>
                        <input
                          required
                          type="email"
                          dir="ltr"
                          className={box}
                          maxLength={254}
                          value={f.email || ''}
                          onChange={(e) => set('email', e.target.value.trim())}
                        />
                      </label>
                    )}
                    <button
                      type="button"
                      className={box + ' text-start cursor-pointer'}
                      onClick={() => O(!open)}
                    >
                      {f.birth || 'انتخاب تاریخ تولد شمسی'}
                    </button>
                    {open && (
                      <Calendar
                        choose={(v) => {
                          set('birth', v);
                          O(false);
                        }}
                      />
                    )}
                    {abroad ? (
                      <>
                        {field('whatsapp', 'واتساپ با کد کشور مانند ‎+491234567890', '[+][1-9][0-9]{6,14}')}
                        <p className="text-sm text-[var(--pnh-text-muted)]">
                          مدارک شما را مدیریت به‌صورت دستی بررسی می‌کند.
                        </p>
                      </>
                    ) : (
                      <>
                        {field('mobile', 'موبایل به نام خودتان، ۱۱ رقم', '09[0-9]{9}')}
                        {field('national', 'کد ملی ۱۰ رقمی', '[0-9]{10}')}
                        {upload('تصویر کارت ملی')}
                        <p className="text-sm text-[var(--pnh-text-muted)]">
                          هویت، مالکیت موبایل و اطلاعات بانکی{!md && '، عضویت و اعتبار پروانه'} استعلام می‌شود.
                        </p>
                      </>
                    )}
                    {!uid.current && TURNSTILE_SITE_KEY && (
                      <TurnstileBox
                        siteKey={TURNSTILE_SITE_KEY}
                        onToken={setTurnstileToken}
                        resetSignal={turnstileReset}
                      />
                    )}
                  </>
                )}
                {s === 2 && (
                  <>
                    <p className="text-sm text-[var(--pnh-text-muted)]">
                      هر دو باید به نام شما باشند. می‌توانید دو بانک مختلف انتخاب کنید.
                    </p>
                    {field('card', 'شماره کارت ۱۶ رقمی', '[0-9]{16}')}
                    {field('iban', 'شبا با IR و ۲۴ رقم', 'IR[0-9]{24}')}
                  </>
                )}
                {s === 3 && (
                  <>
                    {stage3Docs.map(upload)}
                    {!md && !abroad && (
                      <>
                        {field('member', 'شماره عضویت نظام روان‌شناسی', '[0-9]{1,10}')}
                        {field('license', 'شماره پروانه اشتغال', '[0-9]{1,16}')}
                        <p className="text-xs text-[var(--pnh-text-muted)] leading-6">
                          شماره عضویت، شماره پروانه و تاریخ اعتبار به‌صورت خودکار از سامانه سازمان نظام روان‌شناسی استعلام می‌شود (نیازی به بارگذاری فایل پروانه نیست).
                        </p>
                      </>
                    )}
                    {md && (
                      <p className="text-xs text-[var(--pnh-text-muted)] leading-6">
                        پروانه روان‌پزشکی شما توسط مدیریت پناه به‌صورت دستی بررسی می‌شود.
                      </p>
                    )}
                    {field(
                      'degree',
                      'مدرک',
                      undefined,
                      md ? ['تخصص روان‌پزشکی'] : ['کارشناسی ارشد', 'دکتری', 'پسادکتری'],
                    )}
                    {field('subject', 'رشته و گرایش')}
                    {field('university', 'دانشگاه آخرین مدرک')}
                    {field('years', 'سابقه کار به سال', '[0-9]{1,2}')}
                  </>
                )}
                {s === 4 && (
                  <>
                    {docs.filter((k) => !files[k]).map(upload)}
                    {field('region', abroad ? 'کشور' : 'استان')}
                    {field('city', 'شهر')}
                    {group('specialty', 'زمینه فعالیت', [
                      'کودک',
                      'نوجوان',
                      'بزرگسال',
                      'زوج‌درمانی',
                      'خانواده',
                      'اضطراب',
                      'افسردگی',
                      'اعتیاد',
                      'روان‌پزشکی',
                      'سایر',
                    ])}
                    {group('mode', 'نوع جلسه', ['آنلاین', 'حضوری', 'تلفنی'])}
                    <textarea
                      className={box}
                      required
                      maxLength={300}
                      placeholder="تعرفه، واحد پول و مدت هر جلسه"
                      value={f.fee || ''}
                      onChange={(e) => set('fee', e.target.value)}
                    />
                    <label className="flex items-start gap-2.5 text-sm text-[var(--pnh-text)] cursor-pointer">
                      <input type="checkbox" required className="mt-1.5 shrink-0" />
                      <span>
                        صحت اطلاعات و ارسال مدارک برای بررسی پناه را تأیید می‌کنم. هزینه احتمالی خدمات بر عهده متقاضی است.
                      </span>
                    </label>
                  </>
                )}
                <div className="flex flex-wrap gap-3 justify-between items-center pt-2">
                  <button
                    type="button"
                    className="rounded-[var(--pnh-radius-pill)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] text-[var(--pnh-text)] px-4 py-2.5 text-sm font-medium cursor-pointer hover:border-[var(--pnh-primary-strong)]"
                    onClick={() => {
                      R('');
                      move(s === 1 ? -1 : 1);
                    }}
                  >
                    {s === 1 ? 'تغییر مسیر' : 'بازگشت به مرحله ۱ (مشخصات)'}
                  </button>
                  <button type="submit" className={action}>
                    {busy
                      ? 'در حال بررسی…'
                      : s === 4
                        ? 'ثبت درخواست'
                        : abroad || (s === 3 && md)
                          ? 'ادامه'
                          : 'استعلام و ادامه'}
                  </button>
                </div>
              </fieldset>
            </form>
          </>
        )}
        {err && (
          <p
            role="alert"
            className="p-3 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-error-border)] bg-[var(--pnh-error-bg)] text-[var(--pnh-error)] text-sm font-medium"
          >
            {err}
          </p>
        )}
      </section>
    </main>
  );
}
