import type { AssessmentKey } from './catalog';
import type { ScientificAnalysisReport } from './analysisTypes';
import {
  analyzeBai,
  analyzeBdi2,
  analyzeDass21,
  analyzeGad7,
  analyzeScl90,
  type BaiInput,
  type Bdi2Input,
  type Dass21Input,
  type Gad7Input,
  type Scl90Input,
} from './clinicalInterpreters';
import {
  analyzeBarOn,
  analyzeCfi,
  analyzeMbti,
  analyzeNeo240,
  analyzeNeoFfi,
  analyzeRosenberg,
  type BarOnInput,
  type CfiInput,
  type MbtiInput,
  type Neo240Input,
  type NeoFfiInput,
  type RosenbergInput,
} from './personalityAndSkillsInterpreters';

export type AssessmentAnalysisPayloadMap = {
  DASS21: Dass21Input;
  GAD7: Gad7Input;
  BDI2: Bdi2Input;
  BAI: BaiInput;
  SCL90: Scl90Input;
  ROSENBERG: RosenbergInput;
  CFI: CfiInput;
  BARON: BarOnInput;
  MBTI: MbtiInput;
  NEOFFI: NeoFfiInput;
  NEO240: Neo240Input;
};

export type TestType = AssessmentKey;

/** Normalizes any canonical key or legacy testType label into a strict AssessmentKey. */
export function normalizeAssessmentKey(raw: string): AssessmentKey {
  const s = (raw || '').trim().toUpperCase();
  if (s === 'DASS21' || s.includes('DASS')) return 'DASS21';
  if (s === 'GAD7' || s.includes('GAD')) return 'GAD7';
  if (s === 'BDI2' || s.includes('BDI')) return 'BDI2';
  if (s === 'BAI' || s.includes('اضطراب بک')) return 'BAI';
  if (s === 'SCL90' || s.includes('SCL')) return 'SCL90';
  if (s === 'ROSENBERG' || s.includes('RSES') || s.includes('روزنبرگ')) return 'ROSENBERG';
  if (s === 'CFI' || s.includes('انعطاف')) return 'CFI';
  if (s === 'BARON' || s.includes('BAR-ON') || s.includes('بار-آن') || s.includes('EQ-I')) return 'BARON';
  if (s === 'MBTI') return 'MBTI';
  if (s === 'NEO240' || s.includes('240') || s.includes('PI-R') || s.includes('جامع ۲۴۰')) return 'NEO240';
  return 'NEOFFI';
}

export function generateScientificAnalysis<K extends AssessmentKey>(
  testType: K | string,
  data: AssessmentAnalysisPayloadMap[K] | Record<string, any>,
): ScientificAnalysisReport {
  const key = normalizeAssessmentKey(testType);
  switch (key) {
    case 'DASS21':
      return analyzeDass21(data as Dass21Input);
    case 'GAD7':
      return analyzeGad7(data as Gad7Input);
    case 'BDI2':
      return analyzeBdi2(data as Bdi2Input);
    case 'BAI':
      return analyzeBai(data as BaiInput);
    case 'SCL90':
      return analyzeScl90(data as Scl90Input);
    case 'ROSENBERG':
      return analyzeRosenberg(data as RosenbergInput);
    case 'CFI':
      return analyzeCfi(data as CfiInput);
    case 'BARON':
      return analyzeBarOn(data as BarOnInput);
    case 'MBTI':
      return analyzeMbti(data as MbtiInput);
    case 'NEO240':
      return analyzeNeo240(data as Neo240Input);
    case 'NEOFFI':
    default:
      return analyzeNeoFfi(data as NeoFfiInput);
  }
}

export interface StoredAssessmentDetails {
  version: 2;
  testKey: AssessmentKey;
  testTitleFa: string;
  headline: string;
  severityTone: 'normal' | 'mild' | 'moderate' | 'severe';
  severityLabel: string;
  executiveSummary: string;
  clinicalSummaryLine: string;
  readinessLevel: 'routine_self_knowledge' | 'recommended_consultation' | 'priority_clinical_review';
  readinessLabel: string;
  safetyAlert?: {
    level: 'urgent' | 'elevated';
    title: string;
    message: string;
  };
  validityNote?: {
    status: 'valid' | 'caution' | 'invalid';
    title: string;
    detail: string;
  };
  dimensions?: Array<{
    label: string;
    value: number;
    max: number;
    displayValue: string;
    levelLabel: string;
    tone: string;
  }>;
  radarAxes?: Array<{
    label: string;
    shortLabel?: string;
    value: number;
    max: number;
  }>;
  patternInsights: Array<{
    title: string;
    badge?: string;
    tone?: string;
    body: string;
  }>;
  strengths: string[];
  attentionAreas: string[];
  suggestedSessionQuestions: string[];
  instrumentCitation: string;
  timeframeNote: string;
}

/**
 * Builds a compact, self-contained clinical JSON snapshot (< 6 KB) suitable for
 * persisting in `assessment_results.details` so both the client's archive and
 * their booked PANAH therapist see the full scientific profile & safety flags.
 */
export function buildStoredAssessmentDetails<K extends AssessmentKey>(
  testType: K | string,
  data: AssessmentAnalysisPayloadMap[K] | Record<string, any>,
): StoredAssessmentDetails {
  const report = generateScientificAnalysis(testType, data);
  return {
    version: 2,
    testKey: report.testId,
    testTitleFa: report.testTitleFa,
    headline: report.headline,
    severityTone: report.severityTone,
    severityLabel: report.severityLabel,
    executiveSummary: report.executiveSummary,
    clinicalSummaryLine: report.therapistBrief.clinicalSummaryLine,
    readinessLevel: report.therapistBrief.readinessLevel,
    readinessLabel: report.therapistBrief.readinessLabel,
    ...(report.safetyAlert
      ? {
          safetyAlert: {
            level: report.safetyAlert.level,
            title: report.safetyAlert.title,
            message: report.safetyAlert.message,
          },
        }
      : {}),
    ...(report.validityNote ? { validityNote: report.validityNote } : {}),
    ...(report.dimensionBars
      ? {
          dimensions: report.dimensionBars.map((d) => ({
            label: d.label,
            value: d.value,
            max: d.max,
            displayValue: d.displayValue,
            levelLabel: d.levelLabel,
            tone: d.tone,
          })),
        }
      : {}),
    ...(report.radarAxes
      ? {
          radarAxes: report.radarAxes.map((a) => ({
            label: a.label,
            shortLabel: a.shortLabel,
            value: a.value,
            max: a.max,
          })),
        }
      : {}),
    patternInsights: report.patternInsights.slice(0, 6).map((p) => ({
      title: p.title,
      badge: p.badge,
      tone: p.tone,
      body: p.body,
    })),
    strengths: report.strengths.slice(0, 5),
    attentionAreas: report.attentionAreas.slice(0, 5),
    suggestedSessionQuestions: report.therapistBrief.suggestedSessionQuestions.slice(0, 4),
    instrumentCitation: report.instrumentCitation,
    timeframeNote: report.timeframeNote,
  };
}

export * from './analysisTypes';
export * from './clinicalInterpreters';
export * from './personalityAndSkillsInterpreters';
export * from './neo240Scoring';
