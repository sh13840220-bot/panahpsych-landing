import React, { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock3,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Reveal } from '../components/Reveal';
import { resolveAssessmentMetaByStoredType } from '../assessments/catalog';
import type { StoredAssessmentDetails } from '../assessments/analysisEngine';
import { TestEmblemIcon } from '../assessments/AssessmentArt';
import { Badge, Button, Card, Container, EmptyState, PageHeader, Skeleton } from '../ui';

export type AssessmentResultItem = {
  id: string;
  test_type: string;
  result: string;
  details?: StoredAssessmentDetails | null;
  completed_at: string;
};

function splitMetrics(rawResult: string): string[] {
  return (rawResult || '')
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function AssessmentResultsView({
  results,
  loading,
}: {
  results: AssessmentResultItem[];
  loading: boolean;
}) {
  const groupedResults = results.reduce<Record<string, AssessmentResultItem[]>>((acc, item) => {
    const type = item.test_type || 'آزمون عمومی';
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(item);
    return acc;
  }, {});

  const testTypes = Object.keys(groupedResults);

  const formatDateTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const dateStr = date.toLocaleDateString('fa-IR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      const timeStr = date.toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return { dateStr, timeStr };
    } catch {
      return { dateStr: isoString, timeStr: '' };
    }
  };

  return (
    <main className="flex-1 pt-[112px] sm:pt-[132px] pb-20">
      <Container size="md">
        <Reveal>
          <Card variant="glass" padding="lg" className="space-y-6 text-start">
            <PageHeader
              title="کارنامه و تاریخچه آزمون‌ها"
              description="آرشیو محرمانه ارزیابی‌های روان‌شناختی ثبت‌شده شما در پناه"
              actions={
                <div className="flex flex-wrap items-center gap-2">
                  <Button as={Link} to="/booking" variant="secondary" size="sm">
                    رزرو جلسه با درمانگر
                  </Button>
                  <Button as={Link} to="/dashboard" variant="primary" size="sm">
                    بازگشت به پنل
                  </Button>
                </div>
              }
            />

            <div className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] flex items-start gap-3">
              <div className="w-9 h-9 rounded-[12px] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-xs sm:text-sm text-[var(--pnh-text-muted)] leading-relaxed m-0">
                نتایج ثبت‌شده در این بخش به شما کمک می‌کند روند تغییرات هیجانی و شناختی خود را در طول زمان ببینید و برای درمانگری که از او نوبت ویزیت گرفته‌اید به‌عنوان پشتوانه ارزیابی بالینی قابل استفاده است.
              </p>
            </div>

            <hr className="border-0 border-t border-[var(--pnh-divider)]" />

            {loading ? (
              <div className="space-y-3 py-4" role="status">
                <p className="text-sm text-[var(--pnh-text-muted)] text-center">
                  در حال بارگیری نتایج...
                </p>
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : testTypes.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="w-6 h-6" aria-hidden="true" />}
                title="شما هنوز در هیچ آزمونی شرکت نکرده‌اید."
                description="با شرکت در آزمون‌های استاندارد پناه، تحلیل علمی و نموداری دریافت کنید و پیش از جلسه مشاوره آماده‌تر باشید."
                action={
                  <Button as={Link} to="/assessments" variant="primary" size="md">
                    مشاهده و شروع آزمون‌ها
                  </Button>
                }
              />
            ) : (
              <div className="space-y-6">
                {testTypes.map((type) => {
                  const items = groupedResults[type];
                  const meta = resolveAssessmentMetaByStoredType(type);
                  return (
                    <Card key={type} variant="subtle" padding="md" className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-dashed border-[var(--pnh-divider)]">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-[14px] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
                            {meta ? (
                              <TestEmblemIcon testKey={meta.key} className="w-5 h-5" />
                            ) : (
                              <ClipboardList className="w-5 h-5" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h2 className="text-base sm:text-lg font-extrabold text-[var(--pnh-text)] m-0">
                              {meta ? meta.title : `آزمون ${type}`}
                            </h2>
                            {meta && (
                              <span className="text-xs text-[var(--pnh-text-muted)]">
                                {meta.categoryLabel}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="neutral">
                            {items.length.toLocaleString('fa-IR')} مرتبه انجام شده
                          </Badge>
                          {meta && (
                            <Button as={Link} to={meta.link} variant="ghost" size="sm">
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>اجرای مجدد</span>
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {items.map((item, index) => {
                          const { dateStr, timeStr } = formatDateTime(item.completed_at);
                          const metrics = splitMetrics(item.result);
                          const isLatest = index === 0;
                          return (
                            <div
                              key={item.id}
                              className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs sm:text-sm font-bold text-[var(--pnh-text)]">
                                    ارزیابی شماره {(items.length - index).toLocaleString('fa-IR')}
                                  </span>
                                  {isLatest && items.length > 1 && (
                                    <Badge tone="primary">آخرین ارزیابی</Badge>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--pnh-text-muted)]">
                                  <span className="inline-flex items-center gap-1">
                                    <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{dateStr}</span>
                                  </span>
                                  {timeStr && (
                                    <span className="inline-flex items-center gap-1">
                                      <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>ساعت {timeStr}</span>
                                    </span>
                                  )}
                                </div>
                              </div>

                              {metrics.length > 1 ? (
                                <div className="flex flex-wrap gap-2">
                                  {metrics.map((metric, mIdx) => (
                                    <span
                                      key={mIdx}
                                      className="px-3 py-1.5 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] text-xs sm:text-sm font-semibold text-[var(--pnh-text)]"
                                    >
                                      {metric}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <div className="px-3.5 py-2.5 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] text-sm text-[var(--pnh-text)] leading-relaxed">
                                  <strong>نتیجه:</strong> {item.result}
                                </div>
                              )}

                              {item.details && item.details.version === 2 && (
                                <details className="group pt-1">
                                  <summary className="list-none cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-[var(--pnh-primary-text)] hover:underline">
                                    <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
                                    <span>مشاهده خلاصه تحلیل علمی و نکات جلسه درمان</span>
                                  </summary>
                                  <div className="mt-3 p-4 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-3 text-xs sm:text-sm">
                                    {item.details.safetyAlert && (
                                      <div className="p-3 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-error-bg)] border border-[var(--pnh-error-border)] text-[var(--pnh-error)] flex items-start gap-2">
                                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                                        <div>
                                          <strong className="block">{item.details.safetyAlert.title}</strong>
                                          <span>{item.details.safetyAlert.message}</span>
                                        </div>
                                      </div>
                                    )}
                                    <div className="space-y-1">
                                      <strong className="block text-[var(--pnh-text)]">
                                        {item.details.headline}
                                      </strong>
                                      <p className="text-[var(--pnh-text-muted)] leading-relaxed m-0">
                                        {item.details.executiveSummary}
                                      </p>
                                    </div>
                                    {item.details.suggestedSessionQuestions?.length > 0 && (
                                      <div className="space-y-1.5 pt-2 border-t border-[var(--pnh-divider)]">
                                        <strong className="block text-xs text-[var(--pnh-text)]">
                                          پرسش‌های پیشنهادی برای جلسه با درمانگر:
                                        </strong>
                                        <ul className="m-0 pe-0 ps-4 space-y-1 text-xs text-[var(--pnh-text-muted)]">
                                          {item.details.suggestedSessionQuestions.map((q, qIdx) => (
                                            <li key={qIdx}>{q}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </div>
                                </details>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}

            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Button as={Link} to="/assessments" variant="primary" size="md">
                شرکت در آزمون جدید
              </Button>
              <Button as={Link} to="/booking" variant="secondary" size="md">
                رزرو جلسه با درمانگر
              </Button>
            </div>
          </Card>
        </Reveal>
      </Container>
    </main>
  );
}

export function AssessmentResultsPage() {
  const { user, loading: authLoading } = useAuth();
  const [results, setResults] = useState<AssessmentResultItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      try {
        const { data, error } = await supabase
          .from('assessment_results')
          .select('id, test_type, result, details, completed_at')
          .order('completed_at', { ascending: false });

        if (!error && data) {
          setResults(data as AssessmentResultItem[]);
        } else if (error) {
          const fallback = await supabase
            .from('assessment_results')
            .select('id, test_type, result, completed_at')
            .order('completed_at', { ascending: false });
          if (!fallback.error && fallback.data) {
            setResults(fallback.data as AssessmentResultItem[]);
          }
        }
      } catch (err) {
        console.warn('Error fetching assessment results:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [user]);

  if (authLoading) {
    return (
      <main className="flex-1 flex items-center justify-center pt-[120px] pb-20">
        <Container size="sm">
          <Card variant="glass" padding="lg" className="text-center">
            <p className="text-sm text-[var(--pnh-text-muted)]">در حال بررسی حساب کاربری...</p>
          </Card>
        </Container>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/auth-soon" replace />;
  }

  return <AssessmentResultsView results={results} loading={loading} />;
}
