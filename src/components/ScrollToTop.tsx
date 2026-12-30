import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronUp } from 'lucide-react';
import { cn } from '../ui/cn';

export function ScrollToTop() {
  const { pathname } = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  const isArticleEditor =
    pathname === '/articles/write' || pathname.startsWith('/articles/write/');

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 400);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      disabled={!isVisible}
      onClick={scrollToTop}
      aria-label="بازگشت به بالای صفحه"
      title="بازگشت به بالای صفحه"
      className={cn(
        'print:hidden fixed right-[calc(24px+env(safe-area-inset-right))] sm:right-[calc(28px+env(safe-area-inset-right))] z-[var(--pnh-z-sticky)] w-11 h-11 sm:w-12 sm:h-12 rounded-full pnh-glass text-[var(--pnh-text)] flex items-center justify-center cursor-pointer pnh-focus-ring',
        isArticleEditor
          ? 'bottom-[calc(140px+env(safe-area-inset-bottom))] lg:bottom-[calc(92px+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(84px+env(safe-area-inset-bottom))] sm:bottom-[calc(92px+env(safe-area-inset-bottom))]',
        'transition-[opacity,transform,border-color] duration-[var(--pnh-duration-base)] ease-[var(--pnh-ease)] hover:border-[var(--pnh-primary)]',
        isVisible ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-3 pointer-events-none',
      )}
    >
      <ChevronUp className="w-5 h-5" aria-hidden="true" />
    </button>
  );
}
