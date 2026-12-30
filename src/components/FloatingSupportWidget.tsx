import React, { Suspense, lazy, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Headset } from 'lucide-react';
import { cn } from '../ui/cn';

const SupportTicketModal = lazy(() =>
  import('./FloatingSupportModal').then((m) => ({ default: m.SupportTicketModal })),
);

export function FloatingSupportWidget() {
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const isArticleEditor =
    pathname === '/articles/write' || pathname.startsWith('/articles/write/');

  function handleOpen() {
    setMounted(true);
    setOpen(true);
  }

  return (
    <>
      <div
        className={cn(
          'no-print print:hidden fixed right-[calc(20px+env(safe-area-inset-right))] sm:right-[calc(24px+env(safe-area-inset-right))] z-[var(--pnh-z-sticky)]',
          isArticleEditor
            ? 'bottom-[calc(76px+env(safe-area-inset-bottom))] lg:bottom-[calc(24px+env(safe-area-inset-bottom))]'
            : 'bottom-[calc(20px+env(safe-area-inset-bottom))] sm:bottom-[calc(24px+env(safe-area-inset-bottom))]',
        )}
      >
        <button
          type="button"
          onClick={handleOpen}
          aria-label="پشتیبانی آنلاین و ثبت تیکت"
          className="group relative flex h-[52px] w-[52px] sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] border border-[var(--pnh-border)] shadow-[var(--pnh-shadow-md)] hover:-translate-y-0.5 active:scale-95 transition-[transform,box-shadow,background-color] duration-200 cursor-pointer pnh-focus-ring"
        >
          <Headset className="h-6 w-6 shrink-0" strokeWidth={1.9} aria-hidden="true" />
          <span
            role="presentation"
            className="hidden sm:inline-flex items-center pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 absolute right-full mr-3 whitespace-nowrap rounded-[var(--pnh-radius-pill)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] px-3 py-1.5 text-xs font-bold text-[var(--pnh-text)] shadow-[var(--pnh-shadow-sm)]"
          >
            پشتیبانی آنلاین و ثبت تیکت
          </span>
        </button>
      </div>

      {mounted && (
        <Suspense fallback={null}>
          <SupportTicketModal
            open={open}
            onClose={() => setOpen(false)}
            pathname={pathname}
            search={search}
          />
        </Suspense>
      )}
    </>
  );
}
