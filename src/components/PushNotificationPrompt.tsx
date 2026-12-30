import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { enableWebPush, isPushSupported } from '../lib/webPush';
import { useAuth } from '../context/AuthContext';
import { Button } from '../ui';

const DISMISS_KEY = 'panah_push_prompt_dismissed';

export function PushNotificationPrompt() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isPushSupported()) return;
    if (Notification.permission !== 'default') return;
    if (localStorage.getItem(DISMISS_KEY) === '1') return;

    const timer = window.setTimeout(() => setVisible(true), 4000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
  }

  async function handleEnable() {
    setBusy(true);
    const res = await enableWebPush(user ? 'client' : 'guest');
    setBusy(false);
    if (res.ok || res.status === 'denied') {
      localStorage.setItem(DISMISS_KEY, '1');
      setVisible(false);
    }
  }

  return (
    <aside
      aria-label="فعال‌سازی اعلان‌های پناه"
      className="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] inset-x-4 sm:bottom-[calc(24px+env(safe-area-inset-bottom))] sm:left-[calc(24px+env(safe-area-inset-left))] sm:right-auto sm:max-w-sm z-40 rounded-[var(--pnh-radius-lg)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)]/95 backdrop-blur-md p-4 shadow-[var(--pnh-shadow-lg)]"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-[var(--pnh-primary)]/15 text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1.5 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-bold text-[var(--pnh-text)]">اعلان‌های پناه را فعال کنید</p>
            <button
              type="button"
              onClick={dismiss}
              aria-label="بستن"
              className="text-[var(--pnh-text-muted)] hover:text-[var(--pnh-text)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[var(--pnh-text-muted)] leading-relaxed">
            برای اطلاع از زمان نوبت‌ها، مقالات جدید و کارگاه‌های پناه، اجازه ارسال اعلان مرورگر را بدهید.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <Button type="button" variant="primary" size="sm" loading={busy} onClick={handleEnable}>
              فعال‌سازی اعلان‌ها
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={dismiss} disabled={busy}>
              بعداً
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
