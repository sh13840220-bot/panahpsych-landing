import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Search } from 'lucide-react';

const loadNavSearchModal = () =>
  import('./NavSearchModal').then((m) => ({ default: m.NavSearchModal }));

const NavSearchModal = lazy(loadNavSearchModal);

const prefetchSearchModal = () => {
  void loadNavSearchModal();
};

export const NavSearch: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        onMouseEnter={prefetchSearchModal}
        onFocus={prefetchSearchModal}
        aria-label="جستجو در سایت"
        title="جستجو در سایت (Ctrl+K)"
        className="
          nav-search-btn
          group
          flex h-10 w-10 sm:h-11 sm:w-11
          shrink-0
          items-center justify-center
          rounded-full
          border border-[var(--pnh-border)]
          bg-[var(--pnh-surface)]
          text-[var(--pnh-text)]
          hover:border-[var(--pnh-primary)]
          transition-colors
          duration-200
          cursor-pointer
          pnh-focus-ring
        "
      >
        <Search
          className="
            h-[18px] w-[18px]
            transition-transform
            duration-200
            group-hover:scale-105
          "
          strokeWidth={1.8}
        />
      </button>

      {isOpen && (
        <Suspense fallback={null}>
          <NavSearchModal onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </>
  );
};
