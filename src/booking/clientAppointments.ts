import type { Payment } from './visits';

export type AppointmentFilter =
  | 'all'
  | 'upcoming'
  | 'awaiting_resolution'
  | 'completed'
  | 'cancelled';
export type AppointmentCategory = Exclude<AppointmentFilter, 'all'> | 'other';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'canceled';

export type AppointmentStatusRow = {
  payment_id: string;
  appointment_status: string;
};

export type StatusBadge = {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'muted';
};

export const paymentStatusLabels: Record<Payment['status'], string> = {
  waiting: 'در انتظار پرداخت',
  review: 'در حال بررسی پرداخت',
  late: 'نیاز به پیگیری',
  confirmed: 'پرداخت قطعی',
  rejected: 'پرداخت تأیید نشد',
  cancelled: 'پرداخت لغو شده',
};

export function normalizeAppointmentStatus(value: unknown): AppointmentStatus | undefined {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim().toLowerCase();
  if (
    normalized === 'pending' ||
    normalized === 'confirmed' ||
    normalized === 'completed' ||
    normalized === 'canceled'
  ) {
    return normalized;
  }
  return undefined;
}

export function mapAppointmentStatuses(
  rows: unknown,
  error?: unknown
): Record<string, AppointmentStatus> {
  if (error || !Array.isArray(rows)) {
    return {};
  }

  const mapped: Record<string, AppointmentStatus> = {};
  for (const row of rows as Partial<AppointmentStatusRow>[]) {
    if (typeof row?.payment_id !== 'string' || !row.payment_id) continue;
    const status = normalizeAppointmentStatus(row.appointment_status);
    if (status) {
      mapped[row.payment_id] = status;
    }
  }
  return mapped;
}

export function isExpiredWaiting(
  item: Pick<Payment, 'status' | 'expires_at'>,
  nowMs: number
): boolean {
  return item.status === 'waiting' && Date.parse(item.expires_at) <= nowMs;
}

export function getAppointmentCategory(
  item: Pick<Payment, 'status' | 'starts_at' | 'duration_minutes' | 'expires_at'>,
  appointmentStatus: AppointmentStatus | undefined,
  nowMs: number
): AppointmentCategory {
  if (appointmentStatus === 'canceled' || item.status === 'cancelled') {
    return 'cancelled';
  }
  if (appointmentStatus === 'completed') {
    return 'completed';
  }
  if (item.status === 'rejected' || isExpiredWaiting(item, nowMs)) {
    return 'other';
  }
  if (item.status === 'late') {
    return 'awaiting_resolution';
  }
  const endsAtMs = Date.parse(item.starts_at) + item.duration_minutes * 60000;
  if (endsAtMs <= nowMs) {
    return 'awaiting_resolution';
  }
  return 'upcoming';
}

export function getPaymentBadge(
  item: Pick<Payment, 'status' | 'expires_at'>,
  nowMs: number
): StatusBadge {
  if (isExpiredWaiting(item, nowMs)) {
    return { label: 'مهلت پرداخت تمام شد', tone: 'muted' };
  }
  if (item.status === 'confirmed') {
    return { label: paymentStatusLabels.confirmed, tone: 'success' };
  }
  if (item.status === 'cancelled' || item.status === 'rejected') {
    return { label: paymentStatusLabels[item.status], tone: 'danger' };
  }
  return { label: paymentStatusLabels[item.status], tone: 'warning' };
}

export function getAppointmentBadge(
  item: Pick<Payment, 'status' | 'starts_at' | 'duration_minutes' | 'expires_at'>,
  appointmentStatus: AppointmentStatus | undefined,
  nowMs: number
): StatusBadge {
  if (appointmentStatus === 'completed') {
    return { label: 'برگزارشده', tone: 'success' };
  }
  if (appointmentStatus === 'canceled') {
    return { label: 'جلسه لغو شده', tone: 'danger' };
  }
  if (item.status === 'rejected' || isExpiredWaiting(item, nowMs)) {
    return { label: 'نوبت ثبت نشد', tone: 'muted' };
  }
  if (item.status === 'cancelled') {
    return { label: 'نوبت لغو شده', tone: 'danger' };
  }
  if (item.status === 'late') {
    return { label: 'نیاز به پیگیری پرداخت', tone: 'warning' };
  }
  const endsAtMs = Date.parse(item.starts_at) + item.duration_minutes * 60000;
  if (appointmentStatus === 'confirmed') {
    if (endsAtMs <= nowMs) {
      return { label: 'در انتظار ثبت نتیجه جلسه', tone: 'warning' };
    }
    return { label: 'جلسه تأیید شده', tone: 'success' };
  }
  if (!appointmentStatus && item.status === 'confirmed') {
    return { label: 'وضعیت جلسه در دسترس نیست', tone: 'muted' };
  }
  if (appointmentStatus === 'pending') {
    return { label: 'در انتظار تأیید جلسه', tone: 'warning' };
  }
  if (endsAtMs <= nowMs) {
    return { label: 'در انتظار تعیین وضعیت', tone: 'warning' };
  }
  return { label: 'در انتظار قطعی‌شدن نوبت', tone: 'muted' };
}
