import React, { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { CalendarDays, ClipboardList, Clock3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Reveal } from '../components/Reveal';
import { Footer } from '../components/Footer';
import { Badge, Button, Card, Container, EmptyState, PageHeader, Skeleton } from '../ui';

export type AssessmentResultItem = {
  id: string;
  test_type: string;
  result: string;
  completed_at: string;
};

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
              title="کارنامه و نتایج آزمون‌ها"
              description="تاریخچه تمام ارزیابی‌های روان‌شناختی ثبت‌شده شما"
              actions={
                <Button as={Link} to="/dashboard" variant="primary" size="sm">
                  بازگشت به پنل
                </Button>
              }
            />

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
                  return (
                    <Card key={type} variant="subtle" padding="md" className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dashed border-[var(--pnh-divider)]">
                        <h2 className="text-lg font-bold text-[var(--pnh-text)]">آزمون {type}</h2>
                        <Badge tone="neutral">{items.length} مرتبه انجام شده</Badge>
                      </div>

                      <div className="space-y-3">
                        {items.map((item, index) => {
                          const { dateStr, timeStr } = formatDateTime(item.completed_at);
                          return (
                            <div
                              key={item.id}
                              className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--pnh-text)]">
                                  <ClipboardList
                                    className="w-4 h-4 text-[var(--pnh-primary-text)]"
                                    aria-hidden="true"
                                  />
                                  <span>ارزیابی شماره {items.length - index}</span>
                                </span>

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

                              <div className="px-3.5 py-2.5 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] text-sm text-[var(--pnh-text)] leading-relaxed">
                                <strong>نتیجه:</strong> {item.result}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}

            <div className="pt-2 flex justify-center">
              <Button as={Link} to="/assessments" variant="primary" size="md">
                شرکت در آزمون جدید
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
          .select('id, test_type, result, completed_at')
          .order('completed_at', { ascending: false });

        if (!error && data) {
          setResults(data);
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

  return (
    <>
      <AssessmentResultsView results={results} loading={loading} />
      <Footer />
    </>
  );
}
