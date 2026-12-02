import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type Slot = { id: string; therapist: string; starts_at: string; kind: string; duration_minutes: number; office_name: string | null; office_address: string | null };

export function ClientsSoonPage() {
  const { user, loading } = useAuth();
  if (loading) return <main className="soon-container" role="status">در حال بررسی حساب…</main>;
  if (!user) return <Navigate replace to="/auth-soon?mode=signup&redirect=/booking" />;
  return <BookingForm />;
}

function BookingForm() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const { data, error } = await supabase.rpc('available_visits');
    setReady(!error);
    if (error) setMessage('دریافت زمان‌ها ممکن نشد. صفحه را دوباره باز کنید.');
    setSlots(data || []);
  }
  useEffect(() => { void refresh(); }, []);

  async function reserve(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setMessage('برای رزرو ابتدا وارد حساب مراجع شوید.'); return; }
      const { data, error } = await supabase.rpc('reserve_appointment', {
        slot_id: values.get('slot'), display_name: values.get('name')
      });
      setMessage(error ? 'ثبت رزرو ممکن نشد.' : data ? 'نوبت شما ثبت شد.' : 'این زمان قابل رزرو نیست.');
      await refresh();
    } finally { setBusy(false); }
  }
  return <main className="soon-container" dir="rtl"><section className="soon-card glass">
    <h1>رزرو نوبت مشاوره</h1>
    <p role="status">{message}</p>
    {slots.length ? <form onSubmit={reserve}>
      <label>زمان جلسه به وقت تهران<select required name="slot" defaultValue=""><option value="" disabled>انتخاب کنید</option>
        {slots.map(s => <option key={s.id} value={s.id}>{s.therapist} · {new Date(s.starts_at).toLocaleString('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'medium', timeStyle: 'short' })} تا {new Date(Date.parse(s.starts_at) + s.duration_minutes * 60000).toLocaleTimeString('fa-IR', { timeZone: 'Asia/Tehran', timeStyle: 'short' })} · {s.kind === 'online' ? 'آنلاین' : s.kind === 'phone' ? 'تلفنی' : ['حضوری', s.office_name, s.office_address].filter(Boolean).join(' · ')}</option>)}
      </select></label>
      <label>نام و نام خانوادگی<input name="name" required maxLength={100} autoComplete="name" /></label>
      <button className="btn-primary" disabled={busy}>ثبت نوبت</button>
    </form> : <p>{ready ? 'فعلاً زمان آزادی برای رزرو وجود ندارد.' : !message && 'در حال دریافت زمان‌ها…'}</p>}
  </section></main>;
}
