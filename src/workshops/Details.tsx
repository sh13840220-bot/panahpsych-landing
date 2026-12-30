import { Finance, Terms } from './Finance';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Clock3, Users, MapPin, Video, CheckCircle2, ExternalLink } from 'lucide-react';
import {
  base,
  clearWorkshopDraft,
  date,
  demo,
  digits,
  fa,
  labels,
  money,
  Order,
  payment,
  Provider,
  rpc,
  saveWorkshopDraft,
  useAction,
  Workshop,
  workshopToDraft,
} from './model';
import { AdList } from './Builder';

export function Login({ path }: { path: string }) {
  return (
    <div className="wk-actions">
      {['login', 'signup'].map((mode) => (
        <Link
          className={'wk-btn ' + (mode === 'login' ? 'solid' : '')}
          key={mode}
          to={'/auth-soon?mode=' + mode + '&redirect=' + encodeURIComponent(path)}
        >
          {mode === 'login' ? 'ورود به پناه' : 'ساخت حساب'}
        </Link>
      ))}
    </div>
  );
}

function Checkout({
  order,
  cancelled,
  refresh,
}: {
  order: Order;
  cancelled: boolean;
  refresh: () => void;
}) {
  const [ready, setReady] = useState<Record<Provider, boolean>>();
  const [phone, setPhone] = useState('');
  const [provider, setProvider] = useState<Provider>(order.gateway || 'zibal');
  const { run, busy, error } = useAction();
  const isRetry = Boolean(order.gateway || cancelled);

  useEffect(() => {
    let live = true;
    payment({ check: true })
      .then((data) => {
        if (!live) return;
        setReady(data);
        setProvider((current) => {
          if (data[current]) return current;
          if (data.zibal) return 'zibal';
          if (data.digipay) return 'digipay';
          return current;
        });
      })
      .catch(() => {
        if (live) setReady({ zibal: false, digipay: false });
      });
    return () => {
      live = false;
    };
  }, [order.id, order.gateway]);
  useEffect(() => {
    const timer = setTimeout(refresh, Math.max(1000, Date.parse(order.deadline) - Date.now() + 1000));
    return () => clearTimeout(timer);
  }, [order.deadline, refresh]);
  return (
    <form
      className="wk-stack"
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => {
          const result = await payment({
            oid: order.id,
            provider,
            ...(isRetry ? { retry: true } : {}),
            ...(provider === 'digipay' ? { phone } : {}),
          });
          if (demo) {
            refresh();
            return;
          }
          const dest = new URL(result.redirectUrl);
          const valid =
            provider === 'zibal'
              ? /^https:\/\/gateway\.zibal\.ir\/start\/\d+$/.test(dest.href)
              : dest.protocol === 'https:' && /^(?:[\w-]+\.)*mydigipay\.com$/.test(dest.hostname);
          if (!valid) throw Error('payment_error');
          window.location.assign(dest.href);
        });
      }}
    >
      <h2>پرداخت {money(order.fee)}</h2>
      <p>مهلت پرداخت تا ساعت {date(order.deadline, { timeStyle: 'short' })} به وقت تهران</p>
      {(['zibal', 'digipay'] as const).map((key) => (
        <label key={key} className="wk-check">
          <input
            type="radio"
            name="gateway"
            checked={key === provider}
            disabled={!ready?.[key]}
            onChange={() => setProvider(key)}
          />
          {key === 'zibal' ? 'زیبال' : 'دیجی‌پی'}
          {ready && !ready[key] && ' (غیرفعال)'}
        </label>
      ))}
      {provider === 'digipay' && (
        <label>
          شماره همراه دیجی‌پی
          <input
            required
            dir="ltr"
            type="tel"
            pattern="09[0-9]{9}"
            value={phone}
            placeholder="09…"
            onChange={(e) => setPhone(digits(e.target.value))}
          />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="wk-btn solid" disabled={busy || !ready?.[provider]}>
        {demo
          ? 'پرداخت آزمایشی'
          : busy
            ? 'در حال اتصال…'
            : isRetry && provider === 'zibal'
              ? 'تلاش مجدد با زیبال'
              : provider === 'digipay'
                ? 'پرداخت با دیجی‌پی'
                : 'پرداخت با زیبال'}
        <ExternalLink />
      </button>
      <button type="button" className="wk-btn" onClick={refresh}>
        بررسی وضعیت سفارش
      </button>
    </form>
  );
}

function Enroll({ w, member, refresh }: { w: Workshop; member: boolean; refresh: () => void }) {
  const { run, busy, error } = useAction();
  if (!w.available) return <p>ظرفیت تکمیل شده است.</p>;
  if (!member)
    return (
      <>
        <p>برای ثبت‌نام وارد حساب پناه شوید.</p>
        <Login path={base + '/' + w.id} />
      </>
    );
  const complete = w.fields.every((k) => w.profile?.[k]);
  return (
    <form
      className="wk-stack"
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => {
          await rpc('join', { wid: w.id, consent: w.profile, quoted: w.price });
          refresh();
        });
      }}
    >
      <h2>ثبت‌نام در کارگاه</h2>
      <Terms />
      <label className="wk-check">
        <input type="checkbox" required />
        قوانین را خواندم و با شروع خدمات در زمان اعلام‌شده موافقم.
      </label>
      <p>پس از ثبت‌نام قطعی، {w.name} فقط این اطلاعات را از حساب شما می‌بیند.</p>
      {w.fields.map((k) => (
        <div key={k} className="wk-line">
          <span>{labels[k]}</span>
          <bdi>{w.profile?.[k] || 'وارد نشده'}</bdi>
        </div>
      ))}
      <Link className="wk-link" to="/dashboard">
        {complete ? 'ویرایش اطلاعات' : 'تکمیل اطلاعات الزامی در پنل'}
      </Link>
      <label className="wk-check">
        <input type="checkbox" required disabled={!complete} />
        با نمایش موارد بالا به مدرس موافقم.
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="wk-btn solid" disabled={!complete || busy}>
        {w.price ? 'رزرو و ادامهٔ پرداخت' : 'ثبت‌نام رایگان'}
      </button>
    </form>
  );
}

export function Details({ w, member, refresh }: { w: Workshop; member: boolean; refresh: () => void }) {
  const navigate = useNavigate();
  const status = w.order?.status;
  const returned = new URLSearchParams(location.search).get('payment');
  const [retry, setRetry] = useState(false);
  const uncertain = returned === 'unknown' || (status === 'expired' && !!w.order.gateway);

  useEffect(() => {
    if (w.mine && status === 'confirmed') {
      clearWorkshopDraft();
    }
  }, [w.mine, status]);

  function editDraft() {
    const prefill = workshopToDraft(w);
    saveWorkshopDraft(prefill);
    navigate(base + '/new', { state: { prefill } });
  }
  return (
    <div className="wk-split">
      <div className="wk-stack">
        <article className="wk-panel wk-stack">
          <span className="wk-inline">
            {w.online ? <Video /> : <MapPin />}
            {w.online ? 'کارگاه آنلاین' : 'کارگاه حضوری'} · {w.name}
          </span>
          <h1>{w.title}</h1>
          <p>
            {fa(w.lessons)} جلسه {w.lessons > 1 ? 'هفتگی' : ''} · حدنصاب {fa(w.minimum)} نفر
          </p>
          {w.changed && (
            <p role="alert">تغییر زمان یا مدرس اعلام شده است. می‌توانید با استرداد کامل انصراف دهید.</p>
          )}
          <div className="wk-actions">
            <span className="wk-inline">
              <CalendarDays />
              {date(w.starts)} به وقت تهران
            </span>
            <span className="wk-inline">
              <Clock3 />
              {fa(w.minutes)} دقیقه
            </span>
            <span className="wk-inline">
              <Users />
              {fa(w.capacity)} نفر
            </span>
          </div>
          <p style={{ whiteSpace: 'pre-line' }}>{w.description}</p>
          {w.location &&
            (w.online ? (
              <a className="wk-btn solid" href={w.location} target="_blank" rel="noopener noreferrer">
                ورود به کلاس <ExternalLink />
              </a>
            ) : (
              <p>نشانی محل برگزاری · {w.location}</p>
            ))}
        </article>
        {member && w.order && <Finance w={w} refresh={refresh} />}
        {w.mine && !w.cancelled && w.roster && (
          <section className="wk-panel wk-stack">
            <h2>ثبت‌نام‌های قطعی ({fa(w.roster.length)})</h2>
            {!w.roster.length ? (
              <p>هنوز کسی ثبت‌نام نکرده است.</p>
            ) : (
              <div className="wk-scroll">
                <table>
                  <thead>
                    <tr>
                      {w.fields.map((f) => (
                        <th key={f}>{labels[f]}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {w.roster.map((p, i) => (
                      <tr key={i}>
                        {w.fields.map((f) => (
                          <td key={f}>
                            <bdi>{p[f]}</bdi>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
      <aside className="wk-panel wk-stack">
        <div className="wk-line">
          <span>شهریهٔ هر نفر</span>
          <strong>{money(w.price)}</strong>
        </div>
        <p>
          {fa(w.available)} جای خالی از {fa(w.capacity)} نفر
        </p>
        {w.mine && (
          <>
            <div className="wk-line">
              <span>ثبت کارگاه</span>
              <b>{w.visits ? '۵ ویزیت' : money(200000)}</b>
            </div>
            <AdList ads={w.ads} />
            {Object.keys(w.ads).length > 0 && !w.cancelled && w.published && (
              <p>{w.fulfilled ? 'تبلیغات انجام شد.' : 'تبلیغات در صف اجراست.'}</p>
            )}
          </>
        )}
        {w.cancelled || w.order?.withdrawn ? (
          <p role="alert">{w.cancelled ? 'کارگاه لغو شد.' : 'انصراف شما ثبت شد.'}</p>
        ) : status === 'confirmed' ? (
          <strong className="wk-inline">
            <CheckCircle2 />
            {w.mine ? 'کارگاه منتشر شد.' : 'ثبت‌نام شما قطعی است.'}
          </strong>
        ) : status === 'manual' ? (
          <p role="alert">پرداخت نیاز به پیگیری پناه دارد. دوباره پرداخت نکنید.</p>
        ) : uncertain && !retry && member ? (
          <>
            <p role="alert">
              پرداخت تأیید نشده است. اگر وجه از حساب شما کسر شده، دوباره پرداخت نکنید و با پشتیبانی پناه تماس
              بگیرید.
            </p>
            <button type="button" className="wk-btn" onClick={refresh}>
              بررسی وضعیت سفارش
            </button>
            <button type="button" className="wk-btn" onClick={() => setRetry(true)}>
              مبلغی کسر نشده، ادامه می‌دهم
            </button>
          </>
        ) : status === 'expired' ? (
          <>
            <p>مهلت پرداخت تمام شد.</p>
            {w.mine ? (
              <button type="button" className="wk-btn" onClick={editDraft}>
                ثبت مجدد با همین اطلاعات
              </button>
            ) : (
              Date.parse(w.starts) > Date.now() && <Enroll w={w} member={member} refresh={refresh} />
            )}
          </>
        ) : status === 'waiting' ? (
          <>
            {returned && !retry && (
              <p role="alert">
                {returned === 'cancelled'
                  ? w.mine
                    ? 'پرداخت لغو شد. اطلاعات کارگاه شما حفظ شده است؛ می‌توانید دوباره با زیبال تلاش کنید یا درگاه را به دیجی‌پی تغییر دهید.'
                    : 'پرداخت لغو شد. می‌توانید دوباره با زیبال تلاش کنید یا درگاه را به دیجی‌پی تغییر دهید.'
                  : 'پرداخت هنوز تأیید نشده است. در صورت کسر وجه، دوباره پرداخت نکنید.'}
              </p>
            )}
            <Checkout order={w.order} cancelled={returned === 'cancelled'} refresh={refresh} />
            {w.mine && !w.published && (
              <button type="button" className="wk-btn" onClick={editDraft}>
                ویرایش اطلاعات و ثبت مجدد
              </button>
            )}
          </>
        ) : (
          <Enroll w={w} member={member} refresh={refresh} />
        )}
      </aside>
    </div>
  );
}
