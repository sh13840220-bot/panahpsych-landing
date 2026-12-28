import { Finance } from './Finance';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  FolderOpen,
  Clock3,
  Plus,
  Users,
  Search,
  Video,
  MapPin,
  GraduationCap,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { channels, keys, base, date, demo, fa, Home, money, Queue, role, rpc, Workshop } from './model';
import { AdList, Application, Builder, Review } from './Builder';
import { Details, Login } from './Details';
import art from './class.svg';
import './workshops.css';

function Card({ w }: { w: Workshop; key?: string }) {
  const badge = w.cancelled
    ? 'لغو شده'
    : w.order?.withdrawn
      ? 'انصراف'
      : w.order?.status === 'confirmed'
        ? w.mine
          ? 'منتشر شده'
          : 'ثبت‌نام شده'
        : w.order?.status === 'manual'
          ? 'نیاز به پیگیری'
          : w.order?.status === 'expired'
            ? 'منقضی شده'
            : w.order
              ? 'در انتظار پرداخت'
              : !w.available
                ? 'تکمیل ظرفیت'
                : null;
  return (
    <Link to={base + '/' + w.id} className="wk-panel wk-card">
      <div className="wk-line">
        <span className="wk-inline">
          {w.online ? <Video /> : <MapPin />}
          {w.online ? 'آنلاین' : 'حضوری'}
        </span>
        {badge && <span className="wk-tag">{badge}</span>}
      </div>
      <h3>{w.title}</h3>
      <p>{w.name}</p>
      <div className="wk-meta">
        <span className="wk-inline">
          <CalendarDays />
          {date(w.starts, { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
        <span className="wk-inline">
          <Clock3 />
          {fa(w.minutes)} دقیقه
        </span>
        <span className="wk-inline">
          <Users />
          {fa(w.available)} جای خالی
        </span>
      </div>
      <div className="wk-line wk-total">
        <strong>{money(w.price)}</strong>
        <span className="wk-inline">
          {w.mine ? 'مدیریت' : 'جزئیات'} <ArrowLeft />
        </span>
      </div>
    </Link>
  );
}
function Catalog({ home, mine, member }: { home: Home; mine: boolean; member: boolean }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const events = home.events.filter(
    (w) =>
      (mine ? w.mine || !!w.order : !w.cancelled && w.published && Date.parse(w.starts) > Date.now()) &&
      (filter === 'all' ||
        (filter === 'online' && w.online) ||
        (filter === 'local' && !w.online) ||
        (filter === 'free' && !w.price)) &&
      (w.title + ' ' + w.name).includes(query.trim()),
  );
  return (
    <>
      <section className="wk-hero">
        <div>
          <span className="wk-inline">
            <GraduationCap /> آموزش روان‌شناسی
          </span>
          <h1>کارگاه‌های پناه</h1>
          <p>
            کارگاه خود را برگزار کنید و ثبت‌نام‌ها را در پناه مدیریت کنید. برای ثبت هر کارگاه از ۵ ویزیت
            برگزارشده استفاده کنید یا ۲۰۰ هزار تومان بپردازید.
          </p>
          <div className="wk-actions">
            <Link className="wk-btn solid" to={base + '/new'}>
              <Plus /> ثبت کارگاه
            </Link>
            <Link className="wk-btn" to={base + '/rates'}>
              تعرفه‌های تبلیغات
            </Link>
          </div>
        </div>
        <img src={art} alt="" />
      </section>
      <nav className="wk-tabs" aria-label="کارگاه‌ها">
        <NavLink end to={base}>
          <CalendarDays /> کارگاه‌های پیش رو
        </NavLink>
        <NavLink to={base + '/mine'}>
          <FolderOpen /> کارگاه‌های من
        </NavLink>
        {member && <NavLink to={base + '/finance'}>امور مالی و تسویه</NavLink>}
        {home.admin && <Link to={base + '/operations'}>مدیریت مالی</Link>}
        {home.admin && <Link to={base + '/admin'}>مدیریت درخواست‌ها</Link>}
      </nav>
      {mine && new URLSearchParams(location.search).get('payment') === 'unknown' && (
        <p role="alert">
          نتیجهٔ پرداخت مشخص نیست. در صورت کسر وجه، پیش از پرداخت مجدد با پشتیبانی پناه تماس بگیرید.
        </p>
      )}
      {mine && !member ? (
        <section className="wk-panel wk-stack">
          <p>برای مشاهدهٔ کارگاه‌های خود وارد پناه شوید.</p>
          <Login path={base + '/mine'} />
        </section>
      ) : (
        <>
          <div className="wk-line wk-tools">
            <label>
              <Search />
              <input
                type="search"
                aria-label="جست‌وجو در کارگاه‌ها"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جست‌وجوی عنوان یا نام مدرس"
              />
            </label>
            <div className="wk-filters">
              {[
                ['all', 'همه'],
                ['online', 'آنلاین'],
                ['local', 'حضوری'],
                ['free', 'رایگان'],
              ].map(([key, title]) => (
                <button key={key} aria-pressed={key === filter} onClick={() => setFilter(key)}>
                  {title}
                </button>
              ))}
            </div>
          </div>
          <div className="wk-cards">
            {events.map((w) => (
              <Card w={w} key={w.id} />
            ))}
          </div>
          {!events.length && (
            <div className="wk-panel wk-empty">
              {query || filter !== 'all' ? (
                <>
                  <p>کارگاهی با این مشخصات پیدا نشد.</p>
                  <button
                    className="wk-btn"
                    onClick={() => {
                      setFilter('all');
                      setQuery('');
                    }}
                  >
                    پاک کردن فیلترها
                  </button>
                </>
              ) : (
                <p>
                  {mine
                    ? 'هنوز کارگاهی ثبت نکرده‌اید و در کارگاهی عضو نشده‌اید.'
                    : 'فعلاً کارگاهی برای ثبت‌نام باز نیست.'}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}

function Page({ section, uid }: { section: string; uid: string; key?: string }) {
  const [home, setHome] = useState<Home>();
  const [queue, setQueue] = useState<Queue>();
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => {
    setHome(undefined);
    setFailed(false);
    setVersion((v) => v + 1);
  }, []);
  useEffect(() => {
    let live = true;
    async function load() {
      const wid = /^[0-9a-f-]{36}$/i.test(section) ? section : null;
      const data = await rpc<Home>('home', { wid });
      if (section === 'admin' && data.admin) {
        const q = await rpc<Queue>('admin');
        if (live) setQueue(q);
      }
      if (live) setHome(data);
    }
    load().catch(() => {
      if (live) setFailed(true);
    });
    return () => {
      live = false;
    };
  }, [section, version]);
  if (failed)
    return (
      <div className="wk-panel wk-stack">
        <p role="alert">دریافت اطلاعات کارگاه‌ها ممکن نشد.</p>
        <button className="wk-btn" onClick={refresh}>
          تلاش دوباره
        </button>
      </div>
    );
  if (!home) return <p role="status">در حال دریافت اطلاعات…</p>;
  if (!section || section === 'mine') return <Catalog home={home} mine={!!section} member={!!uid} />;
  const w = home.events.find((e) => e.id === section);
  return (
    <>
      <Link className="wk-inline wk-back" to={base}>
        <ArrowRight />
        همهٔ کارگاه‌ها
      </Link>
      {section === 'finance' || (section === 'operations' && home.admin) ? (
        uid ? (
          <Finance admin={section === 'operations'} refresh={refresh} />
        ) : (
          <Login path={base + '/finance'} />
        )
      ) : section === 'rates' ? (
        <section className="wk-panel wk-stack">
          <h1>تعرفه‌های تبلیغات</h1>
          <p>خرید تبلیغ اختیاری است. به‌جز ساخت بنر، قیمت‌ها برای هر ۲۴ ساعت نمایش هستند.</p>
          <AdList ads={Object.fromEntries(keys(channels).map((k) => [k, 1]))} />
          <div className="wk-line">
            استوری تلگرام <span>به‌زودی</span>
          </div>
          <Link className="wk-btn solid" to={base + '/new'}>
            ثبت کارگاه
          </Link>
        </section>
      ) : section === 'new' ? (
        !uid ? (
          <section className="wk-panel wk-stack">
            <h1>ثبت کارگاه</h1>
            <p>
              با حساب فعال درمانگری پناه وارد شوید. اگر عضو تیم پناه نیستید، با حساب کاربری خود مدارک هویتی و
              تحصیلی‌تان را برای بررسی بفرستید.
            </p>
            <Login path={base + '/new'} />
          </section>
        ) : home.teacher ? (
          <Builder home={home} />
        ) : (
          <Application uid={uid} home={home} />
        )
      ) : section === 'admin' && home.admin && queue ? (
        <Review queue={queue} refresh={refresh} />
      ) : w ? (
        <Details w={w} member={!!uid} refresh={refresh} />
      ) : (
        <section className="wk-panel wk-stack">
          <p>این صفحه در دسترس نیست.</p>
          {!uid && <Login path={base + '/' + section} />}
        </section>
      )}
    </>
  );
}
export default function Workshops() {
  const { section = '' } = useParams();
  const { user, loading } = useAuth();
  const uid = demo ? (role === 'guest' ? '' : role) : user?.id || '';
  return (
    <>
      <main className="wk" dir="rtl">
        {loading && !demo ? (
          <p role="status">در حال بارگذاری…</p>
        ) : !uid && ['new', 'finance', 'admin', 'operations'].includes(section) ? (
          <Login path={base + '/' + section} />
        ) : (
          <Page key={section + ':' + uid} section={section} uid={uid} />
        )}
        {demo && (
          <div className="wk-actions wk-demo">
            محیط آزمایشی · فقط اطلاعات ساختگی
            <select
              aria-label="نقش آزمایشی"
              value={role}
              onChange={(e) => {
                sessionStorage.setItem('workshop-role', e.target.value);
                location.reload();
              }}
            >
              {Object.entries({
                teacher: 'مدرس',
                student: 'شرکت‌کننده',
                applicant: 'متقاضی',
                admin: 'مدیر',
                guest: 'مهمان',
              }).map(([v, n]) => (
                <option key={v} value={v}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
