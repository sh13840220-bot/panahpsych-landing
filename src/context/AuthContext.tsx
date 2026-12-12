import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

type AuthContextType = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

const fragment = new URLSearchParams(window.location.hash.slice(1));
const query = new URLSearchParams(window.location.search);
const failedLink = (fragment.get('error_code') || query.get('error_code')) === 'otp_expired';
const resetRequested = fragment.get('type') === 'recovery' || failedLink ||
  (window.location.pathname === '/auth-soon' && query.get('mode') === 'reset');

function ResetPassword({ valid }: { valid: boolean }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const style = { width:'100%', padding:14, borderRadius:14, border:'1px solid #bdcbbd', font:'inherit', boxSizing:'border-box' as const };
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || busy) return;
    const fields = new FormData(event.currentTarget);
    const password = String(fields.get('password') || '');
    if (password.length < 8 || password !== fields.get('repeat')) {
      setError('رمز باید دست‌کم ۸ کاراکتر باشد و هر دو رمز یکسان باشند.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error } = await supabase.auth.updateUser({password});
      if (error) {
        setError(error.code === 'same_password' ? 'رمز جدید با رمز قبلی یکسان است.' :
          error.code === 'weak_password' ? 'رمز قوی‌تری با حروف و عدد انتخاب کنید.' :
          'رمز تغییر نکرد. دوباره تلاش کنید یا لینک تازه بگیرید.');
        return;
      }
      setDone(true);
    } catch { setError('اتصال برقرار نشد. دوباره تلاش کنید.'); }
    finally { setBusy(false); }
  }
  return <main dir="rtl" style={{minHeight:'100dvh',display:'grid',placeItems:'center',background:'#f2f6ef',color:'#203b2a',padding:20}}>
    <section style={{width:'100%',maxWidth:420,background:'#fff',borderRadius:24,padding:24,lineHeight:2}}>
      <strong>پناه</strong>
      <h1 style={{fontSize:23}}>تعیین رمز عبور جدید</h1>
      {done ? <><p role="status">رمز عبور با موفقیت تغییر کرد.</p><a href="/booking">بازگشت به نوبت‌ها</a></> :
        !valid ? <p>لینک معتبر نیست یا مهلت آن تمام شده است.</p> :
        <form onSubmit={submit} style={{display:'grid',gap:14}}>
          <label>رمز جدید (حداقل ۸ کاراکتر)<input style={style} required dir="ltr" autoComplete="new-password" name="password" type="password" minLength={8}/></label>
          <label>تکرار رمز جدید<input style={style} required dir="ltr" autoComplete="new-password" name="repeat" type="password" minLength={8}/></label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} style={{...style,background:'#214730',color:'white'}}>{busy ? 'در حال ذخیره…' : 'ذخیرهٔ رمز جدید'}</button>
        </form>}
      {!done && <a href="/auth-soon?mode=forgot">درخواست لینک تازه</a>}
      <p><a href="/">بازگشت به پناه</a></p>
    </section>
  </main>;
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [reset, setReset] = useState(resetRequested);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const getInitialSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;

        setSession(session);
        setUser(session?.user ?? null);
      } catch (err) {
        console.warn('Failed to get Supabase session:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    getInitialSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'PASSWORD_RECOVERY') setReset(true);
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Error signing out:', err);
      }
    }
    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signOut,
      }}
    >
      {reset ? (loading ? <p dir="rtl">در حال بررسی لینک…</p> : <ResetPassword valid={!!session && !failedLink} />) : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside an AuthProvider'
    );
  }

  return context;
}