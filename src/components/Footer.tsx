import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Instagram, Facebook, AtSign, MessageCircle, Mail, Youtube, Linkedin, Bug, Bell } from 'lucide-react';
import { Container } from '../ui/Layout';
import digipayLogo from '../assets/images/digipay-logo.webp';
import blubankLogo from '../assets/images/blubank-logo.webp';
import telegramLogo from '../assets/images/telegram.svg';
import baleLogo from '../assets/images/bale.svg';
import googleLogo from '../assets/images/google-logo.svg';

const BugReportModal = lazy(() =>
  import('./BugReportModal').then((m) => ({ default: m.BugReportModal })),
);
const PushNotificationPrompt = lazy(() =>
  import('./PushNotificationPrompt').then((m) => ({ default: m.PushNotificationPrompt })),
);

function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

interface FooterProps {
  showPushPrompt?: boolean;
  showCollabNote?: boolean;
  isShort?: boolean;
}

let cachedSealLoaded = false;
let cachedZibalLoaded = false;
const PUSH_DISMISS_KEY = 'panah_push_prompt_dismissed';

export const Footer = React.memo(function Footer({
  showCollabNote = false,
  isShort = false,
  showPushPrompt = true,
}: FooterProps) {
  const trustStripRef = useRef<HTMLDivElement | null>(null);
  const [trustInView, setTrustInView] = React.useState(false);
  const [sealLoaded, setSealLoaded] = React.useState(cachedSealLoaded);
  const [zibalLoaded, setZibalLoaded] = React.useState(cachedZibalLoaded);
  const [bugOpen, setBugOpen] = React.useState(false);
  const [shouldLoadPushPrompt, setShouldLoadPushPrompt] = React.useState(false);
  const [pushState, setPushState] = React.useState<'idle' | 'granted' | 'denied'>(() =>
    isPushSupported() && Notification.permission === 'granted' ? 'granted' : 'idle',
  );

  // Defer remote Iranian trust badges (eNAMAD / Zibal) until the footer nears the viewport so
  // initial loads and foreign VPN connections never stall on geo-restricted third-party hosts.
  useEffect(() => {
    if (trustInView) return;
    const el = trustStripRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setTrustInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setTrustInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [trustInView]);

  // Only download the lazy PushNotificationPrompt chunk when the user is actually eligible and after load settles.
  useEffect(() => {
    if (!showPushPrompt || shouldLoadPushPrompt) return;
    if (!isPushSupported() || Notification.permission !== 'default') return;
    try {
      if (localStorage.getItem(PUSH_DISMISS_KEY) === '1') return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => setShouldLoadPushPrompt(true), 4000);
    return () => window.clearTimeout(timer);
  }, [showPushPrompt, shouldLoadPushPrompt]);

  async function handleEnablePush() {
    const { enableWebPush } = await import('../lib/webPush');
    const res = await enableWebPush('guest');
    if (res.ok) setPushState('granted');
    else if (res.status === 'denied') setPushState('denied');
  }

  const linkClass =
    'inline-flex items-center gap-2.5 px-3.5 py-2 rounded-[var(--pnh-radius-pill)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-xs sm:text-[13px] font-semibold text-[var(--pnh-text)] hover:border-[var(--pnh-primary)] transition-colors pnh-focus-ring';

  return (
    <>
      {showCollabNote && (
        <div className="text-center px-4 pb-6">
          <a
            href="https://instagram.com/panah.psych"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[var(--pnh-text-muted)] hover:text-[var(--pnh-text)] underline-offset-4 hover:underline transition-colors"
          >
            اگر شرایط همکاری دارید، با ما در ارتباط باشید
          </a>
        </div>
      )}
      <footer
        className={`border-t border-[var(--pnh-divider)] bg-[var(--pnh-surface-elevated)]/65 ${
          isShort ? 'py-8 sm:py-10' : 'py-12 sm:py-14'
        }`}
      >
        <Container className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Brand & Legal */}
            <div className="md:col-span-3 space-y-2.5 text-start">
              <span className="block text-base font-extrabold text-[var(--pnh-text)]">
                پناه © ۱۴۰۴
              </span>
              <p className="text-xs sm:text-[13.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                <span>تمامی حقوق مادی و معنوی این وب‌سایت متعلق به پناه است.</span>
                <br />
                <span>کپی یا بازنشر بخش یا کل مطالب تنها با کسب مجوز مکتوب امکان‌پذیر است.</span>
              </p>
            </div>

            {/* Column: کانال‌های اطلاع‌رسانی */}
            <nav aria-labelledby="footer-channels" className="md:col-span-2 space-y-3 text-start">
              <h3 id="footer-channels" className="text-sm font-extrabold text-[var(--pnh-text)]">
                کانال‌های اطلاع‌رسانی
              </h3>
              <div className="flex flex-wrap gap-2 md:flex-col md:items-start">
                <a
                  href="https://t.me/panah_psychology_platform"
                  className={linkClass}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={telegramLogo}
                    alt=""
                    width={20}
                    height={20}
                    loading="lazy"
                    decoding="async"
                    className="w-5 h-5 shrink-0 object-contain"
                    aria-hidden="true"
                  />
                  <span>عضویت در تلگرام</span>
                </a>
                <a
                  href="https://ble.ir/panah_psychology_platform"
                  className={linkClass}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={baleLogo}
                    alt=""
                    width={20}
                    height={20}
                    loading="lazy"
                    decoding="async"
                    className="w-5 h-5 shrink-0 object-contain"
                    aria-hidden="true"
                  />
                  <span>عضویت در بله</span>
                </a>
              </div>
            </nav>

            {/* Column: پناه در فضای مجازی */}
            <div className="md:col-span-4 space-y-3 text-start">
              <h3 className="text-sm font-extrabold text-[var(--pnh-text)]">
                پناه در فضای مجازی
              </h3>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://instagram.com/panah.psych"
                  className={`${linkClass} border-[#E1306C]/35 bg-[#E1306C]/10 hover:bg-[#E1306C]/20 hover:border-[#E1306C]`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Instagram className="w-4 h-4 text-[#E1306C] shrink-0" aria-hidden="true" />
                  <span>دنبال کردن در اینستاگرام</span>
                </a>

                <a
                  href="https://facebook.com/panahpsych"
                  className={`${linkClass} border-[#1877F2]/35 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 hover:border-[#1877F2]`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Facebook className="w-4 h-4 text-[#1877F2] shrink-0" aria-hidden="true" />
                  <span>دنبال کردن در فیس‌بوک</span>
                </a>

                <a
                  href="https://www.threads.com/@panah.psych"
                  className={`${linkClass} border-[var(--pnh-text)]/30 bg-[var(--pnh-text)]/8 hover:bg-[var(--pnh-text)]/15 hover:border-[var(--pnh-text)]`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <AtSign className="w-4 h-4 text-[var(--pnh-text)] shrink-0" aria-hidden="true" />
                  <span>دنبال کردن در تردز</span>
                </a>

                <a
                  href="https://wa.me/message/Y66NTLALSOLTJ1"
                  className={`${linkClass} border-[#25D366]/40 bg-[#25D366]/10 hover:bg-[#25D366]/20 hover:border-[#25D366]`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="w-4 h-4 text-[#1FA855] shrink-0" aria-hidden="true" />
                  <span>ارتباط در واتس‌اپ</span>
                </a>

                <a
                  href="mailto:info@panahpsych.ir"
                  className={`${linkClass} border-[#D97706]/35 bg-[#D97706]/10 hover:bg-[#D97706]/20 hover:border-[#D97706]`}
                >
                  <Mail className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
                  <span style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>info@panahpsych.ir</span>
                </a>

                <a
                  href="https://www.youtube.com/@panahpsych"
                  className={`${linkClass} border-[#FF0000]/35 bg-[#FF0000]/10 hover:bg-[#FF0000]/20 hover:border-[#FF0000]`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Youtube className="w-4 h-4 text-[#FF0000] shrink-0" aria-hidden="true" />
                  <span>یوتیوب پناه</span>
                </a>

                <a
                  href="https://www.tiktok.com/@panahpsych"
                  className={`${linkClass} border-[#FE2C55]/35 bg-[#FE2C55]/10 hover:bg-[#FE2C55]/20 hover:border-[#FE2C55]`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4 text-[#FE2C55] shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M13 2h3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.76V15.5A6.5 6.5 0 1 1 10 9v3a3.5 3.5 0 1 0 3 3.5Z" />
                  </svg>
                  <span>تیک‌تاک پناه</span>
                </a>

                <a
                  href="https://www.linkedin.com/company/147123087/"
                  className={`${linkClass} border-[#0A66C2]/35 bg-[#0A66C2]/10 hover:bg-[#0A66C2]/20 hover:border-[#0A66C2]`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin className="w-4 h-4 text-[#0A66C2] shrink-0" aria-hidden="true" />
                  <span>دنبال کردن در لینکدین</span>
                </a>
              </div>
            </div>

            {/* Column: خدمات کاربران */}
            <div className="md:col-span-3 space-y-3 text-start">
              <h3 className="text-sm font-extrabold text-[var(--pnh-text)]">
                خدمات کاربران
              </h3>
              <div className="flex flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={() => setBugOpen(true)}
                  className={`${linkClass} cursor-pointer`}
                >
                  <Bug className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                  <span>گزارش باگ</span>
                </button>

                <a
                  href="https://www.google.com/preferences/favorites?q=https://panahpsych.ir"
                  className={`${linkClass} border-[#4285F4]/35 bg-[#4285F4]/10 hover:bg-[#4285F4]/20 hover:border-[#4285F4]`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={googleLogo}
                    alt=""
                    width={16}
                    height={16}
                    loading="lazy"
                    decoding="async"
                    className="w-4 h-4 shrink-0 object-contain"
                    aria-hidden="true"
                  />
                  <span>افزودن به منابع ترجیحی گوگل</span>
                </a>

                {isPushSupported() && (
                  <button
                    type="button"
                    onClick={() => void handleEnablePush()}
                    disabled={pushState === 'granted'}
                    className={`${linkClass} cursor-pointer disabled:opacity-70`}
                  >
                    <Bell className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                    <span>
                      {pushState === 'granted'
                        ? 'اعلان‌های مرورگر فعال است'
                        : pushState === 'denied'
                          ? 'دسترسی اعلان مسدود شده'
                          : 'فعال‌سازی اعلان‌های سایت'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Payment & Trust Seals (light-backed strip for consistent contrast in dark mode) */}
          <div ref={trustStripRef} className="pt-6 border-t border-[var(--pnh-divider)] flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-4 px-5 py-3 rounded-[var(--pnh-radius-lg)] bg-[#F3F4F0] border border-[#C5CBC3] shadow-[var(--pnh-shadow-sm)]">
              <img
                src={digipayLogo}
                alt="پرداخت با دیجی‌پی"
                width={84}
                height={84}
                loading="lazy"
                decoding="async"
                className="object-contain"
              />
              <img
                src={blubankLogo}
                alt="پرداخت با بلو"
                width={84}
                height={84}
                loading="lazy"
                decoding="async"
                className="object-contain"
              />
              <span style={{ position: 'relative', display: 'grid', placeItems: 'center', minWidth: 84, minHeight: 84 }}>
                {trustInView && (
                  <img
                    src="https://zibal.ir/trust/assets/1.png"
                    alt="پرداخت با زیبال"
                    width={84}
                    height={84}
                    decoding="async"
                    className="object-contain"
                    onLoad={(event) => {
                      const ok = event.currentTarget.naturalWidth > 1;
                      cachedZibalLoaded = ok;
                      setZibalLoaded(ok);
                    }}
                    onError={() => {
                      cachedZibalLoaded = false;
                      setZibalLoaded(false);
                    }}
                    style={
                      zibalLoaded
                        ? { display: 'block' }
                        : { position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }
                    }
                  />
                )}
                {!zibalLoaded && (
                  <img
                    src="/zibal-mark.svg"
                    width={66}
                    height={66}
                    loading="lazy"
                    decoding="async"
                    alt="پرداخت با زیبال"
                  />
                )}
              </span>
              <a
                referrerPolicy="origin"
                target="_blank"
                aria-label="استعلام ای‌نماد پناه"
                rel="noopener"
                style={{ position: 'relative', display: 'grid', placeItems: 'center', minWidth: 84, minHeight: 84 }}
                href="https://trustseal.enamad.ir/?id=770273&Code=1PHIsuWZnE85xB0P3zWWHGs8VEmTCh3x"
              >
                {trustInView && (
                  <img
                    referrerPolicy="origin"
                    src="https://trustseal.enamad.ir/logo.aspx?id=770273&Code=1PHIsuWZnE85xB0P3zWWHGs8VEmTCh3x"
                    alt="نماد اعتماد الکترونیکی"
                    width={84}
                    height={84}
                    decoding="async"
                    onLoad={(event) => {
                      const ok = event.currentTarget.naturalWidth > 1;
                      cachedSealLoaded = ok;
                      setSealLoaded(ok);
                    }}
                    onError={() => {
                      cachedSealLoaded = false;
                      setSealLoaded(false);
                    }}
                    style={
                      sealLoaded
                        ? { cursor: 'pointer', display: 'block' }
                        : { position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }
                    }
                  />
                )}
                {!sealLoaded && (
                  <img
                    src="/enamad-mark.svg"
                    width={66}
                    height={66}
                    loading="lazy"
                    decoding="async"
                    alt="ای‌نماد"
                  />
                )}
              </a>
            </div>
          </div>
        </Container>
      </footer>
      {bugOpen && (
        <Suspense fallback={null}>
          <BugReportModal open={bugOpen} onClose={() => setBugOpen(false)} />
        </Suspense>
      )}
      {shouldLoadPushPrompt && (
        <Suspense fallback={null}>
          <PushNotificationPrompt />
        </Suspense>
      )}
    </>
  );
});
