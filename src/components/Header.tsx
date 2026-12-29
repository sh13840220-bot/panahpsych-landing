import React, { useState, useCallback, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ChevronDown,
  CloudRain,
  Compass,
  Layers,
  Menu,
  Moon,
  Sparkles,
  Sun,
  UserRound,
  Wind,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { NavSearch } from './NavSearch';
import { bindPrefetch } from '../lib/routePrefetch';
import { cn } from '../ui/cn';

import panahLogoLight from '../assets/images/panah_logo_light_nav.webp';
import panahLogoDark from '../assets/images/panah_logo_dark_nav.webp';
import { SoundToggle } from './SoundToggle';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TESTS_LIST = [
  {
    slug: 'dass-21',
    title: 'ارزیابی افسردگی، اضطراب و استرس (DASS-21)',
    desc: 'سنجش سریع سه بعد هیجانی اصلی',
    icon: '📊',
    path: '/assessments/dass-21',
  },
  {
    slug: 'gad-7',
    title: 'غربالگری اضطراب فراگیر (GAD-7)',
    desc: 'ارزیابی میزان نگرانی و اضطراب',
    icon: '🌿',
    path: '/assessments/gad-7',
  },
  {
    slug: 'bdi-ii',
    title: 'ارزیابی افسردگی بک (BDI-II)',
    desc: 'سنجش شدت نشانه شناسی افسردگی',
    icon: '🌧️',
    path: '/assessments/bdi-ii',
  },
  {
    slug: 'rosenberg',
    title: 'مقیاس عزت نفس روزنبرگ (RSES)',
    desc: 'ارزیابی حس ارزشمندی و عزت نفس',
    icon: '💎',
    path: '/assessments/rosenberg',
  },
  {
    slug: 'mbti',
    title: 'شخصیت‌شناسی مایرز-بریگز (MBTI)',
    desc: 'شناخت ترجیحات شخصیتی ۱۶ گانه',
    icon: '🧩',
    path: '/assessments/mbti',
  },
  {
    slug: 'neo-ffi',
    title: 'پنج عامل بزرگ شخصیت (NEO-FFI)',
    desc: 'تحلیل ابعاد ۵‌گانه روان‌رنجورخویی، برون‌گرایی و...',
    icon: '🌌',
    path: '/assessments/neo-ffi',
  },
];

const TEST_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'dass-21': Activity,
  'gad-7': Wind,
  'bdi-ii': CloudRain,
  rosenberg: Sparkles,
  mbti: Compass,
  'neo-ffi': Layers,
};

export const MobileMenu = React.memo(function MobileMenu({
  isOpen,
  onClose,
}: MobileMenuProps) {
  const { user } = useAuth();

  const targetPath = user ? '/dashboard' : '/auth-soon';
  const labelText = user ? 'پنل کاربری' : 'ثبت نام / ورود';

  if (!isOpen) return null;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center justify-between min-h-[46px] px-4 py-2.5 rounded-[var(--pnh-radius-md)] text-[15px] font-semibold transition-colors pnh-focus-ring',
      isActive
        ? 'bg-[var(--pnh-surface-muted)] text-[var(--pnh-text)] font-bold'
        : 'text-[var(--pnh-text)] hover:bg-[var(--pnh-surface-muted)]/70',
    );

  return (
    <div className="lg:hidden border-t border-[var(--pnh-divider)] px-3 pb-3 pt-2">
      <div className="flex flex-col gap-1">
        <NavLink to="/booking" className={linkClass} onClick={onClose} {...bindPrefetch('/booking')}>
          رزرو نوبت مشاوره
        </NavLink>
        <NavLink to="/collaboration" className={linkClass} onClick={onClose} {...bindPrefetch('/collaboration')}>
          همکاری
        </NavLink>
        <NavLink to="/assessments" className={linkClass} onClick={onClose} {...bindPrefetch('/assessments')}>
          آزمون‌های روانشناسی
        </NavLink>
        <NavLink to="/workshops" className={linkClass} onClick={onClose} {...bindPrefetch('/workshops')}>کارگاه‌ها</NavLink>
        <NavLink to="/surveys" className={linkClass} onClick={onClose} {...bindPrefetch('/surveys')}>
          پرسشنامه‌های دانشجویی
        </NavLink>
        <NavLink to="/articles" className={linkClass} onClick={onClose} {...bindPrefetch('/articles')}>
          مقالات
        </NavLink>
        <NavLink
          to={targetPath}
          onClick={onClose}
          {...bindPrefetch(targetPath)}
          className="mt-1 flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-[var(--pnh-radius-pill)] bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] text-sm font-bold pnh-focus-ring"
        >
          <UserRound className="w-4 h-4" aria-hidden="true" />
          <span>{labelText}</span>
        </NavLink>
      </div>
    </div>
  );
});

export const Header = React.memo(function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  const targetPath = user ? '/dashboard' : '/auth-soon';
  const labelText = user ? 'پنل کاربری' : 'ثبت نام / ورود';

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTestsDropdownOpen, setIsTestsDropdownOpen] = useState(false);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    setIsTestsDropdownOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen, closeMenu]);

  const currentLogo = theme === 'dark' ? panahLogoDark : panahLogoLight;

  const desktopNavClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex items-center min-h-[40px] px-2 xl:px-3 py-1.5 rounded-[var(--pnh-radius-pill)] text-[14.5px] font-semibold transition-colors whitespace-nowrap pnh-focus-ring',
      isActive
        ? 'bg-[var(--pnh-surface-muted)] text-[var(--pnh-text)] font-bold'
        : 'text-[var(--pnh-text-muted)] hover:text-[var(--pnh-text)] hover:bg-[var(--pnh-surface-muted)]/60',
    );

  return (
    <>
      {isMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[90] bg-black/30 backdrop-blur-[4px]"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      <header className="fixed top-3 sm:top-4 inset-x-0 z-[var(--pnh-z-header)] px-3 sm:px-4 pointer-events-none">
        <div
          className={cn(
            'pointer-events-auto mx-auto max-w-[1060px] pnh-glass transition-[border-radius,box-shadow] duration-[var(--pnh-duration-base)] ease-[var(--pnh-ease)]',
            isMenuOpen
              ? 'rounded-[var(--pnh-radius-lg)] shadow-[var(--pnh-shadow-md)]'
              : 'rounded-[var(--pnh-radius-pill)] shadow-[var(--pnh-shadow-sm)]',
          )}
        >
          <nav
            className="flex items-center justify-between gap-3 px-3 xl:px-5 py-2"
          >
            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0 pnh-focus-ring rounded-[var(--pnh-radius-md)] px-1"
              aria-label="پناه"
              onClick={closeMenu}
            >
              <img
                src={currentLogo}
                width={94}
                height={144}
                alt="پناه"
                className="h-10 w-auto object-contain rounded-[10px]"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
              />
            </Link>

            <div className="hidden lg:flex items-center gap-1 lg:gap-1.5">
              <NavLink to="/booking" className={desktopNavClass} {...bindPrefetch('/booking')}>
                رزرو نوبت مشاوره
              </NavLink>
              <NavLink to="/collaboration" className={desktopNavClass} {...bindPrefetch('/collaboration')}>
                همکاری با ما
              </NavLink>

              <div
                className="relative"
                onMouseEnter={() => setIsTestsDropdownOpen(true)}
                onMouseLeave={() => setIsTestsDropdownOpen(false)}
              >
                <NavLink
                  to="/assessments"
                  {...bindPrefetch('/assessments')}
                  className={({ isActive }) =>
                    cn(desktopNavClass({ isActive }), 'gap-1.5')
                  }
                >
                  <span>آزمون‌های روانشناسی</span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 transition-transform duration-200',
                      isTestsDropdownOpen && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </NavLink>

                {isTestsDropdownOpen && (
                  <div className="absolute top-full start-1/2 -translate-x-1/2 rtl:translate-x-1/2 pt-3 w-[380px] max-w-[90vw] z-[var(--pnh-z-overlay)]">
                    <div className="rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] shadow-[var(--pnh-shadow-md)] p-3.5 text-start">
                      <div className="flex items-center justify-between px-2 pb-2.5 mb-2 border-b border-[var(--pnh-divider)]">
                        <span className="text-xs font-bold text-[var(--pnh-text-muted)]">
                          لیست آزمون‌های روان‌شناختی
                        </span>
                        <Link
                          to="/assessments"
                          {...bindPrefetch('/assessments')}
                          className="text-xs font-bold text-[var(--pnh-primary-text)] hover:underline pnh-focus-ring rounded"
                          onClick={() => setIsTestsDropdownOpen(false)}
                        >
                          مشاهده همه ←
                        </Link>
                      </div>

                      <div className="flex flex-col gap-1">
                        {TESTS_LIST.map((test) => {
                          const Icon = TEST_ICONS[test.slug] || Sparkles;
                          return (
                            <Link
                              key={test.slug}
                              to={test.path}
                              {...bindPrefetch(test.path)}
                              onClick={() => setIsTestsDropdownOpen(false)}
                              className="flex items-start gap-3 p-2.5 rounded-[var(--pnh-radius-sm)] hover:bg-[var(--pnh-surface-muted)] transition-colors pnh-focus-ring"
                            >
                              <span className="w-8 h-8 rounded-[10px] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0 mt-0.5">
                                <Icon className="w-4 h-4" aria-hidden="true" />
                              </span>
                              <span className="flex flex-col gap-0.5 min-w-0">
                                <span className="text-[13px] font-bold text-[var(--pnh-text)] leading-snug">
                                  {test.title}
                                </span>
                                <span className="text-[11.5px] text-[var(--pnh-text-muted)] leading-snug">
                                  {test.desc}
                                </span>
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <NavLink to="/workshops" className={desktopNavClass} {...bindPrefetch('/workshops')}>کارگاه‌ها</NavLink>

              <NavLink to="/surveys" className={desktopNavClass} {...bindPrefetch('/surveys')}>
                پرسشنامه‌ها
              </NavLink>
              <NavLink to="/articles" className={desktopNavClass} {...bindPrefetch('/articles')}>
                مقالات
              </NavLink>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <NavSearch />
              <SoundToggle />

              <button
                onClick={toggleTheme}
                type="button"
                aria-label="تغییر حالت روشن و تاریک"
                aria-pressed={theme === 'dark'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-[var(--pnh-text)] hover:border-[var(--pnh-primary)] flex items-center justify-center transition-colors cursor-pointer pnh-focus-ring"
              >
                {theme === 'dark' ? (
                  <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
                ) : (
                  <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
                )}
              </button>

              <NavLink
                to={targetPath}
                onClick={closeMenu}
                {...bindPrefetch(targetPath)}
                title={labelText}
                aria-label={labelText}
                className="hidden sm:inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-[var(--pnh-radius-pill)] bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] text-xs sm:text-[13.5px] font-bold hover:opacity-92 transition-opacity whitespace-nowrap pnh-focus-ring"
              >
                <UserRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{labelText}</span>
              </NavLink>

              <button
                onClick={toggleMenu}
                type="button"
                aria-label="باز کردن منو"
                aria-expanded={isMenuOpen}
                className="lg:hidden w-10 h-10 rounded-full border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-[var(--pnh-text)] flex items-center justify-center cursor-pointer pnh-focus-ring"
              >
                {isMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </nav>

          <MobileMenu isOpen={isMenuOpen} onClose={closeMenu} />
        </div>
      </header>
    </>
  );
});
