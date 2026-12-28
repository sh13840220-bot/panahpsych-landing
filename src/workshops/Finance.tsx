import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  base,
  channels,
  Channel,
  date,
  digits,
  fa,
  keys,
  money,
  rpc,
  useAction,
  Workshop,
  adTotal,
  Ads,
} from './model';
import { Banknote, FileSpreadsheet, Printer, Wallet } from 'lucide-react';
import './finance.css';

type Account = {
  person: string;
  name: string;
  iban: string;
  verified: boolean;
  wallet: number;
  blocked_until: string;
  recheck: boolean;
};
type Ledger = {
  id: string;
  title: string;
  teacher: string;
  starts: string;
  rate: number;
  lessons: number;
  minimum: number;
  registrations: number;
  sales: number;
  refunds: number;
  costs: number;
  commission: number;
  net: number;
  ads: Ads;
  delivered: Ads;
  cancelled: string;
  reason: string;
};
type Session = {
  id: string;
  title: string;
  event_id: string;
  num: number;
  ends: string;
  reported: string;
  approved: string;
  requested: string;
  paid: string;
  reference: string;
  amount: number;
  earned: number;
  iban: string;
  due: string;
  disputed: boolean;
};
type Refund = {
  id: string;
  title: string;
  destination: string;
  amount: number;
  processed: string;
  reference: string;
  receipt: string;
  created: string;
  reason: string;
};
type Finance = {
  account?: Account;
  accounts?: Account[];
  events?: Ledger[];
  sessions?: Session[];
  lessons?: Session[];
  refunds?: Refund[];
  complaints?: { id: string; sid: string; reason: string; resolution: string }[];
  preference: boolean;
  percent: number;
  visits: number;
  rate: number;
  strikes: number;
};
const cash = (n: number) => fa(n) + ' تومان';
const reasons: Record<string, string> = {
  teacher: 'لغو اختیاری مدرس',
  absent: 'عدم حضور مدرس',
  minimum: 'نرسیدن به حدنصاب',
  emergency: 'اضطرار تأییدشده',
  platform: 'قصور پناه',
  technical: 'اختلال فنی',
  change: 'تغییر زمان یا مدرس',
  remaining: 'لغو جلسات باقی‌مانده',
  leave: 'انصراف',
  resale: 'فروش مجدد ظرفیت',
};
const gateway: Record<string, string> = { credit: 'اعتبار پناه', digipay: 'دیجی‌پی', zibal: 'زیبال' };
const state = (s: Session) =>
  s.paid
    ? 'واریز شد'
    : s.requested
      ? 'در صف واریز'
      : s.disputed
        ? 'در حال بررسی اعتراض'
        : s.approved
          ? 'قابل برداشت'
          : s.reported
            ? 'در انتظار تأیید'
            : 'در انتظار برگزاری';
function excel(events: Ledger[], sessions: Session[], refunds: Refund[]) {
  const sheet = (title: string, rows: (number | string)[][]) =>
    '<Worksheet ss:Name="' +
    title +
    '"><Table>' +
    rows
      .map(
        (row) =>
          '<Row>' +
          row
            .map(
              (v) =>
                '<Cell><Data ss:Type="' +
                (typeof v === 'number' ? 'Number' : 'String') +
                '">' +
                String(v ?? '')
                  .replaceAll('&', '&amp;')
                  .replaceAll('<', '&lt;')
                  .replaceAll('>', '&gt;') +
                '</Data></Cell>',
            )
            .join('') +
          '</Row>',
      )
      .join('') +
    '</Table></Worksheet>';
  const doc =
    '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    sheet('کارگاه‌ها', [
      ['کارگاه', 'نفر', 'فروش تومان', 'بازپرداخت', 'درصد', 'کمیسیون', 'ثبت و تبلیغ', 'خالص'],
      ...events.map((e) => [
        e.title,
        e.registrations,
        e.sales,
        e.refunds,
        e.rate,
        e.commission,
        e.costs,
        e.net - e.costs,
      ]),
    ]) +
    sheet('تسویه', [
      ['عنوان', 'جلسه', 'سهم مدرس', 'وضعیت', 'موعد', 'رسید'],
      ...sessions.map((s) => [s.title, s.num, s.earned, state(s), s.due, s.reference]),
    ]) +
    sheet('بازپرداخت', [
      ['عنوان', 'مبلغ', 'مقصد', 'رسید'],
      ...refunds.map((r) => [r.title, r.amount, gateway[r.destination], r.reference]),
    ]) +
    '</Workbook>';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([doc], { type: 'application/vnd.ms-excel' }));
  a.download = 'panah-workshops.xml';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

export function Terms() {
  return (
    <details className="wf-terms">
      <summary>قوانین لغو، بازپرداخت و تسویه</summary>
      <p>
        در صورت لغو کارگاه، عدم حضور مدرس یا اختلال مانع برگزاری، کل شهریه به مسیر پرداخت اولیه برمی‌گردد.
        تغییر زمان یا مدرس حق انصراف کامل می‌دهد. برای دورهٔ نیمه‌تمام سهم جلسات ارائه‌نشده مسترد می‌شود.
      </p>
      <p>
        حق قانونی انصراف مقدم است. پس از مهلت هفت روز کاری و در موارد مجاز، بیش از ۷۲ ساعت مانده به شروع،
        ۱۰۰٪، از ۴۸ تا ۷۲ ساعت ۷۵٪، از ۲۴ تا کمتر از ۴۸ ساعت ۵۰٪ و زیر ۲۴ ساعت یا غیبت، صفر درصد بازمی‌گردد.
        فروش دوبارهٔ جای آزادشده، بازپرداخت را کامل می‌کند.
      </p>
      <p>
        پس از اعلام پایان هر جلسه، ۴۸ ساعت برای ثبت اعتراض دارید. سهم مدرس پس از بررسی قابل برداشت است. واریز
        به شبای تأییدشده حداکثر سه روز کاری پس از درخواست انجام می‌شود.
      </p>
      <p>
        لغو اختیاری پس از انتشار، هزینهٔ ثبت یا پنج ویزیت را برنمی‌گرداند. تبلیغ اجراشده و بنر ساخته‌شده قابل
        استرداد نیست. هزینهٔ خدمات اجرا‌نشده بازمی‌گردد. در صورت قصور پناه یا تأیید اضطرار، هزینه یا اعتبار
        ثبت نیز بازمی‌گردد.
      </p>
      <p>
        در شش ماه، اولین لغو غیرموجه اخطار دارد، دومین و سومین لغو به‌ترتیب ۱۴ و ۳۰ روز محدودیت و چهارمین لغو
        بررسی مجدد صلاحیت را در پی دارد.
      </p>
    </details>
  );
}

export function Finance({
  w,
  admin = false,
  refresh,
}: {
  w?: Workshop;
  admin?: boolean;
  refresh: () => void;
}) {
  const [data, setData] = useState<Finance>();
  const [failed, setFailed] = useState(false);
  const { busy, run, error } = useAction();

  const [pending, setPending] = useState<{
    kind: string;
    target: string;
    label: string;
    value: string;
    amount?: number;
  }>();
  const [input, setInput] = useState('');
  useEffect(() => {
    let active = true;
    rpc<Finance>('finance', { wid: w?.id || null, management: admin })
      .then((x) => {
        if (active) setData(x);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [w?.id, admin]);
  if (failed) return <p role="alert">دریافت اطلاعات مالی ممکن نشد. صفحه را تازه کنید.</p>;
  if (!data) return <p>در حال بررسی حساب…</p>;
  const { account, events = [], sessions = [], refunds = [], complaints = [] } = data;
  const list = events || [],
    dues = sessions || [],
    returns = refunds || [];
  const control = (kind: string, target: string, label: string, value = '', amount?: number) => (
    <button
      type="button"
      className="wk-btn"
      key={kind + target + value}
      disabled={busy}
      onClick={() => {
        setInput('');
        setPending({ kind, target, label, value, amount });
      }}
    >
      {label}
    </button>
  );
  const needsInput = pending && ['paid', 'refund_paid', 'iban', 'resolve', 'complain'].includes(pending.kind);
  const sum = (field: keyof Ledger) => list.reduce((a, e) => a + Number(e[field]), 0);
  const total = (test: (s: Session) => boolean) => dues.filter(test).reduce((a, s) => a + s.earned, 0);
  const goal = data.rate === 10 ? 50 : data.rate === 8 ? 100 : 0;
  const modal = pending && (
    <dialog
      className="wf-dialog"
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onCancel={() => setPending(undefined)}
    >
      <form
        className="wk-stack"
        onSubmit={(ev) => {
          ev.preventDefault();
          void run(async () => {
            const value =
              pending.kind === 'iban'
                ? 'IR' + digits(input).replace(/\s/g, '').replace(/^IR/i, '')
                : needsInput
                  ? input
                  : pending.value;
            await rpc('action', {
              kind: pending.kind,
              target: pending.target,
              details: { value, amount: pending.amount },
            });
            setPending(undefined);
            refresh();
          });
        }}
      >
        <h2>{pending.label}</h2>
        {pending.kind === 'leave' && (
          <p>
            با تأیید، جای شما آزاد می‌شود و دیگر به کارگاه دسترسی ندارید. مقصد بازپرداخت{' '}
            {data.preference ? 'اعتبار پناه' : gateway[w?.order?.gateway] || 'مسیر اولیه'} است.
          </p>
        )}
        {needsInput && (
          <label>
            {pending.kind === 'iban'
              ? 'شماره شبای متعلق به مدرس'
              : pending.kind === 'complain'
                ? 'شرح مشکل، بدون اطلاعات درمانی'
                : pending.kind === 'resolve'
                  ? 'نتیجهٔ رسیدگی'
                  : 'شناسهٔ رسید قطعی پس از تطبیق مبلغ و مقصد'}
            <input
              required
              minLength={
                pending.kind === 'iban'
                  ? 24
                  : pending.kind === 'complain' || pending.kind === 'resolve'
                    ? 4
                    : 5
              }
              maxLength={500}
              value={input}
              onChange={(ev) => setInput(ev.target.value)}
            />
          </label>
        )}
        {pending.kind === 'cancel' && (
          <p>
            ثبت‌نام متوقف می‌شود و مبالغ مشمول بازپرداخت در صف استرداد قرار می‌گیرند. این اقدام قابل بازگشت
            نیست.
          </p>
        )}
        {pending.kind === 'verify' && <p>تطابق مالک شبا با هویت مدرس را بررسی کرده‌ام.</p>}
        {error && <p role="alert">{error}</p>}
        <div className="wk-actions">
          <button disabled={busy} className="wk-btn solid">
            تأیید نهایی
          </button>
          <button type="button" className="wk-btn" disabled={busy} onClick={() => setPending(undefined)}>
            انصراف
          </button>
        </div>
      </form>
    </dialog>
  );
  return (
    <div className="wk-stack wf">
      {modal}
      {!w && (
        <>
          <div className="wk-line">
            <h1>{admin ? 'عملیات مالی پناه' : 'امور مالی کارگاه‌ها'}</h1>
            {!admin && (
              <div className="wk-actions">
                <button className="wk-btn" onClick={() => excel(list, dues, returns)}>
                  <FileSpreadsheet />
                  Excel
                </button>
                <button className="wk-btn" onClick={() => window.print()}>
                  <Printer />
                  چاپ و ذخیره PDF
                </button>
              </div>
            )}
          </div>
          <div className="wf-stats">
            {[
              ['کل فروش', cash(sum('sales'))],
              ['ثبت‌نام قطعی', fa(sum('registrations'))],
              ['استرداد شهریه', cash(sum('refunds'))],
              ['سهم پناه', cash(sum('commission'))],
              ['ثبت و تبلیغات خالص', cash(sum('costs'))],
              ['در انتظار بررسی', cash(total((s) => !s.approved))],
              ['قابل برداشت', cash(total((s) => !!s.approved && !s.requested))],
              ['در صف واریز', cash(total((s) => !!s.requested && !s.paid))],
              ['واریز شده', cash(total((s) => !!s.paid))],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          {!admin && (
            <section className="wk-panel wk-stack">
              <h2>سهم پناه از کارگاه‌های جدید · {fa(data.rate)}٪</h2>
              <p>
                مدرس مهمان ۱۵٪، درمانگر فعال پناه ۱۰٪، از ۵۰ ویزیت ۸٪ و از ۱۰۰ ویزیت ۵٪. شرکت رایگان کمیسیون
                ندارد.
              </p>
              {!!goal && (
                <>
                  <progress max={goal} value={data.visits} />
                  <p>
                    {fa(data.visits)} ویزیت تکمیل شده است. با {fa(goal - data.visits)} ویزیت دیگر کمیسیون به{' '}
                    {goal === 50 ? '۸' : '۵'}٪ می‌رسد.
                  </p>
                </>
              )}
              {!!data.strikes && (
                <p role="alert">
                  {fa(data.strikes)} لغو غیرموجه در شش ماه اخیر ·{' '}
                  {account?.recheck
                    ? 'نیازمند بررسی مجدد'
                    : account?.blocked_until && Date.parse(account.blocked_until) > Date.now()
                      ? 'محدودیت ثبت تا ' + date(account.blocked_until)
                      : 'اخطار'}
                </p>
              )}
              <div className="wk-line">
                <span className="wk-inline">
                  <Wallet />
                  اعتبار پناه
                </span>
                <strong>{cash(account?.wallet || 0)}</strong>
              </div>
              <div className="wk-line">
                <span className="wk-inline">
                  <Banknote />
                  {account?.iban
                    ? 'IR…' +
                      account.iban.slice(-6) +
                      (account.verified ? ' · تأیید شده' : ' · در انتظار تطبیق هویت')
                    : 'شبا ثبت نشده'}
                </span>
                {control('iban', null, 'ثبت یا تغییر شبا')}
              </div>
              <Terms />
            </section>
          )}
          {admin &&
            (data.accounts || []).map((a) => (
              <section className="wk-panel wk-stack" key={a.person}>
                <h2>{a.name}</h2>
                {a.iban && !a.verified && control('verify', a.person, 'تأیید مالکیت ' + a.iban, a.iban)}
                {a.recheck && control('reinstate', a.person, 'تأیید مجدد صلاحیت')}
              </section>
            ))}
        </>
      )}
      {w &&
        w.order?.status === 'waiting' &&
        !w.cancelled &&
        !w.order.gateway &&
        account?.wallet >= w.order.fee &&
        control('credit', w.id, 'پرداخت از اعتبار پناه · ' + cash(w.order.fee))}
      {w && w.order?.status === 'confirmed' && !w.cancelled && !w.order.withdrawn && (
        <>
          {w.order.gateway === 'zibal' &&
            control(
              'preference',
              w.id,
              data.preference ? 'تغییر مقصد استرداد به زیبال' : 'انتخاب اعتبار داخلی به‌جای استرداد زیبال',
              data.preference ? 'no' : 'yes',
            )}
          {!w.mine &&
            Date.parse(w.starts) > Date.now() &&
            control(
              'leave',
              w.id,
              'انصراف و استرداد ' + cash(Math.round((w.price * data.percent) / 100)),
              String(data.percent),
            )}
          {(data.lessons || []).map((s) => (
            <div key={s.id}>
              <p>
                جلسهٔ {fa(s.num)} · پایان {date(s.ends)}
              </p>
              {Date.parse(s.ends) <= Date.now() &&
                (!s.reported || Date.parse(s.reported) + 172800000 > Date.now()) &&
                !(complaints || []).some((c) => c.sid === s.id) &&
                control('complain', s.id, 'ثبت اعتراض به جلسهٔ ' + fa(s.num))}
            </div>
          ))}
          <Terms />
        </>
      )}

      {list.map((e) => (
        <section className="wk-panel wk-stack" key={e.id}>
          <h2>
            <Link to={base + '/' + e.id}>{e.title}</Link>
          </h2>
          <p>
            {fa(e.registrations)} ثبت‌نام · حدنصاب {fa(e.minimum)} نفر · {fa(e.lessons)} جلسه
          </p>
          {e.cancelled && <p role="alert">لغو شده · {reasons[e.reason]}</p>}
          <div className="wk-line">
            فروش <b>{cash(e.sales)}</b>
          </div>
          <div className="wk-line">
            استرداد شهریه <b>{cash(e.refunds)}</b>
          </div>
          <div className="wk-line">
            کمیسیون {fa(e.rate)}٪ <b>{cash(e.commission)}</b>
          </div>
          <div className="wk-line">
            سهم مدرس <b>{cash(e.net)}</b>
          </div>
          <div className="wk-line">
            هزینهٔ اولیه تبلیغات <b>{cash(adTotal(e.ads))}</b>
          </div>
          <div className="wk-line">
            خالص پس از ثبت و تبلیغات <b>{cash(e.net - e.costs)}</b>
          </div>
          {dues
            .filter((s) => s.event_id === e.id && (!e.cancelled || s.earned > 0))
            .map((s) => (
              <div className="wk-stack wk-total" key={s.id}>
                <div className="wk-line">
                  <b>جلسهٔ {fa(s.num)}</b>
                  <span>{cash(s.earned)}</span>
                </div>
                <small>
                  پایان {date(s.ends)} · {state(s)}
                </small>
                {s.reported && !s.approved && (
                  <small>
                    پایان مهلت اعتراض {date(new Date(Date.parse(s.reported) + 172800000).toISOString())}
                  </small>
                )}
                {s.requested && (
                  <p>
                    {s.paid
                      ? 'واریز ' + date(s.paid) + ' · رسید ' + s.reference
                      : 'مهلت واریز ' + date(s.due, { dateStyle: 'long' })}{' '}
                    · <bdi>{s.iban}</bdi>
                  </p>
                )}
                {!admin &&
                  !s.reported &&
                  Date.parse(s.ends) <= Date.now() &&
                  control('report', s.id, 'اعلام پایان جلسهٔ ' + fa(s.num))}
                {admin &&
                  s.reported &&
                  !s.approved &&
                  !s.disputed &&
                  Date.parse(s.reported) + 172800000 <= Date.now() &&
                  control('approve', s.id, 'تأیید برگزاری جلسهٔ ' + fa(s.num))}
                {!admin &&
                  s.approved &&
                  !s.requested &&
                  s.earned > 0 &&
                  (account?.verified ? (
                    control('withdraw', s.id, 'درخواست برداشت ' + cash(s.earned))
                  ) : (
                    <Link to={base + '/finance'}>برای برداشت، شبای تأییدشده لازم است.</Link>
                  ))}
                {admin &&
                  s.requested &&
                  !s.paid &&
                  control('paid', s.id, 'ثبت رسید واریز ' + cash(s.amount), '', s.amount)}
              </div>
            ))}
          {!e.cancelled && (
            <details>
              <summary>مدیریت برگزاری و لغو</summary>
              <div className="wk-stack">
                {admin &&
                  keys<Ads>(e.ads).map(
                    (k) =>
                      (e.delivered[k] || 0) < e.ads[k] &&
                      control(
                        'deliver',
                        e.id,
                        'ثبت اجرای یک واحد ' +
                          channels[k][0] +
                          ' · ' +
                          fa(e.delivered[k] || 0) +
                          ' از ' +
                          fa(e.ads[k]),
                        k,
                      ),
                  )}
                {admin && control('change', e.id, 'اعلام تغییر زمان یا مدرس و امکان انصراف کامل')}
                {[
                  'teacher',
                  'minimum',
                  ...(admin ? ['absent', 'emergency', 'technical', 'platform', 'remaining', 'change'] : []),
                ].map((k) => control('cancel', e.id, 'لغو کارگاه · ' + reasons[k], k))}
              </div>
            </details>
          )}
          {admin &&
            ['teacher', 'absent'].includes(e.reason) &&
            control('excuse', e.id, 'تأیید اضطرار و رفع جریمه')}
        </section>
      ))}
      {(complaints || [])
        .filter((c) => !w || dues.concat(data.lessons || []).some((s) => s.id === c.sid))
        .map((c) => (
          <div key={c.id} className="wk-panel wk-stack">
            <h2>اعتراض · {dues.find((s) => s.id === c.sid)?.title}</h2>
            <p>{c.reason}</p>
            {c.resolution || (admin ? control('resolve', c.id, 'ثبت نتیجهٔ رسیدگی') : 'در حال بررسی')}
          </div>
        ))}
      {returns.length > 0 && <h2>سوابق بازپرداخت</h2>}
      {returns.map((r) => (
        <div key={r.id} className="wk-panel wk-stack">
          <strong>
            {r.title} · {cash(r.amount)}
          </strong>
          <p>
            {date(r.created)} · {reasons[r.reason]} · {gateway[r.destination]} ·{' '}
            {r.processed ? 'انجام شد ' + date(r.processed) : 'در صف استرداد'}
          </p>
          {r.reference && <p>رسید {r.reference}</p>}
          {admin && !r.processed && (
            <>
              <p>
                شناسه پرداخت {r.receipt} · درخواست {r.id}
              </p>
              {control('refund_paid', r.id, 'ثبت رسید بازپرداخت ' + cash(r.amount), '', r.amount)}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
