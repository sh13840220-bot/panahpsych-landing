import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  Clock3,
  Coins,
  FileQuestion,
  FolderOpen,
  GraduationCap,
  HeartHandshake,
  Leaf,
  ListFilter,
  MessagesSquare,
  MoonStar,
  Plus,
  Search,
  Sprout,
  UsersRound,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  base,
  demo,
  duration,
  fa,
  fetchSurveyHome,
  getCachedSurveyHome,
  Home,
  invalidateSurveyHomeCache,
  login,
  Rates,
  role,
  Survey,
  topics,
} from './model';
import { SurveyDetails } from './SurveyDetails';
import art from './study.svg';
import './surveys.css';

const loadBuilder = () => import('./Builder').then((m) => ({ default: m.Builder }));
const Builder = lazy(loadBuilder);
const prefetchBuilder = () => { void loadBuilder(); };

const icons = {
  sleep: MoonStar,
  education: GraduationCap,
  relationships: MessagesSquare,
  health: Sprout,
  work: BriefcaseBusiness,
  lifestyle: Leaf,
  other: BookOpen,
};
function PriceCalculator({ rates }: { rates: Rates }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [count, setCount] = useState(10);
  const [target, setTarget] = useState(100);
  const price = count * target * rates.unit_toman;
  return (
    <>
      <button className="sv-btn" onClick={() => dialog.current?.showModal()}>
        <Calculator />
        محاسبه هزینه
      </button>
      <dialog ref={dialog} aria-labelledby="calc-title">
        <div className="sv-panel">
          <div className="sv-row">
            <h2 id="calc-title">محاسبه هزینهٔ انتشار</h2>
            <button onClick={() => dialog.current.close()} aria-label="بستن">
              <X />
            </button>
          </div>
          <p>برای هر سؤال به ازای هر نفر {fa(rates.unit_toman)} تومان</p>
          <div className="sv-fields">
            <label>
              تعداد سؤال
              <input
                type="number"
                min={1}
                max={100}
                value={count || ''}
                onChange={(e) => setCount(Number(e.target.value))}
              />
            </label>
            <label>
              تعداد پاسخ‌دهندگان
              <input
                type="number"
                min={1}
                max={10000}
                value={target || ''}
                onChange={(e) => setTarget(Number(e.target.value))}
              />
            </label>
          </div>
          <strong className="sv-price" aria-live="polite">
            {count >= 1 &&
            count <= 100 &&
            target >= 1 &&
            target <= 10000 &&
            Number.isInteger(count) &&
            Number.isInteger(target) &&
            price <= 200000000
              ? 'هزینهٔ کل ' + fa(price) + ' تومان'
              : '۱ تا ۱۰۰ سؤال و ۱ تا ۱۰٬۰۰۰ نفر، حداکثر ۲۰۰ میلیون تومان'}
          </strong>
          <Link className="sv-btn solid" to={base + '/new'}>
            <Plus />
            ساخت پرسشنامه
          </Link>
        </div>
      </dialog>
    </>
  );
}

function Card({ s }: { s: Survey; key?: string }) {
  const Icon = icons[s.category];
  return (
    <Link to={base + '/' + s.id} className="sv-card">
      <div className="sv-row">
        <span className={'sv-topic ' + s.category}>
          <Icon size={26} strokeWidth={1.8} />
        </span>
        {s.mine ? (
          <span className="sv-chip">
            {!s.published_at ? 'در انتظار پرداخت' : s.received >= s.target ? 'تکمیل شده' : 'منتشر شده'}
          </span>
        ) : (
          <span className="sv-coin">
            <Coins size={18} />
            {fa(s.reward)} پناه‌کوین
          </span>
        )}
      </div>
      <h3>{s.title}</h3>
      <p>{s.description || topics[s.category]}</p>
      <div className="sv-meta">
        <span>
          <FileQuestion />
          {fa(s.count)} سؤال
        </span>
        <span>
          <Clock3 />
          {fa(duration(s))} دقیقه
        </span>
        <span>
          <UsersRound />
          {fa(s.target - s.received)} جای خالی
        </span>
      </div>
      <div className="sv-row sv-go">
        {s.mine
          ? s.published_at
            ? 'نتایج و لینک اشتراک‌گذاری'
            : 'ادامهٔ پرداخت'
          : s.answered
            ? 'شرکت کرده‌اید'
            : 'شرکت در پرسشنامه'}
        <ArrowLeft size={19} />
      </div>
    </Link>
  );
}
function Catalog({ surveys, mine }: { surveys: Survey[]; mine: boolean }) {
  const [term, setTerm] = useState('');
  const [topic, setTopic] = useState('');
  const [sort, setSort] = useState('new');
  const normalize = (s: string) =>
    s.toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\s‌]/g, '');
  const list = surveys
    .filter(
      (s) =>
        s.mine === mine &&
        (mine || !s.answered) &&
        (!topic || topic === s.category) &&
        normalize(s.title + s.description).includes(normalize(term)),
    )
    .sort((a, b) => (sort === 'coins' ? b.reward - a.reward : sort === 'time' ? a.count - b.count : 0));
  return (
    <>
      <div className="sv-tools">
        <label className="sv-filter sv-search">
          <Search />
          <input
            type="search"
            aria-label="جست‌وجو در پرسشنامه‌ها"
            placeholder="جست‌وجو در پرسشنامه‌ها..."
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </label>
        <label className="sv-filter">
          <ListFilter />
          <select value={topic} aria-label="موضوع پرسشنامه" onChange={(e) => setTopic(e.target.value)}>
            <option value="">همه موضوعات</option>
            {Object.entries(topics).map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
        <label className="sv-filter">
          <ArrowDownWideNarrow />
          <select value={sort} aria-label="ترتیب نمایش" onChange={(e) => setSort(e.target.value)}>
            <option value="new">جدیدترین</option>
            <option value="time">کوتاه‌ترین</option>
            <option value="coins">بیشترین امتیاز</option>
          </select>
          <ChevronDown />
        </label>
      </div>
      {list.length ? (
        <div className="sv-grid">
          {list.map((s) => (
            <Card s={s} key={s.id} />
          ))}
        </div>
      ) : (
        <div className="sv-panel sv-empty">
          <ClipboardList size={36} />
          {term || topic ? (
            <>
              <h2>پرسشنامه‌ای با این مشخصات پیدا نشد</h2>
              <button
                className="sv-link"
                onClick={() => {
                  setTopic('');
                  setTerm('');
                }}
              >
                پاک کردن فیلترها
              </button>
            </>
          ) : mine ? (
            <>
              <h2>هنوز پرسشنامه‌ای نساخته‌اید</h2>
              <Link className="sv-btn solid" to={base + '/new'}>
                <Plus />
                ساخت اولین پرسشنامه
              </Link>
            </>
          ) : (
            <h2>فعلاً پرسشنامهٔ جدیدی برای شرکت وجود ندارد.</h2>
          )}
        </div>
      )}
    </>
  );
}

function Club({ home }: { home: Home }) {
  const { balance, rates, history } = home;
  return (
    <section className="sv-panel">
      <div className="sv-row">
        <h1>باشگاه کاربران</h1>
        <HeartHandshake size={35} />
      </div>
      <div className="sv-price">
        <h2>
          <Coins style={{ display: 'inline' }} /> {fa(balance)} پناه‌کوین
        </h2>
        <p>
          با هر {fa(rates.discount_coins)} پناه‌کوین، {fa(rates.discount_toman)} تومان از هزینهٔ یک نوبت
          مشاوره کم می‌شود. در مرحلهٔ بررسی و پرداخت نوبت، گزینهٔ تخفیف را انتخاب کنید.
        </p>
        <progress max={rates.discount_coins} value={Math.min(balance, rates.discount_coins)} />
        {balance < rates.discount_coins ? (
          <strong>{fa(rates.discount_coins - balance)} پناه‌کوین تا تخفیف بعدی</strong>
        ) : demo ? (
          <strong>تخفیف آماده است. رزرو واقعی در پیش‌نمایش غیرفعال است.</strong>
        ) : (
          <Link className="sv-btn solid" to="/booking">
            رزرو نوبت مشاوره
            <ArrowLeft />
          </Link>
        )}
      </div>
      <h2>تاریخچهٔ امتیازها</h2>
      {!history.length && <p>با تکمیل اولین پرسشنامه، امتیازتان اینجا ثبت می‌شود.</p>}
      {history.map((item, i) => (
        <div className="sv-row sv-review" key={i}>
          <div>
            <strong>{item.title}</strong>
            <p>{new Date(item.at).toLocaleDateString('fa-IR')}</p>
          </div>
          <strong dir="ltr">
            {item.coins > 0 ? '+' : ''}
            {fa(item.coins)}
          </strong>
        </div>
      ))}
      <Link className="sv-link" to={base}>
        شرکت در پژوهش‌ها
        <ArrowLeft />
      </Link>
    </section>
  );
}

export default function Surveys() {
  const { user, loading } = useAuth();
  const { section = '' } = useParams();
  const { pathname, search } = useLocation();
  const userId = demo ? 'demo' : (user?.id ?? null);
  return (
    <main className="sv" dir="rtl">
      <SurveyPage
        key={userId ?? 'guest'}
        userId={userId}
        section={section}
        path={pathname + search}
        member={demo || !!user}
        loading={!demo && loading}
      />
      {demo && (
        <div className="sv-demo">
          <span>پیش‌نمایش محلی با داده و پرداخت آزمایشی</span>
          <button
            onClick={() => {
              sessionStorage.setItem('survey-role', role === 'participant' ? 'researcher' : 'participant');
              window.location.reload();
            }}
          >
            تغییر به حساب {role === 'participant' ? 'پژوهشگر' : 'شرکت‌کننده'}
          </button>
        </div>
      )}
    </main>
  );
}

function SurveyPage({
  userId,
  section,
  path,
  member,
  loading,
}: {
  key?: string;
  userId: string | null;
  section: string;
  path: string;
  member: boolean;
  loading: boolean;
}) {
  const mine = section === 'mine';
  const sid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(section) ? section : null;
  const [home, setHome] = useState<Home | undefined>(
    () => getCachedSurveyHome(sid, userId) ?? getCachedSurveyHome(null, userId),
  );
  const [failed, setFailed] = useState(false);
  const [sidPending, setSidPending] = useState(() => Boolean(sid && !home?.surveys.some((s) => s.id === sid)));

  const refreshHome = useCallback(
    async (targetSid: string | null, force = false) => {
      try {
        const data = await fetchSurveyHome(targetSid, userId, force);
        setHome(data);
        setFailed(false);
        setSidPending(false);
      } catch {
        setSidPending(false);
        setHome((prev) => {
          if (!prev) setFailed(true);
          return prev;
        });
      }
    },
    [userId],
  );

  useEffect(() => {
    if (loading) return;
    let active = true;
    const needsSpecificSid = Boolean(sid && !home?.surveys.some((item) => item.id === sid));
    if (needsSpecificSid) setSidPending(true);
    fetchSurveyHome(sid, userId, false)
      .then((data) => {
        if (!active) return;
        setHome(data);
        setFailed(false);
        setSidPending(false);
      })
      .catch(() => {
        if (!active) return;
        setSidPending(false);
        setHome((prev) => {
          if (!prev) setFailed(true);
          return prev;
        });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, sid, userId]);

  const handleMutated = useCallback(() => {
    invalidateSurveyHomeCache();
    void refreshHome(sid, true);
  }, [refreshHome, sid]);

  const back = (
    <Link to={base} className="sv-link sv-back">
      <ArrowRight />
      پرسشنامه‌های دانشجویی
    </Link>
  );
  if (!member && !loading && ['new', 'club', 'mine'].includes(section))
    return (
      <>
        {back}
        <section className="sv-panel sv-empty">
          <h2>برای ادامه وارد حساب پناه شوید</h2>
          <Link className="sv-btn solid" to={login(path)}>
            ورود یا ثبت‌نام
          </Link>
        </section>
      </>
    );
  if (failed)
    return (
      <div className="sv-panel sv-empty" role="alert">
        دریافت پرسشنامه‌ها ممکن نشد.
        <button className="sv-btn" onClick={() => void refreshHome(sid, true)}>
          تلاش دوباره
        </button>
      </div>
    );
  if (!home || (sid && sidPending && !home.surveys.some((item) => item.id === sid)))
    return <p role="status">در حال دریافت پرسشنامه‌ها…</p>;
  if (section === 'new')
    return (
      <>
        {back}
        <Suspense fallback={<p role="status">در حال بارگذاری فرم ساخت پرسشنامه…</p>}>
          <Builder rates={home.rates} />
        </Suspense>
      </>
    );
  if (section === 'club')
    return (
      <>
        {back}
        <Club home={home} />
      </>
    );
  if (section && !mine) {
    const s = home.surveys.find((item) => item.id === sid);
    return (
      <>
        {back}
        {s ? (
          <SurveyDetails key={s.id} s={s} member={member} onSubmitted={handleMutated} />
        ) : (
          <div className="sv-panel sv-empty">
            این پرسشنامه در دسترس نیست.
            {!member && (
              <Link className="sv-btn" to={login(path)}>
                ورود به حساب
              </Link>
            )}
          </div>
        )}
      </>
    );
  }
  return (
    <>
      <section className="sv-hero">
        <img src={art} alt="" />
        <div>
          <h1>پرسشنامه‌های دانشجویی</h1>
          <p>
            برای پژوهش خود از کاربران پناه پاسخ بگیرید یا رایگان در پرسشنامه‌ها شرکت کنید و پناه‌کوین بگیرید.
          </p>
          <div className="sv-actions">
            <Link
              className="sv-btn solid"
              to={base + '/new'}
              onMouseEnter={prefetchBuilder}
              onFocus={prefetchBuilder}
            >
              <Plus />
              ساخت پرسشنامه
            </Link>
            <PriceCalculator rates={home.rates} />
          </div>
        </div>
      </section>
      <nav className="sv-tabs" aria-label="بخش‌های پرسشنامه">
        <NavLink to={base} end>
          <ClipboardList />
          پرسشنامه‌های فعال
        </NavLink>
        <NavLink to={base + '/mine'}>
          <FolderOpen />
          پرسشنامه‌های من
        </NavLink>
        <Link className="sv-club" to={base + '/club'}>
          <Coins />
          {member ? fa(home.balance) + ' پناه‌کوین' : 'باشگاه کاربران'}
          <ChevronLeft />
        </Link>
      </nav>
      <Catalog surveys={home.surveys} mine={mine} />
    </>
  );
}
