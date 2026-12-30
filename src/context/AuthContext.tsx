import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import type { Session, User } from '@supabase/supabase-js';

export function hasStoredSupabaseSession(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) {
        return true;
      }
    }
  } catch {
    // ignore storage access errors
  }
  return false;
}

function isAuthInteractionRoute(pathname: string): boolean {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  return (
    p === '/auth-soon' ||
    p === '/darmangar' ||
    p === '/booking' ||
    p === '/dashboard' ||
    p === '/assessment-results' ||
    p === '/articles/write' ||
    p.startsWith('/articles/write/') ||
    p === '/articles/mine' ||
    p.startsWith('/ravanshenas/')
  );
}

function hasAuthUrlParams(): boolean {
  const hash = window.location.hash;
  const search = window.location.search;
  return (
    hash.includes('access_token=') ||
    hash.includes('refresh_token=') ||
    hash.includes('type=recovery') ||
    hash.includes('error_code=') ||
    search.includes('code=') ||
    search.includes('error_code=') ||
    search.includes('mode=reset')
  );
}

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
  query.get('mode') === 'reset';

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
      const { supabase } = await import('../lib/supabase');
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
      {!done && <a href="/?mode=forgot">درخواست لینک تازه</a>}
      <p><a href="/">بازگشت به پناه</a></p>
    </section>
  </main>;
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { pathname } = useLocation();
  const [reset, setReset] = useState(resetRequested);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  // Only block rendering on auth loading when a stored session or auth callback token actually exists.
  const [loading, setLoading] = useState(() => hasStoredSupabaseSession() || hasAuthUrlParams());
  const initializedRef = useRef(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (initializedRef.current) return;

    const needsSessionCheck = hasStoredSupabaseSession() || hasAuthUrlParams();
    const needsAuthListener = isAuthInteractionRoute(pathname);

    let mounted = true;

    const startAuth = async (blocking: boolean) => {
      if (initializedRef.current || !mounted) return;
      initializedRef.current = true;
      if (blocking) setLoading(true);

      try {
        const { supabase, isSupabaseConfigured } = await import('../lib/supabase');
        if (!mounted) return;

        if (!isSupabaseConfigured) {
          if (blocking) setLoading(false);
          return;
        }

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((event, nextSession) => {
          if (event === 'PASSWORD_RECOVERY') setReset(true);
          setSession(nextSession);
          setUser(nextSession?.user ?? null);
          setLoading(false);
        });

        unsubscribeRef.current = () => subscription.unsubscribe();

        if (blocking) {
          const sessionResult = await Promise.race([
            supabase.auth.getSession(),
            new Promise<{ data: { session: null } }>((resolve) =>
              window.setTimeout(() => resolve({ data: { session: null } }), 3500),
            ),
          ]);
          const initialSession = sessionResult.data.session;
          if (!mounted) return;
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
          setLoading(false);
        } else {
          // Guest with no stored session: silently hydrate in case auth state changed concurrently.
          void supabase.auth.getSession().then(({ data }) => {
            if (!mounted || !data.session) return;
            setSession(data.session);
            setUser(data.session.user);
          });
        }
      } catch (err) {
        console.warn('Failed to initialize Supabase auth:', err);
        if (mounted && blocking) setLoading(false);
      }
    };

    const onSupabaseInit = () => {
      void startAuth(false);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key && /^sb-.*-auth-token$/.test(event.key)) {
        void startAuth(false);
      }
    };
    window.addEventListener('pnh:supabase-init', onSupabaseInit);
    window.addEventListener('storage', onStorage);

    if (needsSessionCheck) {
      void startAuth(true);
    } else if (needsAuthListener) {
      // On auth/account routes, attach auth listener silently without blocking page render.
      void startAuth(false);
    }
    // Logged-out guests on public routes (/, /articles, /collaboration, /assessments, /workshops, /surveys)
    // skip downloading the 212KB Supabase client until an auth route or interactive action requires it.

    return () => {
      mounted = false;
      window.removeEventListener('pnh:supabase-init', onSupabaseInit);
      window.removeEventListener('storage', onStorage);
      // A direct link can remount during initialization (including React StrictMode).
      if (!unsubscribeRef.current) initializedRef.current = false;
    };
  }, [pathname]);

  useEffect(() => {
    return () => {
      unsubscribeRef.current?.();
    };
  }, []);

  const signOut = async () => {
    try {
      const { supabase, isSupabaseConfigured } = await import('../lib/supabase');
      if (isSupabaseConfigured) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('Error signing out:', err);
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
