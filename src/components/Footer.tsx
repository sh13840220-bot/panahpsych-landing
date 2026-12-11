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
            <div className="footer-social footer-social-disabled">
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
              <span>یوتیوب به زودی ...</span>
            </div>
            <div className="footer-social footer-social-disabled">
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
              <span>لینکدین به زودی ...</span>
            </div>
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
          }}
        >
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