import React, { useCallback, useEffect, useState } from 'react';
import { Download, Image as ImageIcon, MessageSquarePlus, MessagesSquare, RefreshCw, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { SUPPORT_SECTIONS, SUPPORT_SECTION_LABELS, formatPersianBytes, isValidImageDataUrl } from '../lib/supportTicket';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  Select,
  Skeleton,
  StatusPill,
  Textarea,
  type BadgeTone,
} from '../ui';

export interface TicketAttachmentMeta {
  id: string;
  file_name?: string | null;
  mime_type: string;
  byte_size: number;
}

export interface TicketMessage {
  id: string;
  sender_role: 'user' | 'admin';
  body: string;
  created_at: string;
  attachments?: TicketAttachmentMeta[];
}

export interface SupportTicket {
  id: string;
  ticket_code?: string;
  subject: string;
  category: string;
  source?: string;
  status: 'open' | 'answered' | 'closed';
  created_at: string;
  updated_at: string;
  messages: TicketMessage[];
}

const CATEGORIES = SUPPORT_SECTIONS;
const CATEGORY_LABELS: Record<string, string> = SUPPORT_SECTION_LABELS;

function TicketAttachmentItem({ meta }: { meta: TicketAttachmentMeta }) {
  const [dataUrl, setDataUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setFailed(false);
      try {
        const { data, error } = await supabase.rpc('get_my_support_ticket_attachment', {
          p_attachment_id: meta.id,
        });
        if (!active) return;
        const raw =
          data && typeof data === 'object' && 'data_url' in data
            ? String((data as { data_url: unknown }).data_url || '')
            : '';
        if (error || !isValidImageDataUrl(raw)) {
          setFailed(true);
          return;
        }
        setDataUrl(raw);
      } catch {
        if (active) setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [meta.id]);

  const ext = meta.mime_type === 'image/png' ? 'png' : meta.mime_type === 'image/webp' ? 'webp' : 'jpg';
  const name = meta.file_name || `attachment.${ext}`;

  if (loading) {
    return (
      <div className="mt-2 inline-flex items-center gap-2 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] px-3 py-2 text-xs text-[var(--pnh-text-muted)]">
        <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
        <span>در حال بارگذاری تصویر پیوست…</span>
      </div>
    );
  }
  if (failed || !dataUrl) {
    return (
      <div className="mt-2 inline-flex items-center gap-2 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-error-border)] bg-[var(--pnh-error-bg)] px-3 py-2 text-xs text-[var(--pnh-error)]">
        <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
        <span>نمایش تصویر پیوست ممکن نشد.</span>
      </div>
    );
  }

  return (
    <div className="mt-2.5 space-y-1.5">
      <img
        src={dataUrl}
        alt={name}
        className="max-h-48 max-w-full rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-white object-contain"
      />
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--pnh-text-muted)]">
        <span>
          {name} · {formatPersianBytes(meta.byte_size)}
        </span>
        <a
          href={dataUrl}
          download={name}
          className="inline-flex items-center gap-1 text-[var(--pnh-primary-text)] underline"
        >
          <Download className="w-3 h-3" aria-hidden="true" />
          <span>دانلود</span>
        </a>
      </div>
    </div>
  );
}

const STATUS_META: Record<SupportTicket['status'], { label: string; tone: BadgeTone }> = {
  open: { label: 'در انتظار پاسخ', tone: 'pending' },
  answered: { label: 'پاسخ داده شده', tone: 'confirmed' },
  closed: { label: 'بسته شده', tone: 'neutral' },
};

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('fa-IR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Tehran',
  });
}

export function SupportTicketsSection() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // New ticket modal
  const [createOpen, setCreateOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<string>('general');
  const [body, setBody] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // Active ticket thread modal
  const [activeId, setActiveId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);
  const [replyError, setReplyError] = useState('');

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: rpcError } = await supabase.rpc('list_my_support_tickets');
      if (rpcError) throw rpcError;
      setTickets(Array.isArray(data) ? (data as SupportTicket[]) : []);
    } catch {
      setError('بارگذاری تیکت‌ها ممکن نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
    const onCreated = () => void loadTickets();
    window.addEventListener('panah:ticket-created', onCreated);
    return () => window.removeEventListener('panah:ticket-created', onCreated);
  }, [loadTickets]);

  useEffect(() => {
    if (window.location.hash === '#support-tickets') {
      document.getElementById('support-tickets')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const activeTicket = tickets.find((t) => t.id === activeId) ?? null;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (subject.trim().length < 3) {
      setCreateError('عنوان تیکت باید حداقل ۳ نویسه باشد.');
      return;
    }
    if (!body.trim()) {
      setCreateError('لطفاً متن پیام خود را وارد کنید.');
      return;
    }
    setCreating(true);
    setCreateError('');
    try {
      const { data, error: rpcError } = await supabase.rpc('create_support_ticket', {
        p_subject: subject.trim(),
        p_category: category,
        p_body: body.trim(),
      });
      if (rpcError) throw rpcError;
      setCreateOpen(false);
      setSubject('');
      setCategory('general');
      setBody('');
      await loadTickets();
      if (typeof data === 'string') setActiveId(data);
    } catch {
      setCreateError('ثبت تیکت انجام نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setCreating(false);
    }
  }

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTicket || !replyText.trim() || replying) return;
    setReplying(true);
    setReplyError('');
    try {
      const { error: rpcError } = await supabase.rpc('reply_my_support_ticket', {
        p_ticket_id: activeTicket.id,
        p_body: replyText.trim(),
      });
      if (rpcError) throw rpcError;
      setReplyText('');
      await loadTickets();
    } catch {
      setReplyError('ارسال پاسخ انجام نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setReplying(false);
    }
  }

  return (
    <Card id="support-tickets" variant="glass" padding="lg" className="space-y-5 scroll-mt-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessagesSquare className="w-5 h-5 text-[var(--pnh-primary-text)]" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-extrabold text-[var(--pnh-text)]">تیکت‌ها و پشتیبانی</h2>
            <p className="text-xs text-[var(--pnh-text-muted)]">
              سوال، درخواست یا پیگیری خود را ثبت کنید تا مستقیم با مدیریت در ارتباط باشید.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void loadTickets()}
            disabled={loading}
            aria-label="بروزرسانی تیکت‌ها"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              setCreateError('');
              setCreateOpen(true);
            }}
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            <span>ثبت تیکت جدید</span>
          </Button>
        </div>
      </div>

      {error && (
        <Alert tone="error">
          <div className="flex items-center justify-between gap-3">
            <span>{error}</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => void loadTickets()}>
              تلاش مجدد
            </Button>
          </div>
        </Alert>
      )}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-[var(--pnh-radius-md)]" />
          <Skeleton className="h-16 w-full rounded-[var(--pnh-radius-md)]" />
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          title="هنوز تیکتی ثبت نکرده‌اید"
          description="هر زمان سوالی درباره نوبت‌ها، پرداخت یا حساب کاربری داشتید، می‌توانید تیکت جدید ثبت کنید."
        />
      ) : (
        <div className="space-y-2.5">
          {tickets.map((t) => {
            const meta = STATUS_META[t.status] ?? STATUS_META.open;
            const lastMsg = t.messages[t.messages.length - 1];
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setReplyError('');
                  setReplyText('');
                  setActiveId(t.id);
                }}
                className="w-full text-start p-4 rounded-[var(--pnh-radius-md)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] hover:border-[var(--pnh-primary)] transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[var(--pnh-text)]">{t.subject}</span>
                  <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                </div>
                {lastMsg && (
                  <p className="text-xs text-[var(--pnh-text-muted)] line-clamp-1">
                    {lastMsg.sender_role === 'admin' ? 'پشتیبانی: ' : 'شما: '}
                    {lastMsg.body}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--pnh-text-muted)]">
                  <span>
                    {CATEGORY_LABELS[t.category] || t.category}
                    {t.ticket_code ? ` · ${t.ticket_code}` : ''}
                  </span>
                  <span>آخرین بروزرسانی: {formatDateTime(t.updated_at)}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Create Ticket Modal */}
      <Modal
        open={createOpen}
        onClose={() => !creating && setCreateOpen(false)}
        title="ثبت تیکت پشتیبانی"
        description="پیام شما مستقیماً در پنل مدیریت ثبت می‌شود و پاسخ آن در همین بخش نمایش داده خواهد شد."
        closeLabel="بستن"
        size="sm"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label="دسته‌بندی" htmlFor="ticket-category">
            <Select
              id="ticket-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={creating}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="موضوع تیکت" htmlFor="ticket-subject">
            <Input
              id="ticket-subject"
              type="text"
              maxLength={200}
              required
              placeholder="مثلاً: سوال درباره تغییر زمان جلسه"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={creating}
            />
          </Field>

          <Field label="متن پیام" htmlFor="ticket-body">
            <Textarea
              id="ticket-body"
              rows={4}
              maxLength={2000}
              required
              placeholder="توضیحات خود را اینجا بنویسید..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={creating}
            />
          </Field>

          {createError && <Alert tone="error">{createError}</Alert>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setCreateOpen(false)}
              disabled={creating}
            >
              انصراف
            </Button>
            <Button type="submit" variant="primary" loading={creating}>
              ثبت تیکت
            </Button>
          </div>
        </form>
      </Modal>

      {/* Ticket Conversation Modal */}
      <Modal
        open={Boolean(activeTicket)}
        onClose={() => !replying && setActiveId(null)}
        title={activeTicket?.subject ?? ''}
        description={
          activeTicket
            ? `${CATEGORY_LABELS[activeTicket.category] || activeTicket.category}${
                activeTicket.ticket_code ? ` · ${activeTicket.ticket_code}` : ''
              } · ${(STATUS_META[activeTicket.status] ?? STATUS_META.open).label}`
            : undefined
        }
        closeLabel="بستن"
        size="md"
      >
        {activeTicket && (
          <div className="space-y-4">
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pe-1">
              {activeTicket.messages.map((m) => {
                const isAdmin = m.sender_role === 'admin';
                return (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-[var(--pnh-radius-md)] border ${
                      isAdmin
                        ? 'bg-[var(--pnh-primary-soft,var(--pnh-surface-elevated))] border-[var(--pnh-primary)]/40'
                        : 'bg-[var(--pnh-surface)] border-[var(--pnh-border)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
                      <span className="font-bold text-[var(--pnh-text)]">
                        {isAdmin ? 'پشتیبانی پناه' : 'شما'}
                      </span>
                      <span className="text-[var(--pnh-text-muted)]">
                        {formatDateTime(m.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--pnh-text)] whitespace-pre-wrap leading-relaxed">
                      {m.body}
                    </p>
                    {Array.isArray(m.attachments) &&
                      m.attachments.map((att) => (
                        <React.Fragment key={att.id}>
                          <TicketAttachmentItem meta={att} />
                        </React.Fragment>
                      ))}
                  </div>
                );
              })}
            </div>

            {activeTicket.status === 'closed' ? (
              <Alert tone="info">
                این تیکت بسته شده است. در صورت نیاز می‌توانید تیکت جدیدی ثبت کنید.
              </Alert>
            ) : (
              <form onSubmit={handleReply} className="space-y-3 pt-2 border-t border-[var(--pnh-divider)]">
                <Field label="ارسال پاسخ جدید" htmlFor="ticket-reply">
                  <Textarea
                    id="ticket-reply"
                    rows={3}
                    maxLength={2000}
                    required
                    placeholder="پیام خود را بنویسید..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    disabled={replying}
                  />
                </Field>
                {replyError && <Alert tone="error">{replyError}</Alert>}
                <div className="flex justify-end">
                  <Button type="submit" variant="primary" loading={replying}>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>ارسال پیام</span>
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </Card>
  );
}
