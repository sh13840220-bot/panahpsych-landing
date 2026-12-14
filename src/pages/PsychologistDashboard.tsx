import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Button, Card, Container } from '../ui';

export default function PsychologistDashboard() {
  useEffect(() => {
    window.location.replace('https://app.panahpsych.ir');
  }, []);

  return (
    <main className="flex-1 flex items-center justify-center pt-[120px] pb-20">
      <Container size="sm">
        <Card variant="glass" padding="lg" className="text-center space-y-4">
          <Loader2 className="w-7 h-7 mx-auto animate-spin text-[var(--pnh-primary-text)]" aria-hidden="true" />
          <p className="text-lg font-semibold text-[var(--pnh-text)]">
            پنل درمانگران به سامانه اختصاصی منتقل شده است. در حال انتقال...
          </p>
          <Button as="a" href="https://app.panahpsych.ir" variant="link" size="sm">
            ورود به سامانه درمانگران (app.panahpsych.ir)
          </Button>
        </Card>
      </Container>
    </main>
  );
}
