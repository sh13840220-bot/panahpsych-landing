import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock3,
  ClipboardCheck,
  FileText,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { bindPrefetch } from '../lib/routePrefetch';
import { useAuth } from '../context/AuthContext';
import {
  ASSESSMENTS_CATALOG,
  ASSESSMENT_CATEGORIES,
  type AssessmentCategory,
} from '../assessments/catalog';
import {
  AssessmentSceneIllustration,
  TestEmblemIcon,
} from '../assessments/AssessmentArt';
import { Badge, Button, Card, Container, StatusPill, Tabs } from '../ui';

export interface AssessmentItem {
  id: string;
  title: string;
  description: string;
  time: string;
  questions: string;
  status: 'active' | 'soon';
  link?: string;
}

export function PsychologyTestsPage() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<'all' | AssessmentCategory>('all');

  const categoryCounts = useMemo(() => {
    const counts: Record<'all' | AssessmentCategory, number> = {
      all: ASSESSMENTS_CATALOG.length,
      mood_mental_health: 0,
      anxiety_stress: 0,
      personality: 0,
      cognitive_emotional: 0,
    };
    ASSESSMENTS_CATALOG.forEach((item) => {
      counts[item.category] += 1;
    });
    return counts;
  }, []);

  const filteredAssessments = useMemo(
    () =>
      selectedCategory === 'all'
        ? ASSESSMENTS_CATALOG
        : ASSESSMENTS_CATALOG.filter((item) => item.category === selectedCategory),
    [selectedCategory],
  );

  const activeCategoryInfo = ASSESSMENT_CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <main className="flex-1 pt-[112px] sm:pt-[132px] pb-20">
      <Container className="space-y-10">
        {/* ── Editorial Japandi Hero Card ────────────────────────────────── */}
        <Reveal>
          <Card
            variant="glass"
            padding="lg"
            className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-8 items-center text-start overflow-hidden"
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="primary">آزمون‌های استاندارد روان‌شناختی</Badge>
                <span className="text-xs font-semibold text-[var(--pnh-text-muted)]">
                  {ASSESSMENTS_CATALOG.length.toLocaleString('fa-IR')} ابزار معتبر بالینی و خودشناسی
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--pnh-text)] leading-snug">
                  شناخت آرام و علمی خود؛ آماده برای همراهی دقیق‌تر درمانگر
                </h1>
                <p className="text-sm sm:text-base text-[var(--pnh-text-muted)] leading-8">
                  مجموعه‌ای از پرسشنامه‌های معتبر روان‌شناسی با نمره‌گذاری دقیق، نمودار نیمرخ و تحلیل مبتنی بر شواهد. نتیجه هر آزمون به‌صورت محرمانه در پرونده شما ثبت می‌شود تا درمانگری که از او نوبت ویزیت می‌گیرید، دید روشن‌تر و دقیق‌تری برای شروع جلسات داشته باشد.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[var(--pnh-text)]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                  <span>تحلیل علمی و نموداری</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
                  <Wind className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                  <span>مکث‌های تنفسی بدون خستگی</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                  <span>محرمانه در پرونده درمانگر</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {user ? (
                  <Button as={Link} to="/assessment-results" variant="secondary" size="md">
                    <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                    <span>مشاهده کارنامه‌های ثبت‌شده من</span>
                  </Button>
                ) : (
                  <Button as={Link} to="/auth-soon?redirect=%2Fassessments" variant="secondary" size="md">
                    ورود برای ذخیره نتایج در پرونده
                  </Button>
                )}
                <Button as={Link} to="/booking" variant="ghost" size="md">
                  رزرو نوبت مشاوره
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-center p-4 sm:p-6 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
              <AssessmentSceneIllustration
                theme="catalog-hero"
                className="w-full max-w-[340px] h-auto"
              />
            </div>
          </Card>
        </Reveal>

        {/* ── Category Filter Tabs ───────────────────────────────────────── */}
        <div className="space-y-3 text-start">
          <Tabs
            ariaLabel="دسته‌بندی آزمون‌های روان‌شناختی"
            value={selectedCategory}
            onChange={setSelectedCategory}
            items={ASSESSMENT_CATEGORIES.map((cat) => ({
              id: cat.id,
              label: cat.label,
              count: categoryCounts[cat.id].toLocaleString('fa-IR'),
            }))}
          />
          {activeCategoryInfo && (
            <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] m-0">
              {activeCategoryInfo.subtitle}
            </p>
          )}
        </div>

        {/* ── Assessments Bento Grid ─────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAssessments.map((test, index) => (
            <Reveal key={test.key} delay={Math.min(index * 0.025, 0.14)} className="h-full">
              <Card
                variant="surface"
                interactive
                padding="md"
                className="h-full flex flex-col justify-between gap-5 text-start"
                {...(test.link ? bindPrefetch(test.link) : {})}
              >
                <div className="space-y-3.5">
                  {/* Top Emblem & Meta Badges */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-[16px] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
                      <TestEmblemIcon testKey={test.key} className="w-6 h-6" />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] text-[11px] font-bold text-[var(--pnh-text-muted)]">
                        {test.abbreviation}
                      </span>
                      {test.status === 'active' ? (
                        <StatusPill tone="confirmed">فعال</StatusPill>
                      ) : (
                        <StatusPill tone="cancelled" dot={false}>
                          به‌زودی
                        </StatusPill>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11.5px] font-bold text-[var(--pnh-primary-text)]">
                      {test.categoryLabel}
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-[var(--pnh-text)] leading-snug m-0">
                      {test.title}
                    </h2>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] leading-relaxed m-0">
                    {test.description}
                  </p>

                  <div className="p-3 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] text-[11.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                    <strong className="text-[var(--pnh-text)]">ارزش در جلسه درمان:</strong>{' '}
                    {test.clinicalPurpose}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--pnh-divider)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--pnh-text-muted)]">
                    <div className="flex flex-wrap items-center gap-3.5">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                        <span>{test.durationLabel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                        <span>{test.questionsLabel}</span>
                      </span>
                    </div>
                    {test.breakInterval > 0 && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--pnh-primary-text)]"
                        title="دارای ذخیره خودکار و مکث تنفسی برای جلوگیری از خستگی"
                      >
                        <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>ذخیره خودکار</span>
                      </span>
                    )}
                  </div>

                  {test.status === 'active' && test.link ? (
                    <Button
                      as={Link}
                      to={test.link}
                      variant="primary"
                      size="md"
                      fullWidth
                      {...bindPrefetch(test.link)}
                    >
                      ورود به آزمون
                    </Button>
                  ) : (
                    <Button variant="secondary" size="md" fullWidth disabled>
                      در حال آماده‌سازی
                    </Button>
                  )}
                </div>
              </Card>
            </Reveal>
          ))}
        </div>

        {/* ── Calm 3-Step Client → Therapist Bridge Strip ────────────────── */}
        <Reveal>
          <Card variant="surface" padding="lg" className="space-y-6 text-start">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-[var(--pnh-text)] m-0">
                  این آزمون‌ها چگونه به شناخت شما و تشخیص دقیق‌تر درمانگر کمک می‌کنند؟
                </h2>
                <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] m-0">
                  مسیر آرام ارزیابی در پناه برای کاهش خستگی ذهنی و افزایش اثربخشی جلسات روان‌درمانی طراحی شده است.
                </p>
              </div>
              <Button as={Link} to="/booking" variant="primary" size="md">
                انتخاب درمانگر و رزرو نوبت
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-2">
                <div className="w-9 h-9 rounded-[12px] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                  <Wind className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-extrabold text-[var(--pnh-text)] m-0">
                  ۱. پاسخ‌دهی آرام و بدون خستگی
                </h3>
                <p className="text-xs text-[var(--pnh-text-muted)] leading-relaxed m-0">
                  در آزمون‌های طولانی‌تر، مکث‌های تنفسی اختیاری و ذخیره خودکار پاسخ‌ها قرار داده شده تا با تمرکز کامل و بدون عجله پاسخ دهید.
                </p>
              </div>

              <div className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-2">
                <div className="w-9 h-9 rounded-[12px] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-extrabold text-[var(--pnh-text)] m-0">
                  ۲. تفسیر علمی، نموداری و غیربرچسب‌زن
                </h3>
                <p className="text-xs text-[var(--pnh-text-muted)] leading-relaxed m-0">
                  به‌جای یک عدد خام، الگوی تعامل ابعاد، نقاط قوت، راهکارهای مبتنی بر شواهد و یک تمرین عملی اختصاصی در اختیارتان قرار می‌گیرد.
                </p>
              </div>

              <div className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-2">
                <div className="w-9 h-9 rounded-[12px] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                  <MessageSquareHeart className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-extrabold text-[var(--pnh-text)] m-0">
                  ۳. هم‌افزایی در جلسه با درمانگر پناه
                </h3>
                <p className="text-xs text-[var(--pnh-text-muted)] leading-relaxed m-0">
                  نتیجه به‌صورت محرمانه در پرونده شما ثبت شده و درمانگر انتخابی‌تان همراه با پرسش‌های پیشنهادی شما، ارزیابی دقیق‌تری انجام می‌دهد.
                </p>
              </div>
            </div>
          </Card>
        </Reveal>
      </Container>
    </main>
  );
}
