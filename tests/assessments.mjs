import assert from 'node:assert/strict';
import { ASSESSMENTS_CATALOG, resolveAssessmentMetaByStoredType } from '../src/assessments/catalog.ts';
import { NEO_240_FACETS, scoreNeo240 } from '../src/assessments/neo240Scoring.ts';
import {
  buildStoredAssessmentDetails,
  generateScientificAnalysis,
} from '../src/assessments/analysisEngine.ts';

// 1. Catalog & Stored Type Resolution
assert.equal(ASSESSMENTS_CATALOG.length, 11, 'Catalog must contain all 11 assessments');
const mbtiMeta = ASSESSMENTS_CATALOG.find((a) => a.key === 'MBTI');
assert.equal(mbtiMeta?.questionCount, 87, 'MBTI catalog question count must match 87-item Form M');

const storedTypes = [
  'عزت نفس روزنبرگ',
  'GAD-7',
  'DASS-21',
  'BDI-II',
  'BAI (اضطراب بک)',
  'SCL-90-R (نشانه‌های روانی)',
  'انعطاف‌پذیری شناختی (CFI)',
  'هوش هیجانی بار-آن (Bar-On EQ-i)',
  'MBTI',
  'NEO-FFI',
  'NEO (پرسشنامه جامع ۲۴۰ سؤالی شخصیت)',
];
for (const stored of storedTypes) {
  const resolved = resolveAssessmentMetaByStoredType(stored);
  assert.ok(resolved, `Stored test_type "${stored}" must resolve to catalog metadata`);
}

// 2. NEO-PI-R 240 Psychometric Keying Integrity (Costa & McCrae Form S)
assert.equal(NEO_240_FACETS.length, 30, 'NEO-PI-R must have exactly 30 facets');
const seenItems = new Set();
const domainFacetCount = { N: 0, E: 0, O: 0, A: 0, C: 0 };

for (const facet of NEO_240_FACETS) {
  domainFacetCount[facet.domain] += 1;
  assert.equal(facet.items.length, 8, `Facet ${facet.code} must have 8 items`);
  const itemSet = new Set(facet.items);
  for (const rev of facet.reverseItems) {
    assert.ok(itemSet.has(rev), `Reverse item ${rev} must belong to facet ${facet.code}`);
  }
  for (const item of facet.items) {
    assert.ok(item >= 1 && item <= 240, `Item ${item} out of 1..240 range`);
    assert.ok(!seenItems.has(item), `Duplicate NEO-240 item ${item}`);
    seenItems.add(item);
  }
}
assert.equal(seenItems.size, 240, 'All 240 items must be covered exactly once');
assert.deepEqual(domainFacetCount, { N: 6, E: 6, O: 6, A: 6, C: 6 });

// Verify exact reverse keying: answering 4 on forward items and 0 on reverse items yields 32/32 per facet & 192/192 per domain
const reverseSet = new Set(NEO_240_FACETS.flatMap((f) => f.reverseItems));
const maxAnswers = Array.from({ length: 240 }, (_, i) => (reverseSet.has(i + 1) ? 0 : 4));
const minAnswers = Array.from({ length: 240 }, (_, i) => (reverseSet.has(i + 1) ? 4 : 0));

const maxScored = scoreNeo240(maxAnswers);
const minScored = scoreNeo240(minAnswers);

for (const d of ['N', 'E', 'O', 'A', 'C']) {
  assert.equal(maxScored.domainScores[d], 192, `Max domain ${d} must equal 192`);
  assert.equal(minScored.domainScores[d], 0, `Min domain ${d} must equal 0`);
}
for (const f of NEO_240_FACETS) {
  assert.equal(maxScored.facetScores[f.code], 32, `Max facet ${f.code} must equal 32`);
  assert.equal(minScored.facetScores[f.code], 0, `Min facet ${f.code} must equal 0`);
}

// Validity check: 10 consecutive zeros triggers invalid flag
const streakAnswers = Array.from({ length: 240 }, (_, i) => (i < 10 ? 0 : i % 5));
const streakScored = scoreNeo240(streakAnswers);
assert.equal(streakScored.validity.isInvalid, true, 'Streak of 10 zeros must flag invalid profile');

// Valid varied response set
const variedAnswers = Array.from({ length: 240 }, (_, i) => (i * 3 + 1) % 5);
const variedScored = scoreNeo240(variedAnswers);
assert.equal(variedScored.validity.isInvalid, false, 'Varied responses must be valid');

// 3. Scientific Analysis Engine Verification for All 11 Tests
const emojiPattern = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

function assertValidReport(report, expectedId) {
  assert.equal(report.testId, expectedId);
  assert.ok(report.headline.length > 5, `${expectedId}: headline required`);
  assert.ok(report.executiveSummary.length > 20, `${expectedId}: executiveSummary required`);
  assert.ok(report.instrumentCitation.length > 5, `${expectedId}: citation required`);
  assert.ok(report.scientificLimits.length > 20, `${expectedId}: scientificLimits required`);
  assert.ok(report.patternInsights.length >= 1, `${expectedId}: patternInsights required`);
  assert.ok(report.recommendations.length >= 2, `${expectedId}: recommendations required`);
  assert.ok(report.exercise.steps.length >= 3, `${expectedId}: exercise steps required`);
  assert.ok(
    report.therapistBrief.suggestedSessionQuestions.length >= 2,
    `${expectedId}: therapist questions required`,
  );
  const serialized = JSON.stringify(report);
  assert.equal(
    emojiPattern.test(serialized),
    false,
    `${expectedId}: report must not contain emojis per PANAH design language`,
  );
}

// 3.1 DASS-21
const dassNormal = generateScientificAnalysis('DASS21', { D: 4, A: 2, S: 8 });
assertValidReport(dassNormal, 'DASS21');
assert.equal(dassNormal.severityTone, 'normal');

const dassSevereAnswers = new Array(21).fill(0);
dassSevereAnswers[9] = 3; // item 10 hopelessness
dassSevereAnswers[20] = 3; // item 21 meaninglessness
const dassSevere = generateScientificAnalysis('DASS21', {
  D: 30,
  A: 18,
  S: 28,
  answers: dassSevereAnswers,
});
assertValidReport(dassSevere, 'DASS21');
assert.equal(dassSevere.severityTone, 'severe');
assert.ok(dassSevere.safetyAlert, 'DASS-21 extreme depression must trigger safetyAlert');

// 3.2 GAD-7 (Worry vs Tension + GAD-2)
const gadCognitive = generateScientificAnalysis('GAD7', {
  score: 13,
  answers: [3, 3, 3, 1, 0, 0, 3],
});
assertValidReport(gadCognitive, 'GAD7');
assert.equal(gadCognitive.severityTone, 'moderate');
assert.ok(
  gadCognitive.patternInsights.some((p) => p.title.includes('GAD-2')),
  'GAD-7 with per-item answers must compute GAD-2 indicator',
);

// 3.3 BDI-II (Critical Item 9 Safety & Cognitive vs Somatic)
const bdiSafeAnswers = new Array(21).fill(0);
const bdiNormal = generateScientificAnalysis('BDI2', { score: 0, answers: bdiSafeAnswers });
assertValidReport(bdiNormal, 'BDI2');
assert.equal(bdiNormal.safetyAlert, undefined);

const bdiUrgentAnswers = new Array(21).fill(1);
bdiUrgentAnswers[8] = 3; // Item 9 suicidal ideation severe
const bdiUrgent = generateScientificAnalysis('BDI2', { score: 23, answers: bdiUrgentAnswers });
assertValidReport(bdiUrgent, 'BDI2');
assert.equal(bdiUrgent.safetyAlert?.level, 'urgent', 'BDI-II Item 9 >= 2 must trigger urgent safetyAlert');
assert.ok(bdiUrgent.safetyAlert?.hotlines.length >= 3);

// 3.4 BAI (Previously broken — must now return real BAI report, not NEO-FFI!)
const baiReport = generateScientificAnalysis('BAI', {
  score: 28,
  somatic: 20,
  cognitive: 4,
  fear: 4,
});
assertValidReport(baiReport, 'BAI');
assert.equal(baiReport.severityTone, 'severe');
assert.ok(
  baiReport.patternInsights.some((p) => p.title.includes('هم‌پوشانی علائم بدنی')),
  'High somatic BAI must include medical rule-out guidance',
);

// 3.5 SCL-90-R (Previously broken — must now analyze GSI/PST/PSDI + Q15 safety!)
const sclAnswers = new Array(90).fill(0);
sclAnswers[14] = 2; // Q15 suicidal ideation
const sclReport = generateScientificAnalysis('SCL90', {
  gsi: 1.65,
  pst: 52,
  psdi: 2.85,
  totalRaw: 148,
  dimMeans: { SOM: 1.2, OC: 2.4, INT: 1.8, DEP: 2.6, ANX: 2.1, HOS: 0.7, PHOB: 0.4, PAR: 0.9, PSY: 0.5 },
  answers: sclAnswers,
});
assertValidReport(sclReport, 'SCL90');
assert.equal(sclReport.safetyAlert?.level, 'urgent', 'SCL-90 Q15 >= 2 must trigger urgent safetyAlert');
assert.equal(sclReport.dimensionBars?.length, 9, 'SCL-90 must render all 9 clinical dimensions');

// 3.6 Rosenberg (Impostor / Two-factor gap detection)
// Pos items [0,2,3,6,9]=3 -> 15/15; Neg items [1,4,5,7,8]=3 -> reverse 0/15 => total 15
const rsesGapAnswers = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
const rsesReport = generateScientificAnalysis('ROSENBERG', { score: 15, answers: rsesGapAnswers });
assertValidReport(rsesReport, 'ROSENBERG');
assert.ok(
  rsesReport.patternInsights.some((p) => p.title.includes('الگوی دوگانه')),
  'Rosenberg must detect high positive self-worth + harsh inner critic gap',
);

// 3.7 CFI (Alternatives x Control matrix)
const cfiHighAltLowCtrl = generateScientificAnalysis('CFI', {
  score: 88,
  alternatives: 64,
  control: 16,
  justification: 8,
});
assertValidReport(cfiHighAltLowCtrl, 'CFI');
assert.ok(
  cfiHighAltLowCtrl.patternInsights[0].title.includes('تحت فشار در بحران'),
  'CFI must identify High Alternatives + Low Control pattern',
);

// 3.8 Bar-On EQ-i (Top 3 strengths & lowest 3 growth edges dynamically targeted)
const barOnReport = generateScientificAnalysis('BARON', {
  score: 310,
  composites: { intrapersonal: 100, interpersonal: 75, adaptability: 65, stress: 32, generalMood: 38 },
  subscales: {
    ES: 24, AS: 11, SR: 22, SA: 21, IN: 22,
    EM: 28, IR: 25, RE: 22,
    PS: 23, RT: 21, FL: 21,
    ST: 13, IC: 12,
    OP: 19, HA: 19,
  },
});
assertValidReport(barOnReport, 'BARON');
assert.ok(
  barOnReport.recommendations.some((r) => r.title.includes('جرئت‌ورزی')),
  'Bar-On must generate targeted recommendation for weakest subscale (AS)',
);

// 3.9 MBTI (Borderline clarity detection + scientific transparency)
const mbtiReport = generateScientificAnalysis('MBTI', {
  type: 'INFJ',
  typeName: 'شهودی درون‌گرا با احساسی برون‌گرا',
  rawScores: { E: 11, I: 12, S: 8, N: 16, T: 10, F: 11, J: 18, P: 6 },
});
assertValidReport(mbtiReport, 'MBTI');
assert.equal(mbtiReport.validityNote?.status, 'caution', 'MBTI with 2+ borderline axes must display clarity caution');

// 3.10 NEO-FFI (N high x C high perfectionism circumplex detection)
const neoFfiReport = generateScientificAnalysis('NEOFFI', {
  scores: { N: 52, E: 22, O: 48, A: 44, C: 54 },
});
assertValidReport(neoFfiReport, 'NEOFFI');
assert.ok(
  neoFfiReport.patternInsights.some((p) => p.title.includes('کمال‌گرایی')),
  'NEO-FFI must detect High N x High C perfectionistic risk style',
);
assert.equal(neoFfiReport.radarAxes?.length, 5);

// 3.11 NEO-PI-R 240 (Valid + Intra-domain facet contrast)
const neo240Facets = Object.fromEntries(NEO_240_FACETS.map((f) => [f.code, 16]));
neo240Facets.N1 = 29; // High anxiety
neo240Facets.N5 = 7;  // Low impulsiveness (22-point intra-domain contrast!)
const neo240Report = generateScientificAnalysis('NEO240', {
  domainScores: { N: 102, E: 96, O: 128, A: 115, C: 134 },
  facetScores: neo240Facets,
  validity: { isInvalid: false, missingCount: 0, agreeCount: 112, hasAgreementWarning: false },
});
assertValidReport(neo240Report, 'NEO240');
assert.equal(neo240Report.validityNote?.status, 'valid');
assert.ok(
  neo240Report.patternInsights.some((p) => p.title.includes('درون‌عاملی')),
  'NEO-240 must detect significant intra-domain facet contrasts',
);

// 4. Verify compact JSON snapshot serialization for therapist portal (`details` column <= 32KB)
const detailsSnapshot = buildStoredAssessmentDetails('BDI2', {
  score: 23,
  answers: bdiUrgentAnswers,
});
assert.equal(detailsSnapshot.version, 2);
assert.equal(detailsSnapshot.safetyAlert?.level, 'urgent');
assert.ok(Buffer.byteLength(JSON.stringify(detailsSnapshot), 'utf8') < 16384);

console.log('All 11 PANAH psychological assessment scoring & scientific interpretation tests passed!');
