import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { Footer } from '../components/Footer';
import { Button, Card, Container } from '../ui';

export function TestsSoonPage() {
  return (
    <>
      <main className="flex-1 flex items-center justify-center pt-[120px] pb-20">
        <Container size="sm">
          <Reveal>
            <Card variant="glass" padding="lg" className="text-center space-y-5">
              <div className="w-12 h-12 mx-auto rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                <ClipboardList className="w-6 h-6" aria-hidden="true" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-[var(--pnh-text)]">به‌زودی</h1>
              <p className="text-base text-[var(--pnh-text-muted)] leading-relaxed max-w-md mx-auto">
                بخش آزمون‌های روانشناسی پناه در حال آماده‌سازی است. به زودی آزمون‌های تخصصی، سنجش و خودشناسی معتبر در این بخش در دسترس خواهند بود.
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
