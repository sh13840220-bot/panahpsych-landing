import { useDisplay } from '../SiteDisplay';
import React from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/Reveal';
import { Footer } from '../components/Footer';

export function ArticlesSoonPage() {
  const display = useDisplay();
  return (
    <>
      <main className="soon-container">
        <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
          <Reveal className="soon-card glass">
            <h1>{display.articleTitle && display.articleBody ? display.articleTitle : 'به‌زودی'}</h1>
            <p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{display.articleTitle && display.articleBody ? display.articleBody : <>
              بخش مقالات پناه در حال آماده‌سازی است. به زودی محتوای علمی و معتبر در حوزه سلامت روان اینجا منتشر می‌شود.
            </>}</p>
            <Link to="/" className="btn-primary">
              بازگشت به صفحه اصلی
            </Link>
          </Reveal>
        </div>
      </main>
      <Footer isShort={true} />
    </>
  );
}
