import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  MapPin,
  Video,
  Phone,
  CalendarDays,
  Globe2,
  GraduationCap,
  UserRound,
  Search,
  Check,
  Clock3,
  ReceiptText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import {
  Visit,
  Mode,
  Payment,
  modes,
  dayLabel,
  timeLabel,
  normalize,
  office,
  fa,
  fee,
} from './visits';
import { SearchableSelect } from '../components/SearchableSelect';
import './booking.css';

const PaymentStep = lazy(() =>
  import('./PaymentStep').then((m) => ({ default: m.PaymentStep })),
);

type IranLocationsModule = typeof import('../data/iranLocations');

const choices = [
  { key: 'in_person', icon: MapPin, hint: 'دیدار در مطب درمانگر' },
  { key: 'online', icon: Video, hint: 'گفت‌وگوی تصویری از راه دور' },
  { key: 'phone', icon: Phone, hint: 'گفت‌وگو با تماس تلفنی' },
] as const;
const stages = ['نوع مشاوره', 'روز', 'محل زندگی', 'درمانگر', 'ساعت', 'پرداخت'];
const titles = [
  'چه نوع مشاوره‌ای می‌خواهید؟',
  'چه روزی برایتان مناسب است؟',
  'کجا زندگی می‌کنید؟',
  'درمانگرتان را انتخاب کنید',
  'ساعت ویزیت را انتخاب کنید',
  'بررسی و پرداخت',
];
const statusText = {
  waiting: 'در انتظار پرداخت',
  review: 'در حال بررسی',
  late: 'نیاز به پیگیری',
  confirmed: 'قطعی',
  rejected: 'تأیید نشد',
  cancelled: 'لغو شد',
};

function Therapist({ visit }: { visit: Visit }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="bk-person">
      {visit.photo_url && !failed ? (
        <img
          loading="lazy"
          referrerPolicy="no-referrer"
          src={visit.photo_url}
          alt={visit.therapist}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="bk-avatar">
          <UserRound size={34} />
        </span>
      )}
      <div>
        <strong>{visit.therapist}</strong>
        <p>
          <GraduationCap size={17} />
          {visit.degree || 'مدرک ثبت نشده'}
        </p>
        <span>{visit.specialty || 'تخصص ثبت نشده'}</span>
      </div>
    </div>
  );
}

export function BookingFlow({ initialName }: { initialName: string; key?: string }) {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<Mode>('in_person');
  const [day, setDay] = useState('');
  const [days, setDays] = useState<string[]>([]);
  const { user: viewer } = useAuth();
  const ownSlotMessage = 'با حساب درمانگر نمی‌توانید نوبت خودتان را رزرو کنید. با حساب جداگانهٔ مراجع وارد شوید یا درمانگر دیگری انتخاب کنید.';
  const [slots, setSlots] = useState<Visit[]>([]);
  const [abroad, setAbroad] = useState(false);
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [query, setQuery] = useState('');
  const [therapist, setTherapist] = useState('');
  const [slot, setSlot] = useState<Visit | null>(null);
  const [name, setName] = useState(initialName);
  const [order, setOrder] = useState<Payment | null>(null);
  const [orders, setOrders] = useState<Payment[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [gatewayNotice, setGatewayNotice] = useState('');
  const [historyError, setHistoryError] = useState(false);
  const [club, setClub] = useState<{balance:number; coins:number; amount:number} | null>(null);
  const [useCoins, setUseCoins] = useState(false);
  const [iranLoc, setIranLoc] = useState<IranLocationsModule | null>(null);
  const loadedOptionsKeyRef = useRef('');

  useEffect(() => {
    if (step !== 2 || abroad || iranLoc) return;
    let active = true;
    void import('../data/iranLocations').then((mod) => {
      if (active) setIranLoc(mod);
    });
    return () => { active = false; };
  }, [step, abroad, iranLoc]);

  useEffect(() => {
    let active = true;
    setUseCoins(false);
    setClub(null);
    if (step === 5 && !order) {
      void import('./PaymentStep');
      void supabase.rpc('club_quote').then(({data}) => {
        if (active && data && data.balance >= data.coins && data.amount < slot?.fee_toman) setClub(data);
      });
    }
    return () => { active = false; };
  }, [step, slot, order]);
  const title = useRef<HTMLHeadingElement>(null);
  const location = abroad ? [country.trim(), city.trim()] : [province, city.trim()];
  const officeMatches = (v: Visit) => {
    if (kind !== 'in_person') return true;
    const countryMatch = normalize(v.country) === normalize(abroad ? country : 'ایران');
    return (
      countryMatch &&
      (abroad || normalize(province) === normalize(v.province)) &&
      normalize(city) === normalize(v.city)
    );
  };
  const groups = new Map<string, Visit[]>();
  for (const v of slots.filter(officeMatches)) {
    if (!groups.has(v.psychologist_id)) groups.set(v.psychologist_id, []);
    groups.get(v.psychologist_id)!.push(v);
  }
  const results = [...groups.values()].filter(([v]) =>
    normalize(v.therapist + ' ' + (v.specialty || '')).includes(normalize(query)),
  );
  const times = groups.get(therapist) || [];
  function go(next: number) {
    setStep(next);
    setError('');
    setQuery('');
    if (next < 5) setSlot(null);
    if (next < 4) setTherapist('');
    if (next <= 1) setDay('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [step, order?.id]);
  useEffect(() => {
    if (step !== 0 || order) return;
    let active = true;
    async function history() {
      const result = await supabase
        .from('booking_payments')
        .select('id,therapist,starts_at,kind,duration_minutes,office,fee_toman,expires_at,status')
        .neq('status', 'cancelled')
        .order('created_at', { ascending: false })
        .limit(20);
      if (active) {
        const params = new URLSearchParams(window.location.search);
        if (params.has('zibal')) {
          const payment = result.data?.find(row => row.id === params.get('booking'));
          if (payment?.status === 'confirmed' && params.get('zibal') === 'confirmed') {
            setOrder(payment);
          } else {
            setGatewayNotice('اگر مبلغ از حسابتان کم شده، دوباره پرداخت نکنید. وضعیت نوبت را پایین صفحه ببینید و برای پیگیری با رسید زیبال به پشتیبانی پناه پیام بدهید.');
          }
          window.history.replaceState(window.history.state, '', window.location.pathname);
        }
        setOrders(result.data || []);
        setHistoryError(!!result.error);
      }
    }
    void history();
    return () => {
      active = false;
    };
  }, [order, step, retry]);
  useEffect(() => {
    if (step < 1 || step > 3 || order) return;
    const reqKey = `${kind}|${day}|${retry}`;
    if (loadedOptionsKeyRef.current === reqKey) return;
    let active = true;
    async function load() {
      setPending(true);
      setError('');
      const { data, error } = await supabase.rpc('booking_options', {
        mode: kind,
        visit_day: day || null,
      });
      if (!active) return;
      if (error || !data) {
        setError('دریافت زمان‌های آزاد ممکن نشد.');
      } else {
        loadedOptionsKeyRef.current = reqKey;
      }
      setDays(data?.days || []);
      setSlots(data?.slots || []);
      setPending(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [step, kind, day, retry, order]);

  async function checkout(e: React.FormEvent) {
    e.preventDefault();
    if (!slot?.fee_toman || busy || name.trim().length < 2) return;
    if (slot.psychologist_id === viewer?.id) {
      setError(ownSlotMessage);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { data, error } = await supabase.rpc(useCoins && club ? 'start_club_booking' : 'start_booking', {
        ...(useCoins && club && { quoted_coins: club.coins, quoted_discount: club.amount }),
        visit: slot.id,
        full_name_input: name.trim(),
        location_input: location.join('، '),
        quoted_fee: slot.fee_toman,
        expected_start: slot.starts_at,
        expected_kind: kind,
        expected_duration: slot.duration_minutes,
        expected_office: office(slot),
      });
      if (error || !data) {
        setError(
          error?.message?.includes('booking_paused') ? 'رزرو جدید برای این حساب متوقف شده است. با پشتیبانی پناه تماس بگیرید.' :
          error?.message?.includes('unavailable') ? 'این نوبت دیگر در دسترس نیست. از فهرست، زمان دیگری انتخاب کنید.' :
          error?.message?.includes('quote_changed')
            ? 'این زمان یا تعرفه تغییر کرده است. فهرست را دوباره ببینید.'
            : 'آماده‌سازی پرداخت انجام نشد. دوباره تلاش کنید.',
        );
      } else {
        loadedOptionsKeyRef.current = '';
        setOrder(data);
      }
    } finally {
      setBusy(false);
    }
  }
  const progress = order ? 5 : step;
  return (
    <main className="bk" dir="rtl">
      <div className="bk-top">
        <span>
          <CalendarDays size={19} />
          رزرو نوبت مشاوره
        </span>
        {!order && step > 0 && (
          <button disabled={busy} onClick={() => go(step - 1)}>
            <ArrowRight size={17} />
            بازگشت
          </button>
        )}
      </div>
      <ol className="bk-track" aria-label="مراحل رزرو">
        {stages.map((stage, i) => (
          <li
            key={stage}
            aria-current={i === progress ? 'step' : undefined}
            className={i <= progress ? 'done' : ''}
          >
            <span />
            {stage}
          </li>
        ))}
      </ol>
      <section className="bk-sheet">
        {order ? (
          <Suspense fallback={<p role="status">در حال آماده‌سازی درگاه پرداخت…</p>}>
            <PaymentStep
              order={order}
              update={setOrder}
              close={() => {
                setOrder(null);
                go(0);
              }}
            />
          </Suspense>
        ) : (
          <>
            <h1 tabIndex={-1} ref={title}>
              {titles[step]}
            </h1>
            {step > 0 && (
              <div className="bk-summary">
                <button onClick={() => go(0)} disabled={busy}>
                  {modes[kind]}
                </button>
                {day && (
                  <button disabled={busy} onClick={() => go(1)}>
                    {dayLabel(day)}
                  </button>
                )}
                {step > 2 && (
                  <button disabled={busy} onClick={() => go(2)}>
                    {location.join('، ')}
                  </button>
                )}
              </div>
            )}
            {step === 0 && (
              <div className="bk-kinds">
                {choices.map(({ key, icon: Icon, hint }) => (
                  <button
                    key={key}
                    className={'bk-choice bk-' + key}
                    onClick={() => {
                      setKind(key);
                      go(1);
                    }}
                  >
                    <span className="bk-icon">
                      <Icon size={27} strokeWidth={1.7} />
                    </span>
                    <span>
                      <strong>{modes[key]}</strong>
                      <small>{hint}</small>
                    </span>
                    <ChevronLeft size={21} />
                  </button>
                ))}
              </div>
            )}
            {gatewayNotice && step === 0 && (
              <div role="status" className="bk-note">
                {gatewayNotice}
              </div>
            )}
            {error && (
              <div role="alert" className="bk-note">
                {error}
                <button
                  className="bk-link"
                  onClick={() => (step === 5 ? go(3) : setRetry((n) => n + 1))}
                >
                  {step === 5 ? 'مشاهدهٔ درمانگران' : 'تلاش دوباره'}
                </button>
              </div>
            )}
            {pending && step > 0 && step < 4 && <p role="status">در حال دریافت نوبت‌ها…</p>}
            {!pending && !error && step === 1 && (
              <>
                {days.length ? (
                  <>
                    <p className="bk-sub">روزهای دارای نوبت آزاد، به وقت تهران</p>
                    <div className="bk-dates">
                      {days.map((d) => (
                        <button
                          key={d}
                          onClick={() => {
                            setDay(d);
                            go(2);
                          }}
                        >
                          {dayLabel(d)}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="bk-note">
                    فعلاً برای مشاورهٔ {modes[kind]} زمانی آزاد نیست.
                    <button className="bk-link" onClick={() => go(0)}>
                      انتخاب نوع دیگر
                    </button>
                  </div>
                )}
              </>
            )}
            {step === 2 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  go(3);
                }}
              >
                <div className="bk-switch">
                  {[false, true].map((a) => (
                    <button
                      type="button"
                      key={String(a)}
                      aria-pressed={abroad === a}
                      onClick={() => {
                        setAbroad(a);
                        setCity('');
                      }}
                    >
                      {a ? <Globe2 size={19} /> : <MapPin size={19} />}
                      {a ? 'خارج از کشور' : 'داخل ایران'}
                    </button>
                  ))}
                </div>
                <div className="bk-fields">
                  {abroad ? (
                    <>
                      <label>
                        کشور
                        <input
                          required
                          maxLength={80}
                          value={country}
                          placeholder="نام کشور"
                          onChange={(e) => setCountry(e.target.value)}
                        />
                      </label>
                      <label>
                        شهر
                        <input
                          required
                          maxLength={80}
                          list="bk-cities"
                          value={city}
                          placeholder="نام شهر"
                          onChange={(e) => setCity(e.target.value)}
                        />
                      </label>
                      <datalist id="bk-cities">
                        {[
                          ...new Set(
                            slots
                              .filter((v) => v.country === country)
                              .map((v) => v.city)
                              .filter(Boolean),
                          ),
                        ].map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col gap-1.5 text-start">
                        <span className="text-sm font-semibold text-[var(--pnh-text)]">استان</span>
                        <SearchableSelect
                          value={province}
                          onChange={(nextProvince) => {
                            setProvince(nextProvince);
                            setCity('');
                          }}
                          options={iranLoc?.IRAN_PROVINCES ?? []}
                          placeholder={iranLoc ? 'انتخاب استان' : 'در حال بارگذاری استان‌ها…'}
                          searchPlaceholder="جستجوی استان..."
                          ariaLabel="انتخاب استان"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 text-start">
                        <span className="text-sm font-semibold text-[var(--pnh-text)]">شهر</span>
                        <SearchableSelect
                          value={city}
                          onChange={setCity}
                          options={[
                            ...new Set([
                              ...(iranLoc ? iranLoc.getCitiesForProvince(province) : []),
                              ...slots
                                .filter((v) => v.province === province)
                                .map((v) => v.city)
                                .filter((c): c is string => Boolean(c)),
                            ]),
                          ]}
                          disabled={!province}
                          placeholder={province ? 'انتخاب شهر' : 'ابتدا استان را انتخاب کنید'}
                          searchPlaceholder="جستجوی شهر..."
                          emptyMessage="شهری یافت نشد."
                          ariaLabel="انتخاب شهر"
                        />
                      </div>
                    </>
                  )}
                </div>
                <p className="bk-sub">
                  {kind === 'in_person'
                    ? 'مطب‌های همین شهر را نمایش می‌دهیم.'
                    : 'برای مشاورهٔ غیرحضوری می‌توانید درمانگران همهٔ شهرها را ببینید.'}
                </p>
                <button className="bk-main" disabled={pending || !location.every(Boolean)}>
                  مشاهدهٔ درمانگران
                  <ChevronLeft size={18} />
                </button>
              </form>
            )}
            {!pending && !error && step === 3 && (
              <>
                {groups.size > 1 && (
                  <label className="bk-search">
                    <Search size={18} />
                    <input
                      value={query}
                      aria-label="جست‌وجوی درمانگر"
                      placeholder="نام یا تخصص درمانگر"
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                )}
                {!results.length && (
                  <div className="bk-note">
                    {query
                      ? 'درمانگری با این مشخصات پیدا نشد.'
                      : 'برای این انتخاب فعلاً نوبت آزادی نداریم.'}
                    <button className="bk-link" onClick={() => (query ? setQuery('') : go(1))}>
                      {query ? 'پاک کردن جست‌وجو' : 'تغییر روز'}
                    </button>
                  </div>
                )}
                <div className="bk-grid">
                  {results.map((list) => (
                    <button
                      key={list[0].psychologist_id}
                      className="bk-card"
                      onClick={() => {
                        setTherapist(list[0].psychologist_id);
                        go(4);
                      }}
                    >
                      <Therapist visit={list[0]} />
                      <span className="bk-card-link">
                        {fa(list.length)} نوبت آزاد
                        <span>
                          ساعت‌ها و هزینه <ChevronLeft size={17} />
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 4 && times.length > 0 && (
              <>
                <Therapist visit={times[0]} />
                <p className="bk-sub">ساعت‌ها به وقت تهران هستند.</p>
                {therapist === viewer?.id && <p role="status">{ownSlotMessage}</p>}
                <div className="bk-times">
                  {times.map((v) => (
                    <button
                      className="bk-slot"
                      key={v.id}
                      disabled={!v.fee_toman || v.psychologist_id === viewer?.id}
                      onClick={() => {
                        setSlot(v);
                        go(5);
                      }}
                    >
                      <span>
                        <strong>
                          <Clock3 size={16} />
                          {timeLabel(v)}
                        </strong>
                        <small>{fa(v.duration_minutes)} دقیقه</small>
                        {office(v) && <small>{office(v)}</small>}
                      </span>
                      <span>
                        {fee(v.fee_toman)}
                        {v.fee_toman && v.psychologist_id !== viewer?.id && <ChevronLeft size={16} />}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 5 && slot && (
              <form onSubmit={checkout}>
                <Therapist visit={slot} />
                <div className="bk-invoice">
                  <strong>
                    {dayLabel(slot.starts_at)}، {timeLabel(slot)} به وقت تهران
                  </strong>
                  <p>
                    {modes[kind]} · {fa(slot.duration_minutes)} دقیقه
                  </p>
                  {office(slot) && <p>{office(slot)}</p>}
                  {club && (
                    <label style={{display:'flex', alignItems:'center', gap:8}}>
                      <input type="checkbox" style={{width:18,minHeight:18,padding:0}} checked={useCoins}
                        onChange={event => setUseCoins(event.target.checked)} />
                      {fee(club.amount)} تخفیف با {fa(club.coins)} پناه‌کوین
                    </label>
                  )}
                  <b>{fee(slot.fee_toman - (useCoins && club ? club.amount : 0))}</b>
                </div>
                <label>
                  نام و نام خانوادگی مراجع
                  <input
                    required
                    value={name}
                    maxLength={100}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <p className="bk-sub">
                  برای پرداخت تا ۱۵ دقیقه فرصت دارید. پس از تأیید پرداخت، نوبت
                  قطعی می‌شود.
                </p>
                <button className="bk-main" disabled={busy || name.trim().length < 2}>
                  {busy ? 'در حال بررسی نوبت…' : 'ادامه و انتخاب روش پرداخت'}
                  <Check size={18} />
                </button>
              </form>
            )}
          </>
        )}
      </section>
      {!order && !step && orders.length > 0 && (
        <section className="bk-history">
          <h2>
            <ReceiptText size={18} />
            پیگیری نوبت و پرداخت
          </h2>
          {orders.map((p) => (
            <button key={p.id} onClick={() => setOrder(p)}>
              <span>
                {p.therapist} · {dayLabel(p.starts_at)} · {timeLabel(p)}
              </span>
              <b>
                {p.status === 'waiting' && Date.parse(p.expires_at) <= Date.now()
                  ? 'پایان مهلت'
                  : statusText[p.status]}
              </b>
            </button>
          ))}
        </section>
      )}
      {historyError && !step && (
        <button className="bk-link" onClick={() => setRetry((v) => v + 1)}>
          دریافت دوبارهٔ وضعیت پرداخت‌ها
        </button>
      )}
    </main>
  );
}
