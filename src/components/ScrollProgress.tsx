import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const element = bar.current;
    if (!element) return;

    // Keep scrolling off React's render path. A filter or accordion can change the page height.
    let frame = 0;
    function update() {
      frame = 0;
      const root = document.documentElement;
      const distance = root.scrollHeight - root.clientHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      element.style.transform = `scaleX(${progress})`;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[3px] z-[var(--pnh-z-overlay)] pointer-events-none origin-right bg-[var(--pnh-primary-strong)]"
      style={{ transform: 'scaleX(0)' }}
    />
  );
}
