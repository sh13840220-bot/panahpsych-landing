import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/quiz.css';
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Compass,
  Heart,
  Info,
  Lightbulb,
  MessageSquareHeart,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Sprout,
  Stethoscope,
  UserCheck,
  Waves,
  Wind,
} from 'lucide-react';
import {
  generateScientificAnalysis,
  type CategoryType,
  type RecommendationIconKey,
  type RecommendationItem,
  type TestType,
} from '../assessments/analysisEngine';
import { TestEmblemIcon } from '../assessments/AssessmentArt';
import {
  DimensionProfileBars,
  NormativeSpectrumBar,
  ProfileRadarChart,
  type ChartTone,
} from '../assessments/AssessmentCharts';

export type { CategoryType, RecommendationItem, TestType };

interface SmartAnalysisProps {
  testType: TestType;
  data: Record<string, any>;
}

const REC_ICONS: Record<RecommendationIconKey, React.ComponentType<{ className?: string }>> = {
  leaf: Sprout,
  calendar: CalendarDays,
  stethoscope: Stethoscope,
  waves: Waves,
  lightbulb: Lightbulb,
  heart: Heart,
  shield: ShieldCheck,
  compass: Compass,
  wind: Wind,
  sparkles: Sparkles,
};

const TONE_BADGE_STYLES: Record<ChartTone, string> = {
  success:
    'bg-[var(--pnh-success-bg)] text-[var(--pnh-success)] border-[var(--pnh-success-border)]',
  info: 'bg-[var(--pnh-info-bg)] text-[var(--pnh-info)] border-[var(--pnh-info-border)]',
  warning:
    'bg-[var(--pnh-warning-bg)] text-[var(--pnh-warning)] border-[var(--pnh-warning-border)]',
  error: 'bg-[var(--pnh-error-bg)] text-[var(--pnh-error)] border-[var(--pnh-error-border)]',
  neutral:
    'bg-[var(--pnh-surface-muted)] text-[var(--pnh-text)] border-[var(--pnh-border)]',
};

const SEVERITY_BADGE_STYLES: Record<'normal' | 'mild' | 'moderate' | 'severe', string> = {
  normal: TONE_BADGE_STYLES.success,
  mild: TONE_BADGE_STYLES.info,
  moderate: TONE_BADGE_STYLES.warning,
  severe: TONE_BADGE_STYLES.error,
};

type ReportTab = 'profile' | 'recs' | 'exercise' | 'therapist';

export const SmartAnalysisCard: React.FC<SmartAnalysisProps> = ({ testType, data }) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('profile');

  const report = useMemo(() => generateScientificAnalysis(testType, data), [testType, data]);

  const tabs: Array<{
    id: ReportTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: 'profile', label: 'تحلیل علمی و نیمرخ', icon: Compass },
    {
      id: 'recs',
      label: 'راهکارهای مبتنی بر شواهد',
      icon: Sprout,
      count: report.recommendations.length,
    },
    { id: 'exercise', label: 'تمرین عملی', icon: ClipboardList },
    { id: 'therapist', label: 'جلسه با درمانگر', icon: MessageSquareHeart },
  ];

  const hasVisualProfile = Boolean(
    report.spectrum || (report.radarAxes && report.radarAxes.length >= 3) || (report.dimensionBars && report.dimensionBars.length > 0),
  );

  return (
    <section
      dir="rtl"
      aria-label="تحلیل علمی و تفسیر روان‌شناختی نتیجه آزمون"
      className="smart-analysis-container mt-7 p-5 sm:p-7 rounded-[var(--pnh-radius-xl)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] shadow-[var(--pnh-shadow-sm)] text-start space-y-6"
    >
      {/* ── Top Report Header ─────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--pnh-divider)]">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-[16px] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
            <TestEmblemIcon testKey={report.testId} className="w-6 h-6" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[var(--pnh-primary-text)]">
                گزارش تحلیلی مبتنی بر شواهد پناه
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-text-muted)] font-semibold">
                {report.timeframeNote}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[var(--pnh-text)] leading-snug m-0">
              {report.headline}
            </h2>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border shrink-0 ${SEVERITY_BADGE_STYLES[report.severityTone]}`}
        >
          <span>{report.severityLabel}</span>
        </span>
      </div>

      {/* ── Urgent / Elevated Clinical Safety Banner (When Triggered) ─── */}
      {report.safetyAlert && (
        <div
          role="alert"
          className={`p-5 rounded-[var(--pnh-radius-lg)] border space-y-3.5 ${
            report.safetyAlert.level === 'urgent'
              ? 'bg-[var(--pnh-error-bg)] border-[var(--pnh-error-border)] text-[var(--pnh-error)]'
              : 'bg-[var(--pnh-warning-bg)] border-[var(--pnh-warning-border)] text-[var(--pnh-warning)]'
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5">
              <h3 className="text-sm sm:text-base font-extrabold m-0">
                {report.safetyAlert.title}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed m-0 opacity-95">
                {report.safetyAlert.message}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            {report.safetyAlert.hotlines.map((line) => (
              <a
                key={line.number}
                href={`tel:${line.number.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))}`}
                className="flex items-start gap-2.5 p-3 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] text-[var(--pnh-text)] hover:border-[var(--pnh-primary-strong)] transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[var(--pnh-text)]">
                    {line.name} — <span dir="ltr">{line.number}</span>
                  </div>
                  <div className="text-[11px] text-[var(--pnh-text-muted)] mt-0.5 leading-snug">
                    {line.note}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* ── Psychometric Validity Banner (NEO-240, Borderline MBTI, etc.) */}
      {report.validityNote && (
        <div
          className={`flex items-start gap-3 p-4 rounded-[var(--pnh-radius-md)] border text-xs sm:text-sm leading-relaxed ${
            report.validityNote.status === 'invalid'
              ? TONE_BADGE_STYLES.error
              : report.validityNote.status === 'caution'
                ? TONE_BADGE_STYLES.warning
                : TONE_BADGE_STYLES.success
          }`}
        >
          {report.validityNote.status === 'valid' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <strong className="block">{report.validityNote.title}</strong>
            <p className="m-0 opacity-95">{report.validityNote.detail}</p>
          </div>
        </div>
      )}

      {/* ── Executive Summary Box ─────────────────────────────────────── */}
      <div className="p-5 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] border-s-4 border-s-[var(--pnh-primary-strong)]">
        <p className="text-sm sm:text-[15px] text-[var(--pnh-text)] leading-8 m-0">
          {report.executiveSummary}
        </p>
      </div>

      {/* ── Navigation Tabs (Hidden in Print; all sections print cleanly) */}
      <div
        role="tablist"
        aria-label="بخش‌های گزارش علمی آزمون"
        className="smart-tab-nav no-print flex flex-wrap gap-2 pb-3 border-b border-[var(--pnh-divider)]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold border cursor-pointer transition-colors pnh-focus-ring ${
                isActive
                  ? 'bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] border-transparent shadow-[var(--pnh-shadow-sm)]'
                  : 'bg-[var(--pnh-surface-elevated)] text-[var(--pnh-text-muted)] border-[var(--pnh-border)] hover:text-[var(--pnh-text)] hover:border-[var(--pnh-primary)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-extrabold ${
                    isActive
                      ? 'bg-black/15 text-current'
                      : 'bg-[var(--pnh-surface-muted)] text-[var(--pnh-text)]'
                  }`}
                >
                  {tab.count.toLocaleString('fa-IR')}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TAB 1: SCIENTIFIC PROFILE, CHARTS & PATTERN INSIGHTS
         ═══════════════════════════════════════════════════════════════ */}
      <div
        className={`space-y-5 ${activeTab !== 'profile' ? 'hide-on-screen-only' : ''}`}
      >
        {/* Visual Charts Block */}
        {hasVisualProfile && (
          <div className="space-y-4">
            {report.spectrum && <NormativeSpectrumBar {...report.spectrum} />}

            {report.radarAxes && report.radarAxes.length >= 3 && report.dimensionBars && report.dimensionBars.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                <ProfileRadarChart title={report.radarTitle} axes={report.radarAxes} />
                <DimensionProfileBars
                  title={report.dimensionBarsTitle}
                  subtitle={report.dimensionBarsSubtitle}
                  items={report.dimensionBars}
                />
              </div>
            ) : (
              <>
                {report.radarAxes && report.radarAxes.length >= 3 && (
                  <ProfileRadarChart title={report.radarTitle} axes={report.radarAxes} />
                )}
                {report.dimensionBars && report.dimensionBars.length > 0 && (
                  <DimensionProfileBars
                    title={report.dimensionBarsTitle}
                    subtitle={report.dimensionBarsSubtitle}
                    items={report.dimensionBars}
                  />
                )}
              </>
            )}
          </div>
        )}

        {/* Pattern & Factor Interaction Cards */}
        <div className="space-y-3">
          <h3 className="text-sm sm:text-base font-extrabold text-[var(--pnh-text)] flex items-center gap-2 m-0">
            <Sparkles className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
            <span>{report.patternTitle}</span>
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {report.patternInsights.map((insight, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[var(--pnh-text)] m-0">
                    {insight.title}
                  </h4>
                  {insight.badge && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        TONE_BADGE_STYLES[insight.tone || 'neutral']
                      }`}
                    >
                      {insight.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] leading-7 m-0">
                  {insight.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths vs Attention Areas (Strength-Based Clinical Framing) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-success-bg)]/45 border border-[var(--pnh-success-border)]/60 space-y-2.5">
            <h4 className="text-sm font-extrabold text-[var(--pnh-success)] flex items-center gap-2 m-0">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>نقاط قوت و عوامل محافظ</span>
            </h4>
            <ul className="space-y-2 m-0 p-0 list-none">
              {report.strengths.map((item, idx) => (
                <li
                  key={idx}
                  className="text-xs sm:text-sm text-[var(--pnh-text)] leading-relaxed flex items-start gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--pnh-success)] mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 sm:p-5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-2.5">
            <h4 className="text-sm font-extrabold text-[var(--pnh-text)] flex items-center gap-2 m-0">
              <Compass className="w-4 h-4 text-[var(--pnh-accent-strong)] shrink-0" aria-hidden="true" />
              <span>محورهای نیازمند توجه و رشد</span>
            </h4>
            <ul className="space-y-2 m-0 p-0 list-none">
              {report.attentionAreas.map((item, idx) => (
                <li
                  key={idx}
                  className="text-xs sm:text-sm text-[var(--pnh-text-muted)] leading-relaxed flex items-start gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--pnh-accent)] mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TAB 2: EVIDENCE-BASED PERSONALIZED RECOMMENDATIONS
         ═══════════════════════════════════════════════════════════════ */}
      <div
        className={`smart-recs-section space-y-3.5 ${activeTab !== 'recs' ? 'hide-on-screen-only' : ''}`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-[var(--pnh-text)] m-0">
            پیشنهادهای علمی متناسب با الگوی پاسخ‌های شما
          </h3>
        </div>

        <div className="space-y-3">
          {report.recommendations.map((item, idx) => {
            const Icon = REC_ICONS[item.iconKey] || Sprout;
            return (
              <div
                key={idx}
                className={`smart-recommendation-card flex items-start gap-3.5 p-4 sm:p-5 rounded-[var(--pnh-radius-md)] border ${
                  item.isHighPriority
                    ? 'bg-[var(--pnh-warning-bg)]/70 border-[var(--pnh-warning-border)]'
                    : 'bg-[var(--pnh-surface-elevated)] border-[var(--pnh-border)]'
                }`}
              >
                <div className="w-10 h-10 rounded-[14px] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm sm:text-[15px] font-extrabold text-[var(--pnh-text)] leading-snug m-0">
                      {item.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)]">
                        {item.modality}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--pnh-surface)] border border-[var(--pnh-border)] text-[var(--pnh-text-muted)]">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] leading-7 m-0">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TAB 3: TAILORED PRACTICAL EXERCISE
         ═══════════════════════════════════════════════════════════════ */}
      <div
        className={`smart-exercise-section p-5 sm:p-6 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-4 ${
          activeTab !== 'exercise' ? 'hide-on-screen-only' : ''
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[14px] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
              <Wind className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[var(--pnh-text)] m-0">
                {report.exercise.title}
              </h3>
              <p className="text-xs text-[var(--pnh-text-muted)] m-0 mt-0.5">
                {report.exercise.modality} · مدت زمان: {report.exercise.duration}
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] leading-7 p-3.5 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] m-0">
          <strong className="text-[var(--pnh-text)]">چرا این تمرین برای الگوی شما مؤثر است؟</strong>{' '}
          {report.exercise.rationale}
        </p>

        <ol className="space-y-3 m-0 p-0 list-none">
          {report.exercise.steps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-xs sm:text-sm text-[var(--pnh-text)] leading-7"
            >
              <span className="w-6 h-6 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                {(idx + 1).toLocaleString('fa-IR')}
              </span>
              <span className="flex-1">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TAB 4: THERAPIST COLLABORATION BRIEF
         ═══════════════════════════════════════════════════════════════ */}
      <div
        className={`p-5 sm:p-6 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-5 ${
          activeTab !== 'therapist' ? 'hide-on-screen-only' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[14px] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[var(--pnh-text)] m-0">
                آماده‌سازی برای گفت‌وگو با درمانگر پناه
              </h3>
              <p className="text-xs text-[var(--pnh-text-muted)] m-0 mt-0.5">
                نتیجه این آزمون در پرونده محرمانه شما ذخیره شده و در دسترس درمانگر انتخابی‌تان قرار می‌گیرد
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${
              report.therapistBrief.readinessLevel === 'priority_clinical_review'
                ? TONE_BADGE_STYLES.error
                : report.therapistBrief.readinessLevel === 'recommended_consultation'
                  ? TONE_BADGE_STYLES.warning
                  : TONE_BADGE_STYLES.success
            }`}
          >
            {report.therapistBrief.readinessLabel}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-[var(--pnh-text)] leading-7 m-0">
          {report.therapistBrief.whatThisTellsTherapist}
        </p>

        {/* Suggested questions for the client to ask in their therapy session */}
        <div className="space-y-2.5">
          <h4 className="text-xs sm:text-sm font-extrabold text-[var(--pnh-text)] m-0">
            پرسش‌های پیشنهادی برای مطرح کردن در جلسه مشاوره:
          </h4>
          <ul className="space-y-2 m-0 p-0 list-none">
            {report.therapistBrief.suggestedSessionQuestions.map((q, idx) => (
              <li
                key={idx}
                className="p-3 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] text-xs sm:text-sm text-[var(--pnh-text)] leading-relaxed flex items-start gap-2.5"
              >
                <MessageSquareHeart
                  className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Standardized psychometric summary strip */}
        <div className="p-3.5 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11.5px] font-bold text-[var(--pnh-text-muted)]">
            خلاصه استاندارد برای پرونده بالینی:
          </span>
          <code
            dir="ltr"
            className="text-xs font-semibold text-[var(--pnh-text)] break-all"
          >
            {report.therapistBrief.clinicalSummaryLine}
          </code>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--pnh-divider)]">
          <span className="text-xs text-[var(--pnh-text-muted)]">
            هنوز نوبت مشاوره رزرو نکرده‌اید؟ می‌توانید همین حالا درمانگر مناسب خود را انتخاب کنید.
          </span>
          <Link
            to="/booking"
            className="btn-primary-pill text-sm no-underline"
          >
            انتخاب درمانگر و رزرو نوبت
          </Link>
        </div>
      </div>

      {/* ── Scientific Citation & Psychometric Limits Footer ──────────── */}
      <footer className="pt-4 border-t border-[var(--pnh-divider)] flex items-start gap-2.5 text-[11.5px] sm:text-xs text-[var(--pnh-text-muted)] leading-relaxed">
        <BookOpen className="w-4 h-4 shrink-0 mt-0.5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="m-0">
            <strong className="text-[var(--pnh-text)]">مبنای علمی:</strong> {report.instrumentCitation}
          </p>
          <p className="m-0">{report.scientificLimits}</p>
        </div>
      </footer>
    </section>
  );
};
