import React, { useState } from 'react';
import { Bug, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Alert, Button, Field, Input, Modal, Select, Textarea } from '../ui';

const CATEGORIES = [
  { value: 'ui', label: 'ظاهر و رابط کاربری' },
  { value: 'booking', label: 'رزرو نوبت' },
  { value: 'payment', label: 'پرداخت' },
  { value: 'account', label: 'ورود و حساب کاربری' },
  { value: 'performance', label: 'کندی یا خطای فنی' },
  { value: 'other', label: 'سایر موارد' },
] as const;

interface BugReportModalProps {
  open: boolean;
  onClose: () => void;
}

export function BugReportModal({ open, onClose }: BugReportModalProps) {
  const [category, setCategory] = useState<string>('ui');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleClose() {
    if (submitting) return;
    onClose();
    setTimeout(() => {
      setSubmitted(false);
      setError('');
      setDescription('');
      setContact('');
      setCategory('ui');
    }, 200);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = description.trim();
    if (trimmed.length < 5) {
      setError('لطفاً حداقل ۵ نویسه درباره مشکل بنویسید.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const { error: rpcError } = await supabase.rpc('submit_bug_report', {
        p_source: 'landing',
        p_category: category,
        p_description: trimmed,
        p_contact: contact.trim() || null,
        p_page_url: typeof window !== 'undefined' ? window.location.href : null,
        p_user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      });
      if (rpcError) throw rpcError;
      setSubmitted(true);
    } catch {
      setError('ثبت گزارش با خطا مواجه شد. لطفاً اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        <span className="inline-flex items-center gap-2">
          <Bug className="w-5 h-5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
          <span>گزارش باگ یا مشکل فنی</span>
        </span>
      }
      description="اگر در هر بخش از سایت با خطا یا مشکل روبه‌رو شدید، اینجا ثبت کنید تا مستقیماً توسط تیم مدیریت بررسی شود."
      closeLabel="بستن"
      size="sm"
    >
      {submitted ? (
        <div className="space-y-4 py-2 text-center">
          <CheckCircle2 className="w-12 h-12 mx-auto text-[var(--pnh-primary-text)]" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-base font-bold text-[var(--pnh-text)]">گزارش شما با موفقیت ثبت شد</p>
            <p className="text-sm text-[var(--pnh-text-muted)]">
              ممنون از همراهی شما. این گزارش در پنل مدیریت ثبت شده و در اسرع وقت بررسی می‌شود.
            </p>
          </div>
          <Button variant="primary" onClick={handleClose} className="w-full">
            بستن
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="دسته‌بندی مشکل" htmlFor="bug-category">
            <Select
              id="bug-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={submitting}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="شرح مشکل"
            htmlFor="bug-description"
            hint="لطفاً توضیح دهید چه کاری انجام دادید و چه خطایی دیدید. (حداقل ۵ نویسه)"
          >
            <Textarea
              id="bug-description"
              rows={4}
              maxLength={2000}
              required
              placeholder="مثلاً: هنگام کلیک روی دکمه رزرو، صفحه باز نشد..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field
            label="راه ارتباطی (اختیاری)"
            htmlFor="bug-contact"
            hint="در صورت نیاز به پیگیری، ایمیل یا شماره تماس خود را وارد کنید."
          >
            <Input
              id="bug-contact"
              type="text"
              maxLength={150}
              placeholder="ایمیل یا شماره تماس"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              disabled={submitting}
            />
          </Field>

          {error && <Alert tone="error">{error}</Alert>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose} disabled={submitting}>
              انصراف
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              ثبت گزارش
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
