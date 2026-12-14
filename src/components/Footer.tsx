import React from 'react';

interface FooterProps {
  showCollabNote?: boolean;
  isShort?: boolean;
}

export function Footer({ showCollabNote = false, isShort = false }: FooterProps) {
  const [sealLoaded, setSealLoaded] = React.useState(false);

  return (
    <>
      {showCollabNote && (
        <div className="collab-note">
          <a
            href="https://instagram.com/panah.psych"
            target="_blank"
            rel="noopener noreferrer"
          >
            اگر شرایط همکاری دارید، با ما در ارتباط باشید
          </a>
        </div>
      )}
      <footer className={isShort ? 'footer-short' : ''}>
        <div className="container footer-inner">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '420px' }}>
            <span className="footer-text" style={{ fontWeight: 800, fontSize: '16px' }}>پناه © ۱۴۰۴</span>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-primary)', fontWeight: 500, lineHeight: '1.7', opacity: 0.9 }}>
              <span>تمامی حقوق مادی و معنوی این وب‌سایت متعلق به پناه است.</span>
              <br />
              <span>کپی یا بازنشر بخش یا کل مطالب تنها با کسب مجوز مکتوب امکان‌پذیر است.</span>
            </p>
          </div>
          <div className="footer-social-group">
            <a
              href="https://instagram.com/panah.psych"
              className="footer-social"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="5"></rect>
                <circle cx="12" cy="12" r="4"></circle>
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"></circle>
              </svg>
              دنبال کردن در اینستاگرام
            </a>
            <a
              href="https://facebook.com/panahpsych"
              className="footer-social"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
              </svg>
              دنبال کردن در فیس‌بوک
            </a>
            <a
              href="https://www.threads.com/@panah.psych"
              className="footer-social"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="5"></rect>
                <path d="M12 15.5c-1.75 0-3.15-1.4-3.15-3.15s1.4-3.15 3.15-3.15 3.15 1.4 3.15 3.15v1.15c0 1.05.85 1.9 1.9 1.9s1.9-.85 1.9-1.9V12c0-3.85-3.1-6.95-6.95-6.95S5.05 8.15 5.05 12s3.1 6.95 6.95 6.95c1.85 0 3.5-.75 4.75-1.95" />
              </svg>
              دنبال کردن در تردز
            </a>
            <a
              href="https://wa.me/message/Y66NTLALSOLTJ1"
              className="footer-social"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1zm0 0a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a4 4 0 0 1-4-4V10z" />
              </svg>
              ارتباط در واتس‌اپ
            </a>
            <a
              href="mailto:info@panahpsych.ir"
              className="footer-social"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <span style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>info@panahpsych.ir</span>
            </a>
            <a
              href="https://www.youtube.com/@panahpsych"
              className="footer-social"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
                <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" stroke="none"></polygon>
              </svg>
              <span>یوتیوب پناه</span>
            </a>
            <a
              href="https://www.tiktok.com/@panahpsych"
              className="footer-social"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M13 2h3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.76V15.5A6.5 6.5 0 1 1 10 9v3a3.5 3.5 0 1 0 3 3.5Z" />
              </svg>
              <span>تیک‌تاک پناه</span>
            </a>
            <a
              href="https://www.linkedin.com/company/147123087/"
              className="footer-social"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
              دنبال کردن در لینکدین
            </a>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            width: '100%',
            margin: '16px 0',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <img
            src="data:image/webp;base64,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"
            alt="پرداخت با دیجی‌پی"
            width={84}
            height={84}
            loading="lazy"
            style={{ objectFit: 'contain' }}
          />
          <img
            src="data:image/webp;base64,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"
            alt="پرداخت با بلو"
            width={84}
            height={84}
            loading="lazy"
            style={{ objectFit: 'contain' }}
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
      </footer>
    </>
  );
}