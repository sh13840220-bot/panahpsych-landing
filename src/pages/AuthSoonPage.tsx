import React, { useEffect, useRef, useState } from 'react';
import { Navigate, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Reveal } from '../components/Reveal';
import { Footer } from '../components/Footer';
import { Alert, Button, Card, Container, Field, Input } from '../ui';

type AuthMode = 'select' | 'login' | 'signup' | 'verify' | 'forgot' | 'colleague';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/\D/g, '');
}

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

  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && !message && mode !== 'colleague') {
      navigate(redirectTarget, { replace: true });
    }
  }, [user]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (mode === 'verify') {
      window.setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 50);
    }
  }, [mode]);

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
    } catch {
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
        setOtpDigits(Array(OTP_LENGTH).fill(''));
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
        setPassword('');
        setConfirmPassword('');
        setMode('verify');
        setMessage('کد تأیید ۶ رقمی به ایمیل شما ارسال شد. لطفاً آن را وارد کنید.');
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
        if (/email not confirmed/i.test(error.message)) {
          await supabase.auth.resend({
            type: 'signup',
            email: email.trim(),
          });
          setOtpDigits(Array(OTP_LENGTH).fill(''));
          setResendCooldown(RESEND_COOLDOWN_SECONDS);
          setPassword('');
          setMode('verify');
          setMessage('ایمیل شما هنوز تأیید نشده است. کد تأیید ۶ رقمی مجدداً به ایمیل شما ارسال شد.');
          return;
        }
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

  const verifyOtpCode = async (code: string) => {
    resetMessages();

    if (!checkConfig()) return;

    if (!email.trim()) {
      setError('ایمیل مشخص نیست. لطفاً دوباره ثبت‌نام کنید.');
      return;
    }

    if (code.length !== OTP_LENGTH) {
      setError('لطفاً کد ۶ رقمی ارسال‌شده به ایمیل خود را کامل وارد کنید.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: code,
        type: 'signup',
      });

      if (error) {
        setError('کد واردشده نامعتبر یا منقضی شده است. لطفاً دوباره بررسی کنید.');
        return;
      }

      setMessage('ایمیل شما با موفقیت تأیید شد. در حال انتقال...');
      setTimeout(() => {
        navigate(redirectTarget, { replace: true });
      }, 700);
    } catch (err: any) {
      setError(err?.message || 'خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await verifyOtpCode(otpDigits.join(''));
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending || !email.trim()) return;
    resetMessages();

    if (!checkConfig()) return;

    setResending(true);

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
      });

      if (error) {
        setError(error.message);
        return;
      }

      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setMessage('کد تأیید جدید به ایمیل شما ارسال شد.');
      otpInputRefs.current[0]?.focus();
    } catch (err: any) {
      setError(err?.message || 'خطا در ارسال مجدد کد.');
    } finally {
      setResending(false);
    }
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    const cleaned = normalizeDigits(rawValue);

    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...otpDigits];
      const chars = cleaned.slice(0, OTP_LENGTH - index).split('');
      chars.forEach((char, offset) => {
        next[index + offset] = char;
      });
      setOtpDigits(next);
      const nextFocusIndex = Math.min(index + chars.length, OTP_LENGTH - 1);
      otpInputRefs.current[nextFocusIndex]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);

    if (index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (otpDigits[index]) {
        const next = [...otpDigits];
        next[index] = '';
        setOtpDigits(next);
      } else if (index > 0) {
        otpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      e.preventDefault();
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = normalizeDigits(e.clipboardData.getData('text')).slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((char, i) => {
      next[i] = char;
    });
    setOtpDigits(next);
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    otpInputRefs.current[focusIndex]?.focus();
  };

  const changeMode = (newMode: AuthMode) => {
    setMode(newMode);
    resetMessages();
    setPassword('');
    setConfirmPassword('');
    setOtpDigits(Array(OTP_LENGTH).fill(''));
  };

  if (!therapist && initialModeParam === 'colleague') {
    return <Navigate to="/darmangar" replace />;
  }

  return (
    <>
      <main className="flex-1 flex items-center justify-center pt-[116px] sm:pt-[132px] pb-16">
        <Container size="sm">
          <Reveal>
            <Card variant="glass" padding="lg" className="max-w-md mx-auto space-y-6">
              {mode === 'login' && (
                <>
                  <h1 className="text-2xl sm:text-[28px] font-extrabold text-[var(--pnh-text)] text-center">
                    ورود به حساب مراجعین
                  </h1>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <Field label="ایمیل" htmlFor="auth-login-email">
                      <Input
                        id="auth-login-email"
                        type="email"
                        dir="ltr"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </Field>

                    <Field label="رمز عبور" htmlFor="auth-login-password">
                      <Input
                        id="auth-login-password"
                        type="password"
                        dir="ltr"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                      />
                    </Field>

                    {error && <Alert tone="error">{error}</Alert>}
                    {message && <Alert tone="success">{message}</Alert>}

                    <Button type="submit" fullWidth size="lg" loading={loading}>
                      {loading ? 'در حال ورود...' : 'ورود'}
                    </Button>
                  </form>

                  <div className="flex flex-col items-center gap-2 pt-1 text-center">
                    <Button variant="link" size="sm" onClick={() => changeMode('forgot')}>
                      رمز عبورم را فراموش کرده‌ام
                    </Button>

                    <p className="text-sm text-[var(--pnh-text-muted)]">
                      حساب کاربری ندارید؟{' '}
                      <Button variant="link" size="sm" onClick={() => changeMode('signup')}>
                        ثبت‌نام کنید
                      </Button>
                    </p>

                    <div className="w-full h-px bg-[var(--pnh-divider)] my-1" aria-hidden="true" />

                    <Button variant="ghost" size="sm" onClick={() => navigate('/darmangar')}>
                      ورود درمانگران
                    </Button>
                  </div>
                </>
              )}

              {mode === 'colleague' && (
                <div id="login-box" className="space-y-5">
                  <h3 className="text-2xl font-extrabold text-[var(--pnh-text)] text-center">
                    ورود درمانگران
                  </h3>

                  <form id="psychologistLoginForm" onSubmit={handleColleagueLogin} className="space-y-4">
                    <Field label="ایمیل (نام کاربری)" htmlFor="loginEmail">
                      <Input
                        id="loginEmail"
                        type="email"
                        dir="ltr"
                        placeholder="name@example.com"
                        value={colleagueEmail}
                        onChange={(e) => setColleagueEmail(e.target.value)}
                        required
                      />
                    </Field>

                    <Field label="رمز عبور" htmlFor="loginPassword">
                      <Input
                        id="loginPassword"
                        type="password"
                        dir="ltr"
                        value={colleaguePassword}
                        onChange={(e) => setColleaguePassword(e.target.value)}
                        required
                      />
                    </Field>

                    {error && (
                      <Alert tone="error">
                        <span id="loginMessage">{error}</span>
                      </Alert>
                    )}

                    <Button
                      type="submit"
                      id="loginBtn"
                      fullWidth
                      size="lg"
                      loading={loading}
                    >
                      {loading ? 'در حال بررسی...' : 'ورود به پنل'}
                    </Button>
                  </form>

                  {!error && <p id="loginMessage" className="hidden" aria-hidden="true" />}

                  <div className="text-center">
                    <Button variant="link" size="sm" onClick={() => navigate('/auth-soon')}>
                      بازگشت به ورود مراجعین
                    </Button>
                  </div>
                </div>
              )}

              {mode === 'signup' && (
                <>
                  <h1 className="text-2xl sm:text-[28px] font-extrabold text-[var(--pnh-text)] text-center">
                    ایجاد حساب
                  </h1>

                  <form onSubmit={handleSignUp} className="space-y-4">
                    <Field label="نام و نام خانوادگی" htmlFor="auth-signup-name">
                      <Input
                        id="auth-signup-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        autoComplete="name"
                        required
                      />
                    </Field>

                    <Field label="ایمیل" htmlFor="auth-signup-email">
                      <Input
                        id="auth-signup-email"
                        type="email"
                        dir="ltr"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </Field>

                    <Field label="رمز عبور (حداقل ۸ کاراکتر)" htmlFor="auth-signup-password">
                      <Input
                        id="auth-signup-password"
                        type="password"
                        dir="ltr"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                      />
                    </Field>

                    <Field label="تکرار رمز عبور" htmlFor="auth-signup-confirm">
                      <Input
                        id="auth-signup-confirm"
                        type="password"
                        dir="ltr"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                      />
                    </Field>

                    {error && <Alert tone="error">{error}</Alert>}
                    {message && <Alert tone="success">{message}</Alert>}

                    <Button type="submit" fullWidth size="lg" loading={loading}>
                      {loading ? 'در حال ساخت حساب...' : 'ثبت‌نام'}
                    </Button>
                  </form>

                  <div className="text-center">
                    <Button variant="link" size="sm" onClick={() => changeMode('login')}>
                      حساب دارید؟ وارد شوید
                    </Button>
                  </div>
                </>
              )}

              {mode === 'verify' && (
                <>
                  <div className="space-y-2 text-center">
                    <h1 className="text-2xl sm:text-[28px] font-extrabold text-[var(--pnh-text)]">
                      تأیید ایمیل
                    </h1>
                    <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                      کد ۶ رقمی ارسال‌شده به{' '}
                      <span dir="ltr" className="inline-block font-semibold text-[var(--pnh-text)]">
                        {email}
                      </span>{' '}
                      را وارد کنید.
                    </p>
                  </div>

                  <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
                    <div
                      dir="ltr"
                      className="flex items-center justify-center gap-2 sm:gap-2.5"
                      aria-label="کد تأیید ۶ رقمی"
                    >
                      {otpDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => {
                            otpInputRefs.current[index] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          autoComplete={index === 0 ? 'one-time-code' : 'off'}
                          maxLength={OTP_LENGTH}
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          onPaste={handleOtpPaste}
                          aria-label={`رقم ${index + 1} از ${OTP_LENGTH}`}
                          className="w-11 h-12 sm:w-12 sm:h-13 rounded-xl border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-center text-xl font-bold text-[var(--pnh-text)] transition-colors focus:border-[var(--pnh-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--pnh-primary)]/20"
                        />
                      ))}
                    </div>

                    {error && <Alert tone="error">{error}</Alert>}
                    {message && <Alert tone="success">{message}</Alert>}

                    <Button
                      type="submit"
                      fullWidth
                      size="lg"
                      loading={loading}
                      disabled={otpDigits.join('').length !== OTP_LENGTH}
                    >
                      {loading ? 'در حال بررسی...' : 'تأیید و ورود'}
                    </Button>
                  </form>

                  <div className="flex flex-col items-center gap-2 pt-1 text-center">
                    <Button
                      variant="link"
                      size="sm"
                      onClick={handleResendOtp}
                      disabled={resendCooldown > 0 || resending}
                    >
                      {resending
                        ? 'در حال ارسال مجدد...'
                        : resendCooldown > 0
                          ? `ارسال مجدد کد (${resendCooldown} ثانیه)`
                          : 'ارسال مجدد کد'}
                    </Button>

                    <Button variant="ghost" size="sm" onClick={() => changeMode('signup')}>
                      تغییر ایمیل / بازگشت به ثبت‌نام
                    </Button>
                  </div>
                </>
              )}

              {mode === 'forgot' && (
                <>
                  <h1 className="text-2xl sm:text-[28px] font-extrabold text-[var(--pnh-text)] text-center">
                    بازیابی رمز عبور
                  </h1>

                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <Field label="ایمیل" htmlFor="auth-forgot-email">
                      <Input
                        id="auth-forgot-email"
                        type="email"
                        dir="ltr"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </Field>

                    {error && <Alert tone="error">{error}</Alert>}
                    {message && <Alert tone="success">{message}</Alert>}

                    <Button type="submit" fullWidth size="lg" loading={loading}>
                      {loading ? 'در حال ارسال...' : 'ارسال لینک بازیابی'}
                    </Button>
                  </form>

                  <div className="text-center">
                    <Button variant="link" size="sm" onClick={() => changeMode('login')}>
                      بازگشت به ورود
                    </Button>
                  </div>
                </>
              )}

              <div className="pt-2 border-t border-[var(--pnh-divider)] flex justify-center">
                <Button as={Link} to="/" variant="secondary" size="sm">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  <span>بازگشت به صفحه اصلی</span>
                </Button>
              </div>
            </Card>
          </Reveal>
        </Container>
      </main>

      <Footer />
    </>
  );
}
