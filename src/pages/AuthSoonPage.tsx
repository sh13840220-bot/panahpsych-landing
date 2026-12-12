import React, { useEffect, useState } from 'react';
import { Navigate, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Reveal } from '../components/Reveal';
import { Footer } from '../components/Footer';

type AuthMode = 'select' | 'login' | 'signup' | 'forgot' | 'colleague';

export function AuthSoonPage({ therapist = false }: { therapist?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const redirectTarget = (location.state as { from?: string })?.from || searchParams.get('redirect') || '/';

  const initialModeParam = searchParams.get('mode');
  const [mode, setMode] = useState<AuthMode>(() => {
    if (initialModeParam === 'signup') return 'signup';
    if (initialModeParam === 'login') return 'login';
    if (therapist || initialModeParam === 'colleague') return 'colleague';
    if (initialModeParam === 'forgot') return 'forgot';
    return 'login';
  });

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [colleagueEmail, setColleagueEmail] = useState('');
  const [colleaguePassword, setColleaguePassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // If user is already logged in as general user, redirect them
  useEffect(() => {
    if (user && !message && mode !== 'colleague') {
      navigate(redirectTarget, { replace: true });
    }
  }, [user]);

  const resetMessages = () => {
    setMessage('');
    setError('');
  };

  const checkConfig = () => {
    if (!isSupabaseConfigured) {
      setError('متغیرهای محیطی Supabase تنظیم نشده‌اند.');
      return false;
    }
    return true;
  };

  const handleColleagueLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!colleagueEmail.trim() || !colleaguePassword) {
      setError('ایمیل یا رمز عبور اشتباه است.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: colleagueEmail.trim(),
        password: colleaguePassword,
      });

      if (error || !data?.session || !data.user) {
        setError('ایمیل یا رمز عبور اشتباه است.');
        return;
      }

      const { data: psychologist, error: authorizationError } = await supabase
        .from('psychologists')
        .select('id, status')
        .eq('id', data.user.id)
        .eq('status', 'active')
        .maybeSingle();

      if (authorizationError || !psychologist) {
        await supabase.auth.signOut();
        setError('این حساب اجازه ورود به بخش درمانگران را ندارد.');
        return;
      }

      const access_token = data.session.access_token;
      const refresh_token = data.session.refresh_token;
      window.location.href = `https://app.panahpsych.ir/#access_token=${encodeURIComponent(access_token)}&refresh_token=${encodeURIComponent(refresh_token)}&type=colleague`;
    } catch (err: any) {
      setError('ایمیل یا رمز عبور اشتباه است.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!checkConfig()) return;

    if (!fullName.trim()) {
      setError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }

    if (password.length < 8) {
      setError('رمز عبور باید حداقل ۸ کاراکتر باشد.');
      return;
    }

    if (password !== confirmPassword) {
      setError('رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          ...(redirectTarget === '/booking' && { emailRedirectTo: window.location.origin + '/booking' }),
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data?.session) {
        setMessage('حساب شما با موفقیت ساخته شد و وارد شدید. در حال انتقال...');
        setTimeout(() => {
          navigate(redirectTarget, { replace: true });
        }, 800);
      } else {
        setMessage(
          'حساب شما ساخته شد. لطفاً ایمیل خود را بررسی کنید و لینک تأیید حساب را بزنید.'
        );
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      setError(err?.message || 'خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!checkConfig()) return;

    if (!email.trim() || !password) {
      setError('ایمیل و رمز عبور را وارد کنید.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setError('ایمیل یا رمز عبور صحیح نیست.');
        return;
      }

      setMessage('ورود با موفقیت انجام شد. در حال انتقال...');
      setTimeout(() => {
        navigate(redirectTarget, { replace: true });
      }, 700);
    } catch (err: any) {
      setError(err?.message || 'خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!checkConfig()) return;

    if (!email.trim()) {
      setError('ایمیل خود را وارد کنید.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth-soon`,
        }
      );

      if (error) {
        setError(error.message);
        return;
      }

      setMessage(
        'اگر این ایمیل در پناه ثبت شده باشد، لینک بازیابی رمز عبور برای آن ارسال می‌شود.'
      );
    } catch (err: any) {
      setError(err?.message || 'خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (newMode: AuthMode) => {
    setMode(newMode);
    resetMessages();
    setPassword('');
    setConfirmPassword('');
  };

  if (!therapist && initialModeParam === 'colleague') {
    return <Navigate to="/darmangar" replace />;
  }

  return (
    <>
      <main className="soon-container">
        <div
          className="container flex justify-center items-center w-full"
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Reveal className="soon-card glass" style={{ maxWidth: '680px', width: '100%', margin: '0 auto' }}>
            {mode === 'login' && (
              <>
                <h1>ورود به حساب مراجعین</h1>

                <form onSubmit={handleLogin} className="auth-form">
                  <input
                    type="email"
                    className="auth-input"
                    placeholder="ایمیل"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />

                  <input
                    type="password"
                    className="auth-input"
                    placeholder="رمز عبور"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  {error && (
                    <div className="auth-msg-error">{error}</div>
                  )}

                  {message && (
                    <div className="auth-msg-success">{message}</div>
                  )}

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                    style={{ width: '100%', marginTop: '8px' }}
                  >
                    {loading ? 'در حال ورود...' : 'ورود'}
                  </button>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', marginBottom: '24px' }}>
                  <button
                    type="button"
                    className="auth-text-btn"
                    onClick={() => changeMode('forgot')}
                  >
                    رمز عبورم را فراموش کرده‌ام
                  </button>

                  <p style={{ margin: 0, color: 'var(--text-secondary)', textAlign: 'center' }}>
                    حساب کاربری ندارید؟{' '}
                    <button
                      type="button"
                      className="auth-text-btn"
                      onClick={() => changeMode('signup')}
                    >
                      ثبت‌نام کنید
                    </button>
                  </p>

                  <div
                    aria-hidden="true"
                    style={{
                      width: '100%',
                      height: '1px',
                      background: 'var(--glass-border)',
                      margin: '4px 0',
                    }}
                  />

                  <button
                    type="button"
                    className="auth-text-btn"
                    onClick={() => navigate('/darmangar')}
                  >
                    ورود درمانگران
                  </button>
                </div>
              </>
            )}

            {mode === 'colleague' && (
              <div id="login-box">
                <h3 className="text-xl font-bold mb-4 text-[var(--text-primary)] text-center">ورود درمانگران</h3>

                <form id="psychologistLoginForm" onSubmit={handleColleagueLogin} className="auth-form">
                  <input
                    type="email"
                    id="loginEmail"
                    className="auth-input"
                    placeholder="ایمیل (نام کاربری)"
                    value={colleagueEmail}
                    onChange={(e) => setColleagueEmail(e.target.value)}
                    required
                  />

                  <input
                    type="password"
                    id="loginPassword"
                    className="auth-input"
                    placeholder="رمز عبور"
                    value={colleaguePassword}
                    onChange={(e) => setColleaguePassword(e.target.value)}
                    required
                  />

                  <button
                    type="submit"
                    id="loginBtn"
                    className="btn-primary"
                    disabled={loading}
                    style={{ width: '100%', marginTop: '12px' }}
                  >
                    {loading ? 'در حال بررسی...' : 'ورود به پنل'}
                  </button>
                </form>

                <p id="loginMessage" style={{ color: 'var(--status-cancelled-text)', marginTop: '10px', textAlign: 'center' }}>
                  {error}
                </p>

                <div className="mt-4 text-center">
                  <button
                    type="button"
                    className="auth-text-btn"
                    onClick={() => navigate('/auth-soon')}
                  >
                    بازگشت به ورود مراجعین
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <>
                <h1>ایجاد حساب</h1>

                <form onSubmit={handleSignUp} className="auth-form">
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="نام و نام خانوادگی"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    required
                  />

                  <input
                    type="email"
                    className="auth-input"
                    placeholder="ایمیل"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />

                  <input
                    type="password"
                    className="auth-input"
                    placeholder="رمز عبور (حداقل ۸ کاراکتر)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <input
                    type="password"
                    className="auth-input"
                    placeholder="تکرار رمز عبور"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    autoComplete="new-password"
                    required
                  />

                  {error && (
                    <div className="auth-msg-error">{error}</div>
                  )}

                  {message && (
                    <div className="auth-msg-success">{message}</div>
                  )}

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                    style={{ width: '100%', marginTop: '8px' }}
                  >
                    {loading ? 'در حال ساخت حساب...' : 'ثبت‌نام'}
                  </button>
                </form>
                <div style={{ marginBottom: '24px', textAlign: 'center' }}>
                  <button
                    type="button"
                    className="auth-text-btn"
                    onClick={() => changeMode('login')}
                  >
                    حساب دارید؟ وارد شوید
                  </button>
                </div>
              </>
            )}

            {mode === 'forgot' && (
              <>
                <h1>بازیابی رمز عبور</h1>

                <form onSubmit={handleForgotPassword} className="auth-form">
                  <input
                    type="email"
                    className="auth-input"
                    placeholder="ایمیل"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />

                  {error && (
                    <div className="auth-msg-error">{error}</div>
                  )}

                  {message && (
                    <div className="auth-msg-success">{message}</div>
                  )}

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                    style={{ width: '100%', marginTop: '8px' }}
                  >
                    {loading
                      ? 'در حال ارسال...'
                      : 'ارسال لینک بازیابی'}
                  </button>
                </form>

                <div style={{ marginBottom: '24px' }}>
                  <button
                    type="button"
                    className="auth-text-btn"
                    onClick={() => changeMode('login')}
                  >
                    بازگشت به ورود
                  </button>
                </div>
              </>
            )}

            <div className="mt-6 pt-2 text-center flex justify-center">
              <Link
                to="/"
                className="btn-primary"
                style={{
                  width: '197px',
                  height: '33px',
                  padding: '0 16px',
                  fontSize: '14px',
                  marginTop: '15px',
                }}
              >
                بازگشت به صفحه اصلی
              </Link>
            </div>
          </Reveal>
        </div>
      </main>

      <Footer />
    </>
  );
}
