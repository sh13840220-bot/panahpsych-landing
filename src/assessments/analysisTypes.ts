import type { AssessmentKey } from './catalog';
import type { ChartTone, DimensionBarItem, RadarAxis, SpectrumBand } from './AssessmentCharts';

export type CategoryType =
  | 'سبک زندگی'
  | 'فعالیت‌های روزانه'
  | 'نیاز به مراجعه به متخصص'
  | 'تنظیم هیجان'
  | 'اصلاح شناختی'
  | 'خودمراقبتی'
  | 'ارتباطات و مرزبندی'
  | 'رشد فردی';

export type RecommendationIconKey =
  | 'leaf'
  | 'calendar'
  | 'stethoscope'
  | 'waves'
  | 'lightbulb'
  | 'heart'
  | 'shield'
  | 'compass'
  | 'wind'
  | 'sparkles';

export interface RecommendationItem {
  title: string;
  category: CategoryType;
  modality: string;
  iconKey: RecommendationIconKey;
  description: string;
  isHighPriority?: boolean;
}

export interface PatternInsight {
  title: string;
  badge?: string;
  tone?: ChartTone;
  body: string;
}

export interface SafetyAlert {
  level: 'urgent' | 'elevated';
  title: string;
  message: string;
  hotlines: Array<{ name: string; number: string; note: string }>;
}

export interface ValidityNote {
  status: 'valid' | 'caution' | 'invalid';
  title: string;
  detail: string;
}

export interface PracticalExercise {
  title: string;
  modality: string;
  duration: string;
  rationale: string;
  steps: string[];
}

export interface TherapistBrief {
  readinessLevel: 'routine_self_knowledge' | 'recommended_consultation' | 'priority_clinical_review';
  readinessLabel: string;
  whatThisTellsTherapist: string;
  suggestedSessionQuestions: string[];
  clinicalSummaryLine: string;
}

export interface ScientificAnalysisReport {
  testId: AssessmentKey;
  testTitleFa: string;
  instrumentCitation: string;
  timeframeNote: string;
  scopeKind:
    | 'clinical_screening'
    | 'personality_trait'
    | 'preference_typology'
    | 'cognitive_emotional_skill';

  safetyAlert?: SafetyAlert;
  validityNote?: ValidityNote;

  headline: string;
  severityTone: 'normal' | 'mild' | 'moderate' | 'severe';
  severityLabel: string;
  executiveSummary: string;

  patternTitle: string;
  patternInsights: PatternInsight[];

  spectrum?: {
    label: string;
    value: number;
    min: number;
    max: number;
    unit?: string;
    bands: SpectrumBand[];
  };
  radarTitle?: string;
  radarAxes?: RadarAxis[];
  dimensionBarsTitle?: string;
  dimensionBarsSubtitle?: string;
  dimensionBars?: DimensionBarItem[];

  strengths: string[];
  attentionAreas: string[];

  recommendations: RecommendationItem[];
  exercise: PracticalExercise;
  therapistBrief: TherapistBrief;
  scientificLimits: string;
}

export const IRAN_CRISIS_HOTLINES: SafetyAlert['hotlines'] = [
  {
    name: 'خط صدای مشاور سازمان بهزیستی',
    number: '۱۴۸۰',
    note: 'مشاوره رایگان تلفنی در ساعات اداری و عصر',
  },
  {
    name: 'اورژانس اجتماعی (در شرایط بحران حاد)',
    number: '۱۲۳',
    note: 'پاسخ‌گویی ۲۴ ساعته برای حمایت فوری و مداخله در بحران',
  },
  {
    name: 'اورژانس فوریت‌های پزشکی',
    number: '۱۱۵',
    note: 'در صورت احساس خطر فوری برای ایمنی خود یا دیگران',
  },
];
