import React, { useState } from 'react';
import { Link, useLinkClickHandler } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ChevronDown, LayoutGrid } from 'lucide-react';
import { useDisplay } from '../SiteDisplay';
import { HomeHero } from '../components/HomeHero';
import { Reveal } from '../components/Reveal';
import { bindPrefetch } from '../lib/routePrefetch';
import counseling from '../assets/landing/counseling.webp';
import assessment from '../assets/landing/assessment.webp';
import workshop from '../assets/landing/workshop.webp';
import survey from '../assets/landing/survey.webp';
import journal from '../assets/landing/journal.webp';
import collaboration from '../assets/landing/collaboration.webp';
import '../styles/home.css';

const services = {
  booking: {
    title: 'نوبت مشاوره',
    description: 'نوع جلسه، درمانگر و ساعت مناسب خود را انتخاب کنید.',
    action: 'رزرو نوبت',
    image: counseling,
  },
  assessments: {
    title: 'آزمون‌های روان‌شناسی',
    description: 'آزمون‌های شخصیت، اضطراب و خلق را اینجا پیدا کنید.',
    action: 'مشاهدهٔ آزمون‌ها',
    image: assessment,
  },
  workshops: {
    title: 'کارگاه‌های آموزشی',
    description: 'در یک کارگاه شرکت کنید یا کارگاه خودتان را برگزار کنید.',
    action: 'دیدن کارگاه‌ها',
    image: workshop,
  },
  surveys: {
    title: 'پرسشنامه‌های دانشجویی',
    description: 'برای پژوهشتان پرسشنامه بسازید یا به پرسش‌های دیگران پاسخ دهید.',
    action: 'ورود به پرسشنامه‌ها',
    image: survey,
  },
  articles: {
    title: 'مجلهٔ پناه',
    description: 'دربارهٔ سلامت روان، روابط و تجربه‌های روزمره بخوانید.',
    action: 'خواندن مقاله‌ها',
    image: journal,
  },
  collaboration: {
    title: 'همکاری با پناه',
    description: 'شرایط همکاری را بخوانید و برای پیوستن به جمع درمانگران درخواست دهید.',
    action: 'راهنمای همکاری',
    image: collaboration,
  },
};

const shortcuts = {
  ...services,
  'surveys/new': {
    title: 'ساخت پرسشنامه',
    description: 'سؤال‌های پژوهشتان را بنویسید و تعداد پاسخ‌دهندگان را مشخص کنید.',
    action: 'شروع ساخت',
    image: survey,
  },
  'workshops/new': {
    title: 'برگزاری کارگاه',
    description: 'کارگاه خود را ثبت کنید و ثبت‌نام شرکت‌کنندگان را مدیریت کنید.',
    action: 'ثبت کارگاه',
    image: workshop,
  },
  'articles/write': {
    title: 'نوشتن مقاله',
    description: 'دربارهٔ موضوع تخصصی‌تان بنویسید و مقاله را برای بررسی بفرستید.',
    action: 'ورود به ویرایشگر',
    image: journal,
  },
};

type Shortcut = keyof typeof shortcuts;
const audiences: { label: string; links: Shortcut[] }[] = [
  { label: 'همه', links: Object.keys(services) as Shortcut[] },
  { label: 'مراجعان', links: ['booking', 'assessments', 'articles'] },
  { label: 'دانشجویان', links: ['surveys/new', 'workshops', 'articles'] },
  { label: 'درمانگران', links: ['collaboration', 'workshops/new', 'articles/write'] },
  { label: 'اساتید', links: ['workshops/new', 'surveys', 'articles/write'] },
];

const questions = [
  {
    service: 'booking',
    title: 'چطور اولین نوبتم را رزرو کنم؟',
    answer: 'وارد حساب خود شوید یا ثبت‌نام کنید. سپس نوع مشاوره و روز جلسه را مشخص کنید تا بتوانید از بین درمانگران و ساعت‌های آزاد انتخاب کنید.',
    path: '/booking',
    action: 'شروع رزرو',
  },
  {
    service: 'assessments',
    title: 'نتیجهٔ آزمون را کجا ببینم؟',
    answer: 'برای انجام آزمون وارد حساب خود شوید. بعد از پایان آزمون، نتیجه در پنل کاربری شما ذخیره می‌شود و می‌توانید دوباره آن را ببینید.',
    path: '/assessment-results',
    action: 'نتایج آزمون‌های من',
  },
  {
    service: 'surveys',
    title: 'چطور برای پایان‌نامه‌ام پرسشنامه بسازم؟',
    answer: 'در بخش پرسشنامه‌های دانشجویی، تعداد سؤال‌ها و پاسخ‌دهندگان را مشخص کنید. پیش از ساخت پرسشنامه می‌توانید هزینهٔ آن را ببینید.',
    path: '/surveys',
    action: 'دیدن پرسشنامه‌ها و هزینه‌ها',
  },
  {
    service: 'workshops',
    title: 'برای برگزاری کارگاه از کجا شروع کنم؟',
    answer: 'با حساب فعال درمانگری وارد شوید یا مدارکتان را برای بررسی بفرستید. پس از تأیید، می‌توانید کارگاه را ثبت و نام‌نویسی‌ها را در «کارگاه‌های من» پیگیری کنید.',
    path: '/workshops/new',
    action: 'ثبت کارگاه',
  },
];

export function HomePage() {
  const display = useDisplay();
  const [audience, setAudience] = useState(audiences[0]);
  const available = (path: string) => {
    const [key] = path.split('/');
    return display[key === 'articles' ? 'articles-soon' : key] !== 'off';
  };
  const visible = audience.links.filter(available);
  const book = useLinkClickHandler('/booking');
  const assess = useLinkClickHandler('/assessments');

  function explore() {
    const section = document.getElementById('home-services');
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ block: 'start' });
  }

  return (
    <main className="panah-home">
      <div className="home-cover">
        <HomeHero
          title={display.title}
          intro={display.intro}
          booking={{ ...bindPrefetch('/booking'), onClick: book }}
          assessments={{ ...bindPrefetch('/assessments'), onClick: assess }}
          showAssessments={available('assessments')}
        />
        <button type="button" className="home-down" onClick={explore} aria-label="رفتن به خدمات پناه">
          <ArrowDown size={20} aria-hidden="true" />
        </button>
      </div>

      <section id="home-services" className="home-wrap home-services" aria-labelledby="services-title" tabIndex={-1}>
        <div className="home-bar">
          <h2 id="services-title">خدمات پناه</h2>
          <div className="home-audiences" role="group" aria-label="نمایش خدمات بر اساس مخاطب">
            {audiences.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-pressed={item === audience}
                aria-controls="home-links"
                onClick={() => setAudience(item)}
              >
                {!index && <LayoutGrid size={16} aria-hidden="true" />}
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="home-links" id="home-links" aria-live="polite">
          {!visible.length && <p>در حال حاضر خدمتی برای این گروه در دسترس نیست.</p>}
          {visible.map((key, index) => {
            const item = shortcuts[key];
            const path = '/' + key;
            return (
              <Reveal key={key} delay={index % 3 * 0.045}>
                <Link to={path} className={`home-service home-${key.split('/')[0]}`} {...bindPrefetch(path)}>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <span>{item.action} <ArrowLeft size={17} aria-hidden="true" /></span>
                  </div>
                  <div className="home-art">
                    <img src={item.image} alt="" width="320" height="320" loading="lazy" decoding="async" />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <Reveal className="home-wrap">
        <section className="home-faq" aria-labelledby="home-faq-title">
          <h2 id="home-faq-title">پرسش‌های رایج</h2>
          <div>
            {questions.filter((item) => available(item.service)).map((item) => (
              <details key={item.path} name="home-faq">
                <summary>{item.title}<ChevronDown size={19} aria-hidden="true" /></summary>
                <p>{item.answer}</p>
                <Link to={item.path} {...bindPrefetch(item.path)}>
                  {item.action} <ArrowLeft size={16} aria-hidden="true" />
                </Link>
              </details>
            ))}
          </div>
        </section>
      </Reveal>
    </main>
  );
}
