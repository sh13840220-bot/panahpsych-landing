import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Clock3,
  LogOut,
  MapPin,
  PenLine,
  Phone,
  RefreshCw,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Reveal } from '../components/Reveal';
import { ClientIdentityCard } from '../components/ClientIdentityCard';
import { SupportTicketsSection } from '../components/SupportTicketsSection';
import type { ClientProfile, ClientProfileUpdateInput } from '../lib/clientProfile';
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
  profile?: ClientProfile | null;
  profileLoading: boolean;
  onSaveProfile?: (input: ClientProfileUpdateInput) => Promise<{ error?: string }>;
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
  profile,
  profileLoading,
  onSaveProfile,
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

            <ClientIdentityCard
              profile={
                profile ?? {
                  full_name: displayName,
                  email,
                  phone: null,
                  birth_date: null,
                  gender: null,
                  province: null,
                  city: null,
                }
              }
              fallbackName={displayName}
              fallbackEmail={email}
              loading={profileLoading}
              nowMs={nowMs}
              onSave={onSaveProfile}
            />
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

        <Card variant="surface" padding="lg" className="space-y-4 text-start">
          <h2 className="text-xl font-bold">پرسشنامه‌های دانشجویی</h2>
          <div className="flex flex-wrap gap-2.5">
            <Button as={Link} to="/surveys" variant="primary" size="sm">شرکت در پژوهش</Button>
            <Button as={Link} to="/surveys/mine" variant="secondary" size="sm">پرسشنامه‌های من</Button>
            <Button as={Link} to="/surveys/club" variant="secondary" size="sm">باشگاه کاربران و پناه‌کوین</Button>
          </div>
        </Card>

        <Card variant="surface" padding="lg" className="space-y-4 text-start">
          <h2 className="text-xl font-bold">کارگاه‌های آموزشی</h2>
          <div className="flex flex-wrap gap-2.5">
            <Button as={Link} to="/workshops/mine" variant="primary" size="sm">کارگاه‌های من</Button>
            <Button as={Link} to="/workshops/finance" variant="secondary" size="sm">امور مالی کارگاه‌ها</Button>
            <Button as={Link} to="/workshops/new" variant="secondary" size="sm">ثبت کارگاه</Button>
            <Button as={Link} to="/workshops" variant="secondary" size="sm">همهٔ کارگاه‌ها</Button>
          </div>
        </Card>

        {/* Articles Authoring Section */}
        <Card variant="surface" padding="lg" className="space-y-4 text-start">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[var(--pnh-text)]">مقالات و نویسندگی</h2>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)]">
            <p className="text-sm text-[var(--pnh-text)]">
              مقالات علمی خود را رایگان منتشر کنید و وضعیت بررسی هوشمند آن‌ها را ببینید.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Button as={Link} to="/articles/write" variant="primary" size="sm">
                <PenLine className="w-4 h-4" aria-hidden="true" />
                <span>نوشتن مقاله جدید</span>
              </Button>
              <Button as={Link} to="/articles/mine" variant="secondary" size="sm">
                مقالات من
              </Button>
            </div>
          </div>
        </Card>

        <SupportTicketsSection />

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

  const [profile, setProfile] = useState<ClientProfile | null>(null);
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
      const [paymentsRes, statusesRes] = await Promise.all([
        supabase
          .from('booking_payments')
          .select('id, therapist, starts_at, kind, duration_minutes, office, fee_toman, expires_at, status')
          .eq('client_id', userId)
          .order('starts_at', { ascending: false }),
        supabase.rpc('get_my_appointment_statuses').then(
          (res) => res,
          () => ({ data: null, error: new Error('status_failed') }),
        ),
      ]);

      if (paymentsRes.error) {
        setAppointmentsError('دریافت فهرست نوبت‌ها ممکن نشد. لطفاً دوباره تلاش کنید.');
        return;
      }

      setAppointments((paymentsRes.data || []) as Payment[]);
      setAppointmentStatuses(mapAppointmentStatuses(statusesRes.data, statusesRes.error));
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

    let active = true;

    const loadProfile = async () => {
      try {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('full_name, email, phone, birth_date, gender, province, city')
          .eq('id', user.id)
          .maybeSingle();

        if (!active) return;
        if (!profileError && profileData) {
          setProfile(profileData as ClientProfile);
        } else if (profileError) {
          const { data: fallbackData } = await supabase
            .from('profiles')
            .select('full_name, email, phone')
            .eq('id', user.id)
            .maybeSingle();

          if (active && fallbackData) {
            setProfile({
              full_name: fallbackData.full_name ?? null,
              email: fallbackData.email ?? null,
              phone: fallbackData.phone ?? null,
              birth_date: null,
              gender: null,
              province: null,
              city: null,
            });
          }
        }
      } catch (err) {
        console.warn('Error fetching profile:', err);
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    const loadResults = async () => {
      try {
        const { data: resultsData, error } = await supabase
          .from('assessment_results')
          .select('id, test_type, result, completed_at')
          .order('completed_at', { ascending: false });

        if (active && !error && resultsData) {
          setResults(resultsData);
        }
      } catch (err) {
        console.warn('Error fetching assessment results:', err);
      } finally {
        if (active) setResultsLoading(false);
      }
    };

    void Promise.all([loadProfile(), loadResults(), loadAppointments(user.id)]);
    return () => { active = false; };
  }, [user, loadAppointments]);

  const handleSaveProfile = useCallback(
    async (input: ClientProfileUpdateInput): Promise<{ error?: string }> => {
      if (!user) {
        return { error: 'ابتدا وارد حساب کاربری خود شوید.' };
      }

      const { data, error } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            email: profile?.email || user.email || null,
            full_name: input.full_name,
            phone: input.phone,
            birth_date: input.birth_date,
            gender: input.gender,
            province: input.province,
            city: input.city,
          },
          { onConflict: 'id' },
        )
        .select('full_name, email, phone, birth_date, gender, province, city')
        .single();

      if (error) {
        return { error: 'ذخیره اطلاعات ممکن نشد. لطفاً دوباره تلاش کنید.' };
      }

      if (data) {
        setProfile(data as ClientProfile);
      }
      return {};
    },
    [user, profile?.email],
  );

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
    <DashboardPageView
      displayName={displayName}
      email={profile?.email || user.email || ''}
      profile={profile}
      profileLoading={profileLoading}
      onSaveProfile={handleSaveProfile}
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
  );
}
