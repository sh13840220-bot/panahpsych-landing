import { useDisplay } from '../SiteDisplay';
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { Footer } from '../components/Footer';
import { Button, Card, Container } from '../ui';

export function ArticlesSoonPage() {
  const display = useDisplay();
  return (
    <>
      <main className="flex-1 flex items-center justify-center pt-[120px] pb-20">
        <Container size="sm">
          <Reveal>
            <Card variant="glass" padding="lg" className="text-center space-y-5">
              <div className="w-12 h-12 mx-auto rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                <BookOpen className="w-6 h-6" aria-hidden="true" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-[var(--pnh-text)]">
                {display.articleTitle && display.articleBody ? display.articleTitle : 'به‌زودی'}
              </h1>
              <p
                className="text-base text-[var(--pnh-text-muted)] leading-relaxed max-w-md mx-auto"
                style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
              >
                {display.articleTitle && display.articleBody ? (
                  display.articleBody
                ) : (
                  <>
                    بخش مقالات پناه در حال آماده‌سازی است. به زودی محتوای علمی و معتبر در حوزه سلامت روان اینجا منتشر می‌شود.
                  </>
                )}
              </p>
              <div className="pt-2">
                <Button as={Link} to="/" variant="primary" size="md">
                  بازگشت به صفحه اصلی
                </Button>
              </div>
            </Card>
          </Reveal>
        </Container>
      </main>
      <Footer isShort={true} />
    </>
  );
}
