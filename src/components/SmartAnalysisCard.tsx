import React, { Suspense, lazy } from 'react';
import type { CategoryType, RecommendationItem, TestType } from './SmartAnalysisCardImpl';

export type { CategoryType, RecommendationItem, TestType };

const SmartAnalysisCardImpl = lazy(() =>
  import('./SmartAnalysisCardImpl').then((m) => ({ default: m.SmartAnalysisCard })),
);

interface SmartAnalysisProps {
  testType: TestType;
  data: any;
}

export const SmartAnalysisCard: React.FC<SmartAnalysisProps> = (props) => (
  <Suspense
    fallback={
      <div
        role="status"
        className="mt-6 p-6 rounded-[var(--pnh-radius-lg)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-center text-sm text-[var(--pnh-text-muted)]"
      >
        در حال آماده‌سازی تحلیل هوشمند…
      </div>
    }
  >
    <SmartAnalysisCardImpl {...props} />
  </Suspense>
);
