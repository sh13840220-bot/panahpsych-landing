import { useDisplay } from '../SiteDisplay';
import React from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, Heart, HeartHandshake, ShieldCheck } from 'lucide-react';
import { Reveal, StaggerGrid, StaggerItem } from '../components/Reveal';
import { Footer } from '../components/Footer';
import { Button, Card, Container, Section } from '../ui';

export function HomePage() {
  const display = useDisplay();

  return (
    <>
      <main className="pt-[104px] sm:pt-[124px]">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-[min(780px,92vw)] h-[320px] rounded-full opacity-45 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, color-mix(in srgb, var(--pnh-primary) 26%, transparent) 0%, transparent 72%)',
            }}
          />
          <Container className="relative text-center space-y-6">
            <Reveal delay={0.04}>
              <h1 className="font-[var(--pnh-font-display)] font-black text-[clamp(2rem,5.2vw,4rem)] leading-[1.35] text-[var(--pnh-text)] max-w-4xl mx-auto">
                {display.title || 'مسیر، به پناه ختم می‌شود'}
              </h1>
            </Reveal>
            <Reveal delay={0.12} className="space-y-8">
              <p className="text-base sm:text-lg text-[var(--pnh-text-muted)] max-w-2xl mx-auto leading-[1.9]">
                {display.intro ||
                  'پناه پلی است بین افرادی که به دنبال آرامش‌اند و روانشناسانی که برای کمک آماده‌اند. مسیری ساده، امن و بدون قضاوت برای پیدا کردن متخصص مناسب.'}
              </p>
              <div className="flex justify-center">
                <Button as={Link} to="/booking" variant="primary" size="lg">
                  رزرو نوبت مشاوره
                </Button>
              </div>
            </Reveal>
          </Container>
        </section>

        {/* Bento Section: Collaboration + Trust */}
        <Section>
          <Container>
            <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-6" staggerDelay={0.12}>
              <StaggerItem className="lg:col-span-8">
                <Card
                  variant="glass"
                  padding="lg"
                  className="h-full flex flex-col justify-center gap-4 text-start"
                >
                  <h2 className="text-2xl sm:text-[28px] font-bold text-[var(--pnh-text)] leading-snug">
                    می‌خواهید به جمع درمانگران پناه بپیوندید؟
                  </h2>
                  <p className="text-base text-[var(--pnh-text-muted)] max-w-xl leading-relaxed">
                    اگر روانشناس هستید و می‌خواهید به جمع درمانگران پناه بپیوندید، اینجا شروع کنید.
                  </p>
                  <div className="pt-2">
                    <Button as={Link} to="/collaboration" variant="primary" size="md">
                      همکاری با ما
                    </Button>
                  </div>
                </Card>
              </StaggerItem>

              <StaggerItem className="lg:col-span-4">
                <Card
                  variant="surface"
                  padding="lg"
                  className="h-full flex flex-col items-center justify-center text-center gap-4"
                >
                  <div className="w-14 h-14 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <HeartHandshake className="w-7 h-7" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--pnh-text)]">همراه شما در هر قدم</h3>
                  <p className="text-[15px] text-[var(--pnh-text-muted)] leading-relaxed">
                    فضایی امن برای شنیده‌شدن، بدون قضاوت و با احترام کامل به تجربه شما.
                  </p>
                </Card>
              </StaggerItem>
            </StaggerGrid>
          </Container>
        </Section>

        {/* Bento Section: Three Value Cards */}
        <Section className="pb-16">
          <Container className="space-y-10">
            <Reveal className="text-center space-y-3">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">چرا پناه؟</h2>
              <p className="text-base text-[var(--pnh-text-muted)]">
                سه اصلی که هرگز از آن‌ها عبور نمی‌کنیم
              </p>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6" staggerDelay={0.1}>
              <StaggerItem>
                <Card variant="surface" interactive padding="lg" className="h-full text-start space-y-4">
                  <div className="w-12 h-12 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <FlaskConical className="w-6 h-6" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--pnh-text)]">کیفیت علمی</h3>
                  <p className="text-[15px] text-[var(--pnh-text-muted)] leading-relaxed">
                    محتوا و خدمات ما همیشه مبتنی بر شواهد علمی است.
                  </p>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" interactive padding="lg" className="h-full text-start space-y-4">
                  <div className="w-12 h-12 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Heart className="w-6 h-6" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--pnh-text)]">دغدغه‌مندی</h3>
                  <p className="text-[15px] text-[var(--pnh-text-muted)] leading-relaxed">
                    ما برای دیده‌شدن کار نمی‌کنیم، برای تاثیرگذاری کار می‌کنیم.
                  </p>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" interactive padding="lg" className="h-full text-start space-y-4">
                  <div className="w-12 h-12 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--pnh-text)]">امنیت روانی</h3>
                  <p className="text-[15px] text-[var(--pnh-text-muted)] leading-relaxed">
                    اینجا هیچ قضاوتی وجود ندارد.
                  </p>
                </Card>
              </StaggerItem>
            </StaggerGrid>
          </Container>
        </Section>
      </main>
      <Footer />
    </>
  );
}
