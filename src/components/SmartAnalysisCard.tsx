import React, { Suspense, lazy } from 'react';
import type { CategoryType, RecommendationItem } from '../assessments/analysisTypes';
import type { TestType } from '../assessments/analysisEngine';

export type { CategoryType, RecommendationItem, TestType };

const SmartAnalysisCardImpl = lazy(() =>
  import('./SmartAnalysisCardImpl').then((m) => ({ default: m.SmartAnalysisCard })),
);

export interface SmartAnalysisProps {
  testType: TestType;
  data: Record<string, any>;
}

export const SmartAnalysisCard: React.FC<SmartAnalysisProps> = (props) => (
  <Suspense
    fallback={
      <div
        role="status"
        className="mt-6 p-6 rounded-[var(--pnh-radius-lg)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-center text-sm text-[var(--pnh-text-muted)]"
      >
        در حال آماده‌سازی تحلیل علمی و نیمرخ روان‌شناختی…
      </div>
    }
  >
    <SmartAnalysisCardImpl {...props} />
  </Suspense>
);
