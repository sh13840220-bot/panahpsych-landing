import React, { type ComponentPropsWithoutRef } from 'react';
import { CalendarDays, ClipboardCheck, Sprout } from 'lucide-react';

type LinkEvents = Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'children' | 'className'>;

// Also rendered at build time. Keep this component independent of the router and browser state.
export function HomeHero({
  title,
  intro,
  booking,
  assessments,
  showAssessments = true,
}: {
  title?: string;
  intro?: string;
  booking?: LinkEvents;
  assessments?: LinkEvents;
  showAssessments?: boolean;
}) {
  const assets = typeof document === 'undefined' ? '' : document.documentElement.dataset.assets || '';
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <picture aria-hidden="true">
        <source media="(max-width: 760px)" srcSet={assets + '/landing/panah-mobile.avif'} />
        <img
          src={assets + '/landing/panah.avif'}
          srcSet={assets + '/landing/panah-small.avif 1440w, ' + assets + '/landing/panah.avif 1680w'}
          sizes="100vw"
          width="1680"
          height="646"
          alt=""
          fetchPriority="high"
        />
      </picture>
      <div className="home-wrap">
        <div className="home-intro">
          <div className="home-kicker"><Sprout size={22} aria-hidden="true" /> پلتفرم روان‌شناسی پناه</div>
          <h1 id="home-title">
            {!title || title === 'مسیر، به پناه ختم می‌شود' ? (
              <>مسیر، به <span>پناه</span> ختم می‌شود</>
            ) : title}
          </h1>
          <p>
            {intro || 'در پناه می‌توانید از روان‌شناس نوبت بگیرید، با آزمون‌ها خودتان را بهتر بشناسید و در کارگاه‌ها و پژوهش‌های روان‌شناسی شرکت کنید.'}
          </p>
          <div className="home-actions">
            <a className="home-book" href="/booking" {...booking}>
              <CalendarDays size={20} aria-hidden="true" /> رزرو نوبت مشاوره
            </a>
            {showAssessments && (
              <a href="/assessments" {...assessments}>
                <ClipboardCheck size={20} aria-hidden="true" /> آزمون‌های روان‌شناسی
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
