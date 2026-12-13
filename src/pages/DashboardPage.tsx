import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { CalendarDays, Clock3, MapPin, Phone, Video, RefreshCw } from 'lucide-react';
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
  const [filter, setFilter] = useState<AppointmentFilter>('all');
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
      <main className="soon-container">
        <div className="container">
          <div className="soon-card glass">
            <p>در حال بررسی حساب کاربری...</p>
          </div>
        </div>
      </main>
    );
  }


  if (!user) {
    return <Navigate to="/auth-soon" replace />;
  }


  const handleSignOut = async () => {
    await signOut();
  };


  const displayName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    'کاربر پناه';

  const counts = appointments.reduce(
    (acc, item) => {
      const category = getAppointmentCategory(item, appointmentStatuses[item.id], nowMs);
      if (category !== 'other') {
        acc[category] += 1;
      }
      acc.all += 1;
      return acc;
    },
    { all: 0, upcoming: 0, awaiting_resolution: 0, completed: 0, cancelled: 0 }
  );

  const visibleAppointments =
    filter === 'all'
      ? appointments
      : appointments.filter(
          (item) => getAppointmentCategory(item, appointmentStatuses[item.id], nowMs) === filter
        );

  const filterTabs: { id: AppointmentFilter; label: string; count: number }[] = [
    { id: 'all', label: 'همه', count: counts.all },
    { id: 'upcoming', label: 'پیش‌رو', count: counts.upcoming },
    { id: 'awaiting_resolution', label: 'در انتظار تعیین وضعیت', count: counts.awaiting_resolution },
    { id: 'completed', label: 'برگزارشده', count: counts.completed },
    { id: 'cancelled', label: 'لغوشده', count: counts.cancelled },
  ];

  const renderModeIcon = (kind: Mode) => {
    if (kind === 'online') return <Video size={16} aria-hidden="true" />;
    if (kind === 'phone') return <Phone size={16} aria-hidden="true" />;
    return <MapPin size={16} aria-hidden="true" />;
  };


  return (
    <>
      <main className="soon-container main-content-wrapper user-dashboard-page">
        <div className="container dashboard-container">
          <Reveal className="soon-card glass dashboard-card user-panel-box">

            <h1 className="user-panel-title">
              سلام، {displayName} 👋
            </h1>

            <p className="user-panel-subtitle">
              به پنل کاربری پناه خوش آمدید.
            </p>

            <div className="user-panel-info-box">
              <p className="user-panel-info-text">
                <strong>ایمیل:</strong> {profile?.email || user.email}
              </p>

              {profileLoading && (
                <p className="user-panel-loading">در حال دریافت اطلاعات پروفایل...</p>
              )}
            </div>

            <hr className="user-panel-divider" />

            <div className="user-appointments-header">
              <h2 className="user-panel-section-title" style={{ marginBottom: 0 }}>
                نوبت‌های من
              </h2>
              <Link to="/booking" className="user-panel-btn-primary">
                رزرو نوبت جدید
              </Link>
            </div>

            {appointmentsLoading ? (
              <div className="user-appointments-state" role="status">
                <p className="user-panel-loading">در حال دریافت نوبت‌ها...</p>
              </div>
            ) : appointmentsError ? (
              <div className="user-appointments-state user-appointments-error" role="alert">
                <p>{appointmentsError}</p>
                <button
                  type="button"
                  className="user-panel-btn-secondary"
                  onClick={() => void loadAppointments(user.id)}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  تلاش دوباره
                </button>
              </div>
            ) : appointments.length === 0 ? (
              <div className="user-appointments-state">
                <p className="user-panel-results-count">
                  هنوز نوبتی برای حساب شما ثبت نشده است.
                </p>
                <Link to="/booking" className="user-panel-btn-secondary">
                  مشاهده زمان‌های آزاد و رزرو نوبت
                </Link>
              </div>
            ) : (
              <>
                <div className="user-appointments-tabs" role="tablist" aria-label="فیلتر نوبت‌ها">
                  {filterTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={filter === tab.id}
                      className={`user-appointments-tab${filter === tab.id ? ' is-active' : ''}`}
                      onClick={() => setFilter(tab.id)}
                    >
                      <span>{tab.label}</span>
                      <span className="user-appointments-tab-count">{fa(tab.count)}</span>
                    </button>
                  ))}
                </div>

                {visibleAppointments.length === 0 ? (
                  <div className="user-appointments-state">
                    <p className="user-panel-results-count" style={{ marginBottom: 0 }}>
                      نوبتی در این بخش وجود ندارد.
                    </p>
                  </div>
                ) : (
                  <div className="user-appointments-list">
                    {visibleAppointments.map((item) => {
                      const paymentBadge = getPaymentBadge(item, nowMs);
                      const appointmentBadge = getAppointmentBadge(
                        item,
                        appointmentStatuses[item.id],
                        nowMs
                      );
                      const sessionKind = item.kind as Mode;
                      return (
                        <article key={item.id} className="user-appointment-card">
                          <div className="user-appointment-top">
                            <div>
                              <strong className="user-appointment-therapist">{item.therapist}</strong>
                              <div className="user-appointment-mode">
                                {renderModeIcon(sessionKind)}
                                <span>{modes[sessionKind] || item.kind}</span>
                                <span>·</span>
                                <span>{fa(item.duration_minutes)} دقیقه</span>
                              </div>
                            </div>
                            <div className="user-appointment-badges">
                              <span className={`user-appointment-badge tone-${appointmentBadge.tone}`}>
                                {appointmentBadge.label}
                              </span>
                              <span className={`user-appointment-badge tone-${paymentBadge.tone}`}>
                                {paymentBadge.label}
                              </span>
                            </div>
                          </div>

                          <div className="user-appointment-meta">
                            <span>
                              <CalendarDays size={15} aria-hidden="true" />
                              {jalaliDateFormat.format(new Date(item.starts_at))}
                            </span>
                            <span>
                              <Clock3 size={15} aria-hidden="true" />
                              {timeLabel(item)} به وقت تهران
                            </span>
                            {item.office && (
                              <span>
                                <MapPin size={15} aria-hidden="true" />
                                {item.office}
                              </span>
                            )}
                          </div>

                          <div className="user-appointment-footer">
                            <span className="user-appointment-fee">
                              مبلغ: <strong>{fee(item.fee_toman)}</strong>
                            </span>
                            {(item.status === 'waiting' || item.status === 'review' || item.status === 'late') && (
                              <Link to="/booking" className="user-appointment-link">
                                پیگیری یا تکمیل پرداخت
                              </Link>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            <hr className="user-panel-divider" />

            <h2 className="user-panel-section-title">
              آزمون‌های من
            </h2>

            {resultsLoading && (
              <p className="user-panel-loading">
                در حال دریافت وضعیت آزمون‌ها...
              </p>
            )}

            {!resultsLoading && (
              <div className="user-panel-results-box">
                <p className="user-panel-results-count">
                  تعداد ارزیابی‌های ثبت‌شده شما: <strong>{results.length} آزمون</strong>
                </p>

                <div className="user-panel-btn-group">
                  <Link
                    to="/assessment-results"
                    className="user-panel-btn-primary"
                  >
                    مشاهده نتایج آزمون‌ها
                  </Link>

                  <Link
                    to="/assessments"
                    className="user-panel-btn-secondary"
                  >
                    شرکت در آزمون جدید
                  </Link>
                </div>
              </div>
            )}

            <div className="user-panel-actions">
              <button
                type="button"
                className="user-panel-btn-logout"
                onClick={handleSignOut}
              >
                خروج از حساب
              </button>
            </div>

          </Reveal>
        </div>
      </main>

      <Footer />
    </>
  );
}