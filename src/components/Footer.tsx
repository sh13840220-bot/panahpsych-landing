import React from 'react';
import { Instagram, Facebook, AtSign, MessageCircle, Mail, Youtube, Linkedin } from 'lucide-react';
import { Container } from '../ui';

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
            <div className="lg:col-span-5 space-y-2.5 text-start">
              <span className="block text-base font-extrabold text-[var(--pnh-text)]">
                پناه © ۱۴۰۴
              </span>
              <p className="text-xs sm:text-[13.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                <span>تمامی حقوق مادی و معنوی این وب‌سایت متعلق به پناه است.</span>
                <br />
                <span>کپی یا بازنشر بخش یا کل مطالب تنها با کسب مجوز مکتوب امکان‌پذیر است.</span>
              </p>
            </div>

            {/* Social & Contact Pills */}
            <div className="lg:col-span-7 flex flex-wrap gap-2.5 lg:justify-end">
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
                src="data:image/webp;base64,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"
                alt="پرداخت با دیجی‌پی"
                width={84}
                height={84}
                loading="lazy"
                className="object-contain"
              />
              <img
                src="data:image/webp;base64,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"
                alt="پرداخت با بلو"
                width={84}
                height={84}
                loading="lazy"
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
                  onLoad={(event) => setSealLoaded(event.currentTarget.naturalWidth > 1)}
                  onError={() => setSealLoaded(false)}
                  style={{ cursor: 'pointer', display: sealLoaded ? 'block' : 'none' }}
                />
                {!sealLoaded && (
                  <img src="/enamad-mark.svg" width={66} height={66} alt="ای‌نماد" />
                )}
              </a>
            </div>
          </div>
        </Container>
      </footer>
    </>
  );
}
