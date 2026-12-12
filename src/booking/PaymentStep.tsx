import { useDisplay } from '../SiteDisplay';
import React, { useState, useEffect } from 'react';
import { CheckCircle2, Clock3, Copy, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Payment, timeLabel, dayLabel, modes, fa, fee } from './visits';

export function PaymentStep({
  order,
  update,
  close,
}: {
  order: Payment;
  update: (p: Payment) => void;
  close: () => void;
}) {
  const display = useDisplay();
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);
  const [gatewayError, setGatewayError] = useState('');
  const [connecting, setConnecting] = useState('');
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(Date.now);
  const [zibal, setZibal] = useState(false);
  const [digipay, setDigipay] = useState(false);
  const [phone, setPhone] = useState('');
  useEffect(() => {
    let active = true;
    supabase.functions.invoke('zibal', { body: { check: true } }).then(({ data }) => {
      if (active) setZibal(data?.ready === true);
    });
    supabase.functions.invoke('digipay', { body: { check: true } }).then(({ data }) => {
      if (active) setDigipay(Boolean(data?.ready));
    });
    return () => { active = false; };
  }, []);
  async function payOnline(provider: 'digipay' | 'zibal') {
    if (busy) return;
    setBusy(true);
    setConnecting(provider);
    setGatewayError('');
    setNotice('');
    try {
      const { data, error } = await supabase.functions.invoke(provider, {
        body: { paymentId: order.id, ...(provider === 'digipay' ? { phone } : {}) },
      });
      if (error || !data?.redirectUrl) {
        const res = error?.context;
        const details = res instanceof Response ? await res.json().catch(() => null) : null;
        const reason = res?.status === 409 ? 'مهلت پرداخت این نوبت تمام شده یا وضعیت آن تغییر کرده است.' :
          res?.status === 401 ? 'دوباره وارد حساب خود شوید.' :
          details?.code === 'auth' ? 'دیجی‌پی ورود پذیرنده را تأیید نکرد. با پشتیبانی پناه تماس بگیرید.' :
          details?.code === 'gateway' ? 'دیجی‌پی درخواست پرداخت را نپذیرفت. با پشتیبانی پناه تماس بگیرید.' :
          details?.code === 'timeout' ? 'درگاه به‌موقع پاسخ نداد. دوباره تلاش کنید.' :
          'اتصال به درگاه برقرار نشد. دوباره تلاش کنید.';
        setGatewayError(reason);
        setBusy(false);
        setConnecting('');
        return;
      }
      window.location.assign(data.redirectUrl);
    } catch {
      setConnecting('');
      setGatewayError('اتصال به درگاه انجام نشد. وضعیت نوبت و مهلت پرداخت را بررسی کنید.');
      setBusy(false);
    }
  }
  const waiting = order.status === 'waiting';
  const seconds = Math.ceil((Date.parse(order.expires_at) - now) / 1000);
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [waiting]);
  useEffect(() => {
    if (!['review', 'late', 'waiting'].includes(order.status)) return;
    let active = true;
    const timer = setInterval(async () => {
      const { data } = await supabase.from('booking_payments').select('*').eq('id', order.id).single();
      if (active && data && data.status !== order.status) update(data);
    }, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [order.id, order.status, update]);
  async function submit(cancel = false) {
    if (
      cancel &&
      !window.confirm('اگر هنوز پرداخت نکرده‌اید، با انصراف این ساعت دوباره آزاد می‌شود. ادامه می‌دهید؟')
    )
      return;
    const code = reference.trim().replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    if (!cancel && code.length < 4) {
      setNotice('کد پیگیری روی رسید بلو را وارد کنید.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc('report_booking_payment', {
        payment_id: order.id,
        reference_input: cancel ? null : code,
      });
      if (error || !data) {
        setNotice('ثبت انجام نشد. دوباره تلاش کنید.');
        return;
      }
      setNotice('');
      if (data.status === 'cancelled') close();
      else update(data);
    } finally {
      setBusy(false);
    }
  }
  const heading = {
    waiting: seconds > 0 ? 'پرداخت هزینهٔ نوبت' : 'مهلت پرداخت تمام شد',
    review: 'در انتظار بررسی پرداخت',
    late: 'پرداخت نیاز به پیگیری دارد',
    rejected: 'پرداخت تأیید نشد',
    confirmed: 'نوبت شما قطعی شد',
    cancelled: 'پرداخت لغو شد',
  };
  return (
    <section className="bk-pay">
      {order.status === 'confirmed' ? <CheckCircle2 size={36} /> : <Clock3 size={30} />}
      <h2>{heading[order.status]}</h2>
      <div className="bk-invoice">
        <strong>
          {order.therapist} · {modes[order.kind]}
        </strong>
        <div>
          {dayLabel(order.starts_at)}، {timeLabel(order)} به وقت تهران
        </div>
        {order.office && <div>{order.office}</div>}
        <b>{fee(order.fee_toman)}</b>
        {waiting &&
          seconds > 0 &&
          [1, 10].map((mult) => (
            <button
              className="bk-copy"
              key={mult}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(String(order.fee_toman * mult));
                  setNotice('مبلغ به ' + (mult === 1 ? 'تومان' : 'ریال') + ' کپی شد.');
                } catch {
                  setNotice('مبلغ را از روی صفحه وارد کنید.');
                }
              }}
            >
              <Copy size={16} />
              کپی {fa(order.fee_toman * mult)} {mult === 1 ? 'تومان' : 'ریال'}
            </button>
          ))}
      </div>
      {waiting && seconds > 0 && (
        <>
          <p>
            این ساعت برای شما تا {fa(Math.floor(seconds / 60))} دقیقه و {fa(seconds % 60)} ثانیهٔ دیگر نگه
            داشته می‌شود.
          </p>
          {display.zibal !== 'off' && zibal && seconds > 60 && (
            <button className="bk-main" type="button" disabled={busy}
              onClick={() => void payOnline('zibal')}>
              پرداخت با زیبال <ExternalLink size={18} />
            </button>
          )}
          {display.digipay !== 'off' && digipay && seconds > 60 && (
            <form onSubmit={event => { event.preventDefault(); void payOnline('digipay'); }}>
              <label>
                شماره همراه دیجی‌پی
                <input type="tel" dir="ltr" autoComplete="tel" required pattern="09[0-9]{9}"
                  placeholder="09xxxxxxxxx" value={phone}
                  onChange={event => setPhone(event.target.value.replace(/[۰-۹٠-٩]/g, digit =>
                    String(digit.charCodeAt(0) % 16)).replace(/\s/g, ''))} />
              </label>
              <button className="bk-main" disabled={busy} type="submit">
                {connecting === 'digipay' ? 'در حال اتصال به دیجی‌پی…' : 'پرداخت با دیجی‌پی'} <ExternalLink size={18} />
              </button>
            </form>
          )}
          {gatewayError && <p role="alert">{gatewayError}</p>}
          {display.blu !== 'off' ? <><p>
            در صفحهٔ بلو مبلغ را با توجه به واحد آن دستی وارد کنید. بعد از پرداخت به این صفحه برگردید و کد
            پیگیری را ثبت کنید.
          </p>
          <a
            className="bk-main"
            target="_blank"
            rel="noopener noreferrer"
            onClick={event => { if (busy) event.preventDefault(); }}
            href="https://blubiz.sb24.com/s/m2GxkyKm"
          >
            رفتن به بلو برای پرداخت <ExternalLink size={18} />
          </a></> : <p>لینک بلو غیرفعال است. اگر قبلاً پرداخت کرده‌اید رسید را ثبت کنید. در صورت نبود درگاه با پشتیبانی تماس بگیرید.</p>}
        </>
      )}
      {waiting && seconds <= 0 && (
        <p>این ساعت آزاد شده است. اگر قبلاً واریز کرده‌اید، کد پیگیری را برای بررسی ثبت کنید.</p>
      )}
      {waiting && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label>
            کد پیگیری پرداخت بلو
            <input
              dir="ltr"
              required
              maxLength={64}
              value={reference}
              onChange={(e) => setReference(e.target.value.trimStart())}
            />
          </label>
          <button disabled={busy} className="bk-main">
            ثبت کد برای بررسی پرداخت
          </button>
          <button type="button" disabled={busy} onClick={() => submit(true)} className="bk-link">
            پرداخت نکرده‌ام، انصراف
          </button>
        </form>
      )}
      {order.status === 'review' && (
        <p>
          کد پیگیری ثبت شد. پس از تطبیق مبلغ و کد با واریزی بلو، نوبت قطعی می‌شود. وضعیت را همین‌جا
          ببینید.
        </p>
      )}
      {order.status === 'late' && (
        <p>کد پیگیری بعد از پایان مهلت ثبت شد. برای هماهنگی نوبت با پشتیبانی پناه تماس بگیرید.</p>
      )}
      {order.status === 'rejected' && (
        <p>اگر مبلغ از حساب شما کم شده، با رسید پرداخت به پشتیبانی پناه مراجعه کنید.</p>
      )}
      {!waiting && (
        <button className="bk-link" onClick={close}>
          بازگشت به نوبت‌دهی
        </button>
      )}
      <p role="status">{notice}</p>
    </section>
  );
}
