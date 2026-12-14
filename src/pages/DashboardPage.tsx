import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardCheck,
  Clock3,
  LogOut,
  MapPin,
  Phone,
  RefreshCw,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Reveal } from '../components/Reveal';
import { Footer } from '../components/Footer';
import { fa, fee, modes, timeLabel, type Mode, type Payment } from '../booking/visits';
import {
  getAppointmentBadge,
  getAppointmentCategory,
  getPaymentBadge,
  mapAppointmentStatuses,
  type AppointmentFilter,
  type AppointmentStatus,
} from '../booking/clientAppointments';
import {
  Alert,
  Button,
  Card,
  Container,
  EmptyState,
  PageHeader,
  Skeleton,
  StatusPill,
  Tabs,
  type BadgeTone,
} from '../ui';

type Profile = {
  full_name: string | null;
  email: string | null;
};

type AssessmentResult = {
  id: string;
  test_type: string;
  result: string;
  completed_at: string;
};

const jalaliDateFormat = new Intl.DateTimeFormat('fa-IR', {
  timeZone: 'Asia/Tehran',
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export interface DashboardPageViewProps {
  displayName: string;
  email: string;
  profileLoading: boolean;
  appointments: Payment[];
  appointmentStatuses: Record<string, AppointmentStatus>;
  appointmentsLoading: boolean;
  appointmentsError: string;
  onRetryAppointments: () => void;
  resultsCount: number;
  resultsLoading: boolean;
  onSignOut: () => void;
  nowMs?: number;
}

function mapTone(tone: string): BadgeTone {
  if (tone === 'confirmed') return 'confirmed';
  if (tone === 'pending') return 'pending';
  if (tone === 'cancelled') return 'cancelled';
  if (tone === 'warning') return 'warning';
  if (tone === 'error') return 'error';
  return 'neutral';
}

export function DashboardPageView({
  displayName,
  email,
  profileLoading,
  appointments,
  appointmentStatuses,
  appointmentsLoading,
  appointmentsError,
  onRetryAppointments,
  resultsCount,
  resultsLoading,
  onSignOut,
  nowMs = Date.now(),
}: DashboardPageViewProps) {
  const [filter, setFilter] = useState<AppointmentFilter>('all');

  const counts = appointments.reduce(
    (acc, item) => {
      const category = getAppointmentCategory(item, appointmentStatuses[item.id], nowMs);
      if (category !== 'other') {
        acc[category] += 1;
      }
      acc.all += 1;
      return acc;
    },
    { all: 0, upcoming: 0, awaiting_resolution: 0, completed: 0, cancelled: 0 },
  );

  const visibleAppointments =
    filter === 'all'
      ? appointments
      : appointments.filter(
          (item) => getAppointmentCategory(item, appointmentStatuses[item.id], nowMs) === filter,
        );

  const filterTabs: { id: AppointmentFilter; label: string; count: string }[] = [
    { id: 'all', label: 'همه', count: fa(counts.all) },
    { id: 'upcoming', label: 'پیش‌رو', count: fa(counts.upcoming) },
    { id: 'awaiting_resolution', label: 'در انتظار تعیین وضعیت', count: fa(counts.awaiting_resolution) },
    { id: 'completed', label: 'برگزارشده', count: fa(counts.completed) },
    { id: 'cancelled', label: 'لغوشده', count: fa(counts.cancelled) },
  ];

  const renderModeIcon = (kind: Mode) => {
    if (kind === 'online') return <Video className="w-4 h-4 shrink-0" aria-hidden="true" />;
    if (kind === 'phone') return <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />;
    return <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />;
  };

  return (
    <main className="flex-1 pt-[112px] sm:pt-[132px] pb-16">
      <Container size="md" className="space-y-6">
        <Reveal>
          <Card variant="glass" padding="lg" className="space-y-6">
            <PageHeader
              title={
                <span>
                  سلام، {displayName}
                </span>
              }
              description="به پنل کاربری پناه خوش آمدید."
              actions={
                <Button as={Link} to="/booking" variant="primary" size="md">
                  رزرو نوبت جدید
                </Button>
              }
            />

            <div className="p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] flex flex-wrap items-center justify-between gap-2 text-sm text-start">
              <p className="text-[var(--pnh-text)]">
                <strong>ایمیل:</strong>{' '}
                <span dir="ltr" className="inline-block">
                  {email}
                </span>
              </p>
              {profileLoading && (
                <span className="text-xs text-[var(--pnh-text-muted)]">
                  در حال دریافت اطلاعات پروفایل...
                </span>
              )}
            </div>
          </Card>
        </Reveal>

        {/* Appointments Section */}
        <Card variant="surface" padding="lg" className="space-y-5 text-start">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[var(--pnh-text)]">نوبت‌های من</h2>
          </div>

          {appointmentsLoading ? (
            <div role="status" className="space-y-3">
              <p className="text-sm text-[var(--pnh-text-muted)]">در حال دریافت نوبت‌ها...</p>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : appointmentsError ? (
            <Alert
              tone="error"
              action={
                <Button variant="secondary" size="sm" onClick={onRetryAppointments}>
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>تلاش دوباره</span>
                </Button>
              }
            >
              {appointmentsError}
            </Alert>
          ) : appointments.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="w-6 h-6" aria-hidden="true" />}
              title="هنوز نوبتی برای حساب شما ثبت نشده است."
              action={
                <Button as={Link} to="/booking" variant="secondary" size="md">
                  مشاهده زمان‌های آزاد و رزرو نوبت
                </Button>
              }
            />
          ) : (
            <div className="space-y-5">
              <Tabs
                ariaLabel="فیلتر نوبت‌ها"
                items={filterTabs}
                value={filter}
                onChange={setFilter}
              />

              {visibleAppointments.length === 0 ? (
                <EmptyState title="نوبتی در این بخش وجود ندارد." />
              ) : (
                <div className="space-y-4">
                  {visibleAppointments.map((item) => {
                    const paymentBadge = getPaymentBadge(item, nowMs);
                    const appointmentBadge = getAppointmentBadge(
                      item,
                      appointmentStatuses[item.id],
                      nowMs,
                    );
                    const sessionKind = item.kind as Mode;
                    return (
                      <article
                        key={item.id}
                        className="p-5 rounded-[var(--pnh-radius-md)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] space-y-4 transition-colors hover:border-[var(--pnh-primary)]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1">
                            <strong className="block text-base sm:text-lg font-bold text-[var(--pnh-text)]">
                              {item.therapist}
                            </strong>
                            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[var(--pnh-text-muted)]">
                              {renderModeIcon(sessionKind)}
                              <span>{modes[sessionKind] || item.kind}</span>
                              <span aria-hidden="true">·</span>
                              <span>{fa(item.duration_minutes)} دقیقه</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <StatusPill tone={mapTone(appointmentBadge.tone)}>
                              {appointmentBadge.label}
                            </StatusPill>
                            <StatusPill tone={mapTone(paymentBadge.tone)} dot={false}>
                              {paymentBadge.label}
                            </StatusPill>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[var(--pnh-text-muted)]">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{jalaliDateFormat.format(new Date(item.starts_at))}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{timeLabel(item)} به وقت تهران</span>
                          </span>
                          {item.office && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>{item.office}</span>
                            </span>
                          )}
                        </div>

                        <div className="pt-3 border-t border-[var(--pnh-divider)] flex flex-wrap items-center justify-between gap-3">
                          <span className="text-sm text-[var(--pnh-text-muted)]">
                            مبلغ: <strong className="text-[var(--pnh-text)]">{fee(item.fee_toman)}</strong>
                          </span>
                          {(item.status === 'waiting' ||
                            item.status === 'review' ||
                            item.status === 'late') && (
                            <Button as={Link} to="/booking" variant="secondary" size="sm">
                              پیگیری یا تکمیل پرداخت
                            </Button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Assessments Summary Section */}
        <Card variant="surface" padding="lg" className="space-y-4 text-start">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[var(--pnh-text)]">آزمون‌های من</h2>
          </div>

          {resultsLoading ? (
            <p className="text-sm text-[var(--pnh-text-muted)]">در حال دریافت وضعیت آزمون‌ها...</p>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
              <p className="text-sm text-[var(--pnh-text)]">
                تعداد ارزیابی‌های ثبت‌شده شما: <strong>{resultsCount} آزمون</strong>
              </p>

              <div className="flex flex-wrap gap-2.5">
                <Button as={Link} to="/assessment-results" variant="primary" size="sm">
                  مشاهده نتایج آزمون‌ها
                </Button>
                <Button as={Link} to="/assessments" variant="secondary" size="sm">
                  شرکت در آزمون جدید
                </Button>
              </div>
            </div>
          )}
        </Card>

        <div className="flex justify-end">
          <Button variant="ghost" size="md" onClick={onSignOut}>
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>خروج از حساب</span>
          </Button>
        </div>
      </Container>
    </main>
  );
}

export function DashboardPage() {
  const { user, loading: authLoading, signOut } = useAuth();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [resultsLoading, setResultsLoading] = useState(true);

  const [appointments, setAppointments] = useState<Payment[]>([]);
  const [appointmentStatuses, setAppointmentStatuses] = useState<Record<string, AppointmentStatus>>({});
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [appointmentsError, setAppointmentsError] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const loadAppointments = useCallback(async (userId: string) => {
    setAppointmentsLoading(true);
    setAppointmentsError('');
    try {
      const { data, error } = await supabase
        .from('booking_payments')
        .select('id, therapist, starts_at, kind, duration_minutes, office, fee_toman, expires_at, status')
        .eq('client_id', userId)
        .order('starts_at', { ascending: false });

      if (error) {
        setAppointmentsError('دریافت فهرست نوبت‌ها ممکن نشد. لطفاً دوباره تلاش کنید.');
        return;
      }

      setAppointments((data || []) as Payment[]);

      try {
        const { data: statusRows, error: statusError } = await supabase.rpc('get_my_appointment_statuses');
        setAppointmentStatuses(mapAppointmentStatuses(statusRows, statusError));
      } catch {
        setAppointmentStatuses({});
      }
    } catch {
      setAppointmentsError('ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setAppointmentsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setProfileLoading(false);
      setResultsLoading(false);
      setAppointmentsLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        // دریافت پروفایل
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', user.id)
          .single();

        if (profileData) {
          setProfile(profileData);
        }
      } catch (err) {
        console.warn('Error fetching profile:', err);
      } finally {
        setProfileLoading(false);
      }

      try {
        // دریافت نتایج آزمون‌ها
        const { data: resultsData, error } = await supabase
          .from('assessment_results')
          .select('id, test_type, result, completed_at')
          .order('completed_at', { ascending: false });

        if (!error && resultsData) {
          setResults(resultsData);
        }
      } catch (err) {
        console.warn('Error fetching assessment results:', err);
      } finally {
        setResultsLoading(false);
      }
    };

    void loadData();
    void loadAppointments(user.id);
  }, [user, loadAppointments]);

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

  const displayName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    'کاربر پناه';

  return (
    <>
      <DashboardPageView
        displayName={displayName}
        email={profile?.email || user.email || ''}
        profileLoading={profileLoading}
        appointments={appointments}
        appointmentStatuses={appointmentStatuses}
        appointmentsLoading={appointmentsLoading}
        appointmentsError={appointmentsError}
        onRetryAppointments={() => void loadAppointments(user.id)}
        resultsCount={results.length}
        resultsLoading={resultsLoading}
        onSignOut={() => void signOut()}
        nowMs={nowMs}
      />
      <Footer />
    </>
  );
}
