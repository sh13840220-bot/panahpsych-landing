import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Copy, Headset, ImagePlus, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Field, Input, Modal, Select, Textarea } from '../ui';
import {
  SUPPORT_SECTIONS,
  SUPPORT_SECTION_LABELS,
  compressSupportImage,
  detectLandingSupportSection,
  formatPersianBytes,
  safePageUrl,
  type PreparedAttachment,
  type SupportSectionKey,
} from '../lib/supportTicket';

interface SupportTicketModalProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
  search: string;
}

interface SubmitSuccess {
  ticketCode: string;
  sectionLabel: string;
  isAuthenticated: boolean;
}

export function SupportTicketModal({ open, onClose, pathname, search }: SupportTicketModalProps) {
  const { user } = useAuth();
  const [autoDetectedSection, setAutoDetectedSection] = useState<SupportSectionKey>(() =>
    detectLandingSupportSection(pathname, search),
  );
  const [section, setSection] = useState<SupportSectionKey>(() =>
    detectLandingSupportSection(pathname, search),
  );
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [attachment, setAttachment] = useState<PreparedAttachment | null>(null);
  const [processingImage, setProcessingImage] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<SubmitSuccess | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const detected = detectLandingSupportSection(pathname, search);
    setAutoDetectedSection(detected);
    setSection(detected);
    setError('');
    setSuccess(null);
    setCopiedCode(false);
  }, [open, pathname, search]);

  function handleClose() {
    if (submitting) return;
    onClose();
    window.setTimeout(() => {
      setError('');
      setSuccess(null);
      setCopiedCode(false);
      setDescription('');
      setAttachment(null);
      setDragging(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 180);
  }

  async function handleFile(file: File | null | undefined) {
    if (!file) return;
    setError('');
    setProcessingImage(true);
    try {
      const prepared = await compressSupportImage(file);
      setAttachment(prepared);
    } catch (err) {
      setAttachment(null);
      setError(err instanceof Error ? err.message : 'بارگذاری تصویر با خطا مواجه شد.');
    } finally {
      setProcessingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void handleFile(file);
          return;
        }
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = description.trim();
    if (trimmed.length < 5) {
      setError('لطفاً حداقل ۵ نویسه درباره درخواست یا مشکل خود بنویسید.');
      return;
    }
    if (processingImage) {
      setError('لطفاً تا پایان آماده‌سازی تصویر صبر کنید.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { supabase } = await import('../lib/supabase');
      const { data, error: rpcError } = await supabase.rpc('submit_support_ticket', {
        p_source: 'landing',
        p_category: section,
        p_description: trimmed,
        p_subject: null,
        p_contact: user?.email || contact.trim() || null,
        p_page_url: safePageUrl(),
        p_user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
        p_attachment_name: attachment?.fileName || null,
        p_attachment_data_url: attachment?.dataUrl || null,
      });
      if (rpcError) throw rpcError;

      const payload = data && typeof data === 'object' ? (data as { ticket_code?: unknown; is_authenticated?: unknown }) : {};
      setSuccess({
        ticketCode: typeof payload.ticket_code === 'string' ? payload.ticket_code : '',
        sectionLabel: SUPPORT_SECTION_LABELS[section] || section,
        isAuthenticated: Boolean(payload.is_authenticated || user),
      });
      window.dispatchEvent(new CustomEvent('panah:ticket-created'));
    } catch (err) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : '';
      if (msg.includes('rate_limited')) {
        setError('تعداد تیکت‌های ارسالی شما در یک ساعت گذشته به سقف رسیده است. کمی بعد دوباره تلاش کنید.');
      } else if (msg.includes('invalid_attachment_type')) {
        setError('فرمت تصویر پیوست معتبر نیست. فقط JPG، PNG و WebP مجاز هستند.');
      } else if (msg.includes('invalid_attachment_size')) {
        setError('حجم تصویر پیوست بیش از حد مجاز است.');
      } else if (msg.includes('invalid_body')) {
        setError('توضیحات باید بین ۵ تا ۲۰۰۰ نویسه باشد.');
      } else {
        setError('ثبت تیکت انجام نشد. لطفاً اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const activeOption = SUPPORT_SECTIONS.find((s) => s.value === section) ?? SUPPORT_SECTIONS[0];

  return (
    <Modal
      open={open}
      onClose={handleClose}
      sheetOnMobile
      closeLabel="بستن"
      size="sm"
      title={
        <span className="inline-flex items-center gap-2">
          <Headset className="w-5 h-5 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
          <span>پشتیبانی آنلاین و ثبت تیکت</span>
        </span>
      }
      description="توضیح خود را بنویسید و در صورت نیاز تصویر پیوست کنید تا مستقیماً به پنل مدیریت ارسال شود."
    >
      {success ? (
        <div className="space-y-4 py-2 text-center">
          <CheckCircle2 className="w-12 h-12 mx-auto text-[var(--pnh-primary-text)]" aria-hidden="true" />
          <div className="space-y-1.5">
            <p className="text-base font-bold text-[var(--pnh-text)]">تیکت شما با موفقیت ثبت شد</p>
            <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
              {success.isAuthenticated
                ? `درخواست شما در بخش «${success.sectionLabel}» ثبت شد و پاسخ آن در بخش تیکت‌های پنل کاربری نمایش داده می‌شود.`
                : `درخواست شما در بخش «${success.sectionLabel}» مستقیماً در پنل مدیریت پناه ثبت شد و در اسرع وقت بررسی می‌شود.`}
            </p>
          </div>
          {success.ticketCode && (
            <div className="inline-flex items-center gap-2 rounded-[var(--pnh-radius-pill)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] px-4 py-2 text-xs font-bold text-[var(--pnh-text)]">
              <span>کد پیگیری:</span>
              <bdi dir="ltr" className="font-mono text-sm">
                {success.ticketCode}
              </bdi>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(success.ticketCode);
                    setCopiedCode(true);
                  } catch {
                    setCopiedCode(false);
                  }
                }}
                aria-label="کپی کد پیگیری"
                className="inline-flex items-center justify-center rounded-full p-1 hover:bg-[var(--pnh-surface-muted)] cursor-pointer"
              >
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-[var(--pnh-success)]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[var(--pnh-text-muted)]" aria-hidden="true" />
                )}
              </button>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            {success.isAuthenticated ? (
              <Button as={Link} to="/dashboard#support-tickets" variant="secondary" className="flex-1" onClick={handleClose}>
                مشاهده در پنل کاربری
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  setSuccess(null);
                  setDescription('');
                  setAttachment(null);
                  setCopiedCode(false);
                }}
              >
                ثبت تیکت دیگر
              </Button>
            )}
            <Button type="button" variant="primary" className="flex-1" onClick={handleClose}>
              بستن
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} onPaste={handlePaste} className="space-y-4">
          <Field
            label={
              <span className="inline-flex flex-wrap items-center gap-2">
                <span>بخش مربوطه</span>
                {section === autoDetectedSection && (
                  <span className="inline-flex items-center gap-1 rounded-[var(--pnh-radius-pill)] bg-[var(--pnh-success-bg)] border border-[var(--pnh-success-border)] px-2 py-0.5 text-[11px] font-semibold text-[var(--pnh-success)]">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>انتخاب خودکار</span>
                  </span>
                )}
              </span>
            }
            htmlFor="landing-support-section"
          >
            <Select
              id="landing-support-section"
              value={section}
              onChange={(e) => setSection(e.target.value as SupportSectionKey)}
              disabled={submitting}
            >
              {SUPPORT_SECTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="توضیحات"
            htmlFor="landing-support-description"
            hint={`${description.length.toLocaleString('fa-IR')} / ۲٬۰۰۰ نویسه`}
          >
            <Textarea
              id="landing-support-description"
              rows={4}
              maxLength={2000}
              required
              placeholder={activeOption.placeholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field
            label="تصویر پیوست (اختیاری)"
            htmlFor="landing-support-image"
            hint="JPG، PNG یا WebP تا ۱۰ مگابایت · امکان کشیدن و رها کردن یا Paste اسکرین‌شات"
          >
            <input
              ref={fileInputRef}
              id="landing-support-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={submitting || processingImage}
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
            {attachment ? (
              <div className="flex items-center gap-3 rounded-[var(--pnh-radius-md)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] p-2.5">
                <img
                  src={attachment.dataUrl}
                  alt="پیش‌نمایش تصویر پیوست"
                  className="h-14 w-14 shrink-0 rounded-[var(--pnh-radius-sm)] object-cover border border-[var(--pnh-border)] bg-white"
                />
                <div className="min-w-0 flex-1 text-start">
                  <p className="truncate text-xs font-bold text-[var(--pnh-text)]">
                    {attachment.fileName}
                  </p>
                  <p className="text-[11px] text-[var(--pnh-text-muted)]">
                    {formatPersianBytes(attachment.byteSize)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAttachment(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  disabled={submitting}
                  aria-label="حذف تصویر پیوست"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-[var(--pnh-text-muted)] hover:text-[var(--pnh-error)] hover:border-[var(--pnh-error-border)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={submitting || processingImage}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  void handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`flex w-full items-center justify-center gap-2 rounded-[var(--pnh-radius-md)] border border-dashed px-4 py-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  dragging
                    ? 'border-[var(--pnh-primary-strong)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-text)]'
                    : 'border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] text-[var(--pnh-text-muted)] hover:border-[var(--pnh-primary-strong)] hover:text-[var(--pnh-text)]'
                }`}
              >
                <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{processingImage ? 'در حال بهینه‌سازی تصویر…' : 'انتخاب یا رها کردن تصویر / اسکرین‌شات'}</span>
              </button>
            )}
          </Field>

          {!user ? (
            <Field
              label="راه ارتباطی (اختیاری)"
              htmlFor="landing-support-contact"
              hint="برای دریافت پاسخ پشتیبانی، ایمیل یا شماره تماس خود را وارد کنید."
            >
              <Input
                id="landing-support-contact"
                type="text"
                maxLength={150}
                placeholder="ایمیل یا شماره تماس"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                disabled={submitting}
              />
            </Field>
          ) : (
            user.email && (
              <p className="text-[11px] text-[var(--pnh-text-muted)]">
                ارسال از حساب: <bdi dir="ltr">{user.email}</bdi> · پاسخ در پنل کاربری نمایش داده می‌شود.
              </p>
            )
          )}

          {error && <Alert tone="error">{error}</Alert>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose} disabled={submitting}>
              انصراف
            </Button>
            <Button type="submit" variant="primary" loading={submitting} disabled={processingImage}>
              ارسال تیکت پشتیبانی
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
