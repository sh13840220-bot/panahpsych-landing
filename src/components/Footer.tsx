import React from 'react';
import { Instagram, Facebook, AtSign, MessageCircle, Mail, Send, Youtube, Linkedin } from 'lucide-react';
import { Container } from '../ui';
import digipayLogo from '../assets/images/digipay-logo.webp';

interface FooterProps {
  showCollabNote?: boolean;
  isShort?: boolean;
}

export function Footer({ showCollabNote = false, isShort = false }: FooterProps) {
  const [sealLoaded, setSealLoaded] = React.useState(false);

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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Brand & Legal */}
            <div className="lg:col-span-4 space-y-2.5 text-start">
              <span className="block text-base font-extrabold text-[var(--pnh-text)]">
                پناه © ۱۴۰۴
              </span>
              <p className="text-xs sm:text-[13.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                <span>تمامی حقوق مادی و معنوی این وب‌سایت متعلق به پناه است.</span>
                <br />
                <span>کپی یا بازنشر بخش یا کل مطالب تنها با کسب مجوز مکتوب امکان‌پذیر است.</span>
              </p>
            </div>

            <nav aria-labelledby="footer-channels" className="lg:col-span-3 space-y-3 text-start">
              <h2 id="footer-channels" className="text-base font-extrabold text-[var(--pnh-text)]">
                کانال‌های اطلاع‌رسانی
              </h2>
              <div className="flex flex-wrap gap-2.5 lg:flex-col lg:items-start">
                <a
                  href="https://t.me/panah_psychology_platform"
                  className={linkClass}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                  <span>عضویت در تلگرام</span>
                </a>
                <a
                  href="https://ble.ir/panah_psychology_platform"
                  className={linkClass}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                  <span>عضویت در بله</span>
                </a>
              </div>
            </nav>

            {/* Social & Contact Pills */}
            <div className="lg:col-span-5 flex flex-wrap gap-2.5 lg:justify-end">
              <a
                href="https://instagram.com/panah.psych"
                className={linkClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                <span>دنبال کردن در اینستاگرام</span>
              </a>

              <a
                href="https://facebook.com/panahpsych"
                className={linkClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Facebook className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                <span>دنبال کردن در فیس‌بوک</span>
              </a>

              <a
                href="https://www.threads.com/@panah.psych"
                className={linkClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                <AtSign className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                <span>دنبال کردن در تردز</span>
              </a>

              <a
                href="https://wa.me/message/Y66NTLALSOLTJ1"
                className={linkClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                <span>ارتباط در واتس‌اپ</span>
              </a>

              <a href="mailto:info@panahpsych.ir" className={linkClass}>
                <Mail className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                <span style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>info@panahpsych.ir</span>
              </a>

              <a
                href="https://www.youtube.com/@panahpsych"
                className={linkClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Youtube className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                <span>یوتیوب پناه</span>
              </a>

              <a
                href="https://www.tiktok.com/@panahpsych"
                className={linkClass}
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
                  className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0"
                  aria-hidden="true"
                >
                  <path d="M13 2h3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.76V15.5A6.5 6.5 0 1 1 10 9v3a3.5 3.5 0 1 0 3 3.5Z" />
                </svg>
                <span>تیک‌تاک پناه</span>
              </a>

              <a
                href="https://www.linkedin.com/company/147123087/"
                className={linkClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Linkedin className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                <span>دنبال کردن در لینکدین</span>
              </a>
            </div>
          </div>

          {/* Payment & Trust Seals (light-backed strip for consistent contrast in dark mode) */}
          <div className="pt-6 border-t border-[var(--pnh-divider)] flex justify-center">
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
                src="/blubank-logo.webp"
                alt="پرداخت با بلو"
                width={84}
                height={84}
                loading="lazy"
                decoding="async"
                className="object-contain"
              />
              <img
                src="https://zibal.ir/trust/assets/1.png"
                alt="پرداخت با زیبال"
                width={84}
                height={84}
                loading="lazy"
                decoding="async"
                className="object-contain"
              />
              <a
                referrerPolicy="origin"
                target="_blank"
                aria-label="استعلام ای‌نماد پناه"
                rel="noopener"
                style={{ display: 'grid', placeItems: 'center', minWidth: 84, minHeight: 84 }}
                href="https://trustseal.enamad.ir/?id=770273&Code=1PHIsuWZnE85xB0P3zWWHGs8VEmTCh3x"
              >
                <img
                  referrerPolicy="origin"
                  src="https://trustseal.enamad.ir/logo.aspx?id=770273&Code=1PHIsuWZnE85xB0P3zWWHGs8VEmTCh3x"
                  alt="نماد اعتماد الکترونیکی"
                  width={84}
                  height={84}
                  loading="lazy"
                  decoding="async"
                  onLoad={(event) => setSealLoaded(event.currentTarget.naturalWidth > 1)}
                  onError={() => setSealLoaded(false)}
                  style={{ cursor: 'pointer', display: sealLoaded ? 'block' : 'none' }}
                />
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
    </>
  );
}
