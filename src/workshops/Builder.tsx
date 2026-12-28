import { Terms } from './Finance';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, Clock3, ArrowLeft, Minus, Plus, FileCheck2 } from 'lucide-react';
import {
  adTotal,
  Ads,
  base,
  Channel,
  channels,
  date,
  digits,
  download,
  fa,
  Field,
  Home,
  keys,
  labels,
  money,
  Queue,
  rpc,
  upload,
  useAction,
} from './model';

export function Application({ uid, home }: { uid: string; home: Home }) {
  const { run, error, busy } = useAction();
  const [submitted, setSubmitted] = useState(false);
  if (home.application === 'pending' || submitted)
    return (
      <section className="wk-panel wk-stack">
        <Clock3 />
        <h1>مدارک شما در حال بررسی است</h1>
        <p>پس از تأیید پناه می‌توانید از همین صفحه کارگاه ثبت کنید.</p>
        <Link className="wk-btn" to={base}>
          مشاهدهٔ کارگاه‌ها
        </Link>
      </section>
    );
  return (
    <form
      className="wk-panel wk-stack"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void run(async () => {
          const [identity_file, degree_file] = await Promise.all(
            ['identity', 'diploma'].map((k) => upload(uid, f.get(k) as File)),
          );
          await rpc('apply', {
            full_name: f.get('name'),
            license_no: f.get('license'),
            education: f.get('degree'),
            identity_file,
            degree_file,
          });
          setSubmitted(true);
        });
      }}
    >
      <h1>تأیید هویت مدرس</h1>
      {home.application === 'rejected' && (
        <p role="alert">درخواست قبلی تأیید نشد. مدارک را بررسی و دوباره ارسال کنید.</p>
      )}
      <p>
        اگر درمانگر پناه هستید با حساب فعال درمانگری خود وارد شوید. سایر مدرسان باید پیش از ثبت کارگاه
        مدارکشان را برای بررسی پناه بفرستند.
      </p>
      <div className="wk-grid">
        <label>
          نام و نام خانوادگی
          <input name="name" required minLength={3} maxLength={100} />
        </label>
        <label>
          شمارهٔ نظام روان‌شناسی یا پروانه
          <input name="license" required minLength={2} maxLength={50} />
        </label>
      </div>
      <label>
        مدرک، رشته و دانشگاه
        <input name="degree" required minLength={3} maxLength={200} />
      </label>
      <p>
        هر فایل حداکثر ۵ مگابایت، با فرمت PDF، JPG یا PNG. مدارک فقط برای بررسی پناه استفاده می‌شوند. نام
        تأییدشدهٔ شما در صفحهٔ کارگاه نمایش داده می‌شود.
      </p>
      <div className="wk-grid">
        <label>
          مدرک هویتی
          <input type="file" name="identity" accept="image/jpeg,image/png,application/pdf" required />
        </label>
        <label>
          مدرک تحصیلی
          <input type="file" name="diploma" accept="image/jpeg,image/png,application/pdf" required />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="wk-btn solid" disabled={busy}>
        <FileCheck2 /> {busy ? 'در حال ارسال…' : 'ارسال برای بررسی'}
      </button>
    </form>
  );
}

export function AdList({ ads }: { ads: Ads }) {
  return (
    <>
      {keys(ads).map((k) => (
        <div key={k} className="wk-line">
          <span>
            {channels[k][0]} {k !== 'banner' && ' · ' + fa(ads[k]) + ' روز'}
          </span>
          <b>{money(channels[k][1] * ads[k])}</b>
        </div>
      ))}
    </>
  );
}
function Promotions({ ads, setAds }: { ads: Ads; setAds: (ads: Ads) => void }) {
  function update(k: Channel, n: number) {
    const next = { ...ads };
    if (n) next[k] = n;
    else delete next[k];
    setAds(next);
  }
  return (
    <div className="wk-stack">
      <h2>تبلیغات اختیاری</h2>
      <p>ساخت بنر یک‌بار محاسبه می‌شود. برای هر رسانه تعداد دوره‌های ۲۴ ساعته را انتخاب کنید.</p>
      {keys(channels).map((k) => {
        const [name, price] = channels[k];
        const n = ads[k] || 0;
        return (
          <div className="wk-line wk-ad" key={k}>
            <label className="wk-check">
              <input type="checkbox" checked={!!n} onChange={() => update(k, n ? 0 : 1)} />
              <span>
                {name}
                <small>
                  {money(price)} {k !== 'banner' && ' / ۲۴ ساعت'}
                </small>
              </span>
            </label>
            {!!n && k !== 'banner' && (
              <span className="wk-step">
                <button
                  type="button"
                  aria-label={'افزایش روز ' + name}
                  disabled={n === 30}
                  onClick={() => update(k, n + 1)}
                >
                  <Plus />
                </button>
                {fa(n)} روز
                <button type="button" aria-label={'کاهش روز ' + name} onClick={() => update(k, n - 1)}>
                  <Minus />
                </button>
              </span>
            )}
          </div>
        );
      })}
      <div className="wk-line">
        <span>استوری تلگرام</span>
        <span className="wk-tag">به‌زودی</span>
      </div>
    </div>
  );
}

export function Builder({ home }: { home: Home }) {
  const navigate = useNavigate();
  const [requestId] = useState(() => crypto.randomUUID());
  const [visits, setVisits] = useState(home.balance >= 5);
  const [online, setOnline] = useState(true);
  const [ads, setAds] = useState<Ads>({});
  const [start, setStart] = useState('');
  const [price, setPrice] = useState('0');
  const { busy, run, error } = useAction();
  const fee = visits ? 0 : 200000;
  const total = fee + adTotal(ads);
  const time = start && new Date(start + ':00+03:30');
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void run(async () => {
      if (!time || !Number.isFinite(+time) || +time <= Date.now()) throw Error('invalid_event');
      if (Number(f.get('minimum')) > Number(f.get('capacity'))) throw Error('minimum_invalid');
      if (Number(price) > 200000000) throw Error('price_limit');
      const draft = {
        title: f.get('title'),
        description: f.get('description'),
        starts: time.toISOString(),
        price: Number(price),
        lessons: Number(f.get('lessons')),
        minimum: Number(f.get('minimum')),
        minutes: Number(f.get('minutes')),
        capacity: Number(f.get('capacity')),
        online,
        location: f.get('location'),
        fields: ['full_name', ...f.getAll('fields')],
        ads,
        method: visits ? 'visits' : 'paid',
      };
      const wid = await rpc<string>('create', { request_id: requestId, draft, quoted: total });
      navigate(base + '/' + wid, { replace: true });
    });
  }
  return (
    <form className="wk-split" onSubmit={submit}>
      <div className="wk-stack">
        <section className="wk-panel wk-stack">
          <h1>ثبت کارگاه آموزشی</h1>
          <span className="wk-inline">
            <BadgeCheck />
            {home.teacher} · مدرس تأییدشده
          </span>
          <label>
            عنوان کارگاه
            <input
              name="title"
              placeholder="مثلاً مهارت‌های گفت‌وگو در خانواده"
              required
              minLength={3}
              maxLength={120}
            />
          </label>
          <label>
            معرفی و سرفصل‌ها
            <textarea
              rows={4}
              name="description"
              placeholder="مخاطب این کارگاه کیست و چه مهارت‌هایی یاد می‌گیرد؟"
              required
              minLength={10}
              maxLength={3000}
            />
          </label>
          <div className="wk-grid">
            <label>
              زمان شروع به وقت تهران (میلادی)
              <input
                type="datetime-local"
                dir="ltr"
                name="starts"
                required
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
              {time && Number.isFinite(+time) && <small>{date(time.toISOString())}</small>}
            </label>
            <label>
              مدت به دقیقه
              <input name="minutes" type="number" defaultValue="90" min="15" max="1440" required />
            </label>
            <label>
              تعداد جلسات هفتگی
              <input name="lessons" type="number" defaultValue="1" min="1" max="52" required />
            </label>
            <label>
              حدنصاب ثبت‌نام
              <input name="minimum" type="number" defaultValue="1" min="1" max="1000" required />
            </label>
            <label>
              ظرفیت به نفر
              <input name="capacity" type="number" defaultValue="20" required min="1" max="1000" />
            </label>
            <label>
              شهریهٔ هر نفر به تومان
              <input
                name="price"
                inputMode="numeric"
                pattern="[0-9]+"
                required
                value={price}
                onChange={(e) => setPrice(digits(e.target.value))}
              />
              <small>{money(Number(price))} · برای کارگاه رایگان صفر وارد کنید.</small>
            </label>
          </div>
          <div className="wk-actions">
            {[true, false].map((flag) => (
              <label key={String(flag)} className="wk-check">
                <input type="radio" name="mode" checked={online === flag} onChange={() => setOnline(flag)} />
                {flag ? 'آنلاین' : 'حضوری'}
              </label>
            ))}
          </div>
          <label>
            {online ? 'لینک ورود به کلاس' : 'نشانی دقیق محل برگزاری'}
            <input
              key={String(online)}
              type={online ? 'url' : 'text'}
              dir={online ? 'ltr' : 'rtl'}
              name="location"
              placeholder={online ? 'https://…' : 'شهر، خیابان و پلاک'}
              minLength={5}
              maxLength={500}
              required
            />
            <small>
              فقط پس از ثبت‌نام قطعی در اختیار شرکت‌کنندگان قرار می‌گیرد. برای کارگاه حضوری شهر را در معرفی هم
              بنویسید.
            </small>
          </label>
        </section>
        <section className="wk-panel wk-stack">
          <h2>اطلاعات موردنیاز از شرکت‌کنندگان</h2>
          <p>
            فقط موارد ضروری را انتخاب کنید. شرکت‌کننده باید این اطلاعات را در حساب پناه تکمیل و اشتراک آن‌ها
            را تأیید کند.
          </p>
          <div className="wk-actions">
            {keys(labels).map((field: Field) => (
              <label className="wk-check" key={field}>
                <input
                  type="checkbox"
                  name="fields"
                  value={field}
                  disabled={field === 'full_name'}
                  defaultChecked={field === 'full_name'}
                />
                {labels[field]}
              </label>
            ))}
          </div>
        </section>
        <section className="wk-panel wk-stack">
          <h2>روش ثبت کارگاه</h2>
          <p>
            {fa(home.balance)} ویزیت قابل استفاده دارید. هر پنج ویزیت برگزارشده، هزینهٔ ثبت یک کارگاه را پوشش
            می‌دهد.
          </p>
          <label className="wk-check">
            <input
              name="payment"
              type="radio"
              checked={visits}
              disabled={home.balance < 5}
              onChange={() => setVisits(true)}
            />
            استفاده از ۵ ویزیت
          </label>
          <label className="wk-check">
            <input name="payment" type="radio" checked={!visits} onChange={() => setVisits(false)} />
            پرداخت {money(200000)}
          </label>
        </section>
        <section className="wk-panel">
          <Promotions ads={ads} setAds={setAds} />
        </section>
      </div>
      <aside className="wk-panel wk-stack wk-summary">
        <h2>صورتحساب مدرس</h2>
        <p>
          سهم پناه از شهریهٔ خالص {fa(home.rate)}٪ است. شهریه برای کل دوره است. جلسات هر هفته در همان ساعت
          برگزار می‌شوند.
        </p>
        <Terms />
        <div className="wk-line">
          <span>ثبت کارگاه</span>
          <b>{visits ? '۵ ویزیت' : money(fee)}</b>
        </div>
        <AdList ads={ads} />
        {!adTotal(ads) && (
          <div className="wk-line">
            <span>تبلیغات</span>
            <span>بدون تبلیغ</span>
          </div>
        )}
        <div className="wk-line wk-total" aria-live="polite">
          <span>قابل پرداخت</span>
          <b>{money(total)}</b>
        </div>
        <small>
          {total
            ? 'پس از ثبت، تا ۲۰ دقیقه برای پرداخت با زیبال یا دیجی‌پی فرصت دارید.'
            : 'پس از ثبت، کارگاه برای کاربران نمایش داده می‌شود.'}
        </small>
        {error && <p role="alert">{error}</p>}
        <button className="wk-btn solid" disabled={busy}>
          {busy ? 'در حال ثبت…' : total ? 'ثبت و ادامهٔ پرداخت' : 'ثبت و انتشار کارگاه'}
          <ArrowLeft />
        </button>
      </aside>
    </form>
  );
}

export function Review({ queue, refresh }: { queue: Queue; refresh: () => void }) {
  const { run, busy, error } = useAction();
  return (
    <div className="wk-stack">
      <h1>بررسی مدارک و سفارش‌های تبلیغ</h1>
      {error && <p role="alert">{error}</p>}
      {!queue.applications.length && !queue.campaigns.length && <p>درخواست تازه‌ای وجود ندارد.</p>}
      {queue.applications.map((a) => (
        <section className="wk-panel wk-stack" key={a.user_id}>
          <h2>{a.name}</h2>
          <p>
            {a.degree} · شمارهٔ پروانه {a.license}
          </p>
          <div className="wk-actions">
            {[a.identity_path, a.degree_path].map((path, i) => (
              <button className="wk-btn" key={path} disabled={busy} onClick={() => run(() => download(path))}>
                دریافت مدرک {i ? 'تحصیلی' : 'هویتی'}
              </button>
            ))}
          </div>
          <div className="wk-actions">
            {[true, false].map((approve) => (
              <button
                key={String(approve)}
                className="wk-btn"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await rpc('review', { applicant: a.user_id, submitted: a.submitted_at, approve });
                    refresh();
                  })
                }
              >
                {approve ? 'تأیید مدرس' : 'رد درخواست'}
              </button>
            ))}
          </div>
        </section>
      ))}
      {queue.campaigns.map((w) => (
        <section className="wk-panel wk-stack" key={w.id}>
          <h2>
            <Link to={base + '/' + w.id}>{w.title}</Link>
          </h2>
          <p>
            {w.name} · {date(w.starts)}
          </p>
          <AdList ads={w.ads} />
          <button
            className="wk-btn"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await rpc('fulfill', { wid: w.id });
                refresh();
              })
            }
          >
            ثبت انجام تبلیغات
          </button>
        </section>
      ))}
    </div>
  );
}
