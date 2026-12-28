import React, { Suspense, lazy } from 'react';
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
import { bindPrefetch, routeLoaders } from '../lib/routePrefetch';
import CypressTreeAchievements from '../components/CypressTreeAchievements';
import { Badge, Button, Card, Container, Section } from '../ui';

const TherapistIntake = lazy(routeLoaders.TherapistIntake);

export function CollaborationPage() {
  const [params]=useIntakeParams()
  if (params.get('apply') === '1') {
    return (
      <Suspense fallback={<main dir="rtl" className="min-h-[60vh] flex items-center justify-center pt-[120px] px-4 text-sm text-[var(--pnh-text-muted)]">در حال بارگذاری فرم همکاری…</main>}>
        <TherapistIntake />
      </Suspense>
    );
  }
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
                    {...bindPrefetch('/collaboration?apply=1')}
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
    </>
  );
}
