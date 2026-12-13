import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const src = readFileSync('src/booking/clientAppointments.ts', 'utf8')
  .replace(/^import .*$/m, '')
  .replace(/export /g, '');

const mod = new Function(
  `${stripTypeScriptTypes(src)}
  return {
    mapAppointmentStatuses,
    getAppointmentCategory,
    getPaymentBadge,
    getAppointmentBadge
  };`
)();

const {
  mapAppointmentStatuses,
  getAppointmentCategory,
  getPaymentBadge,
  getAppointmentBadge,
} = mod;

const nowMs = Date.parse('2026-12-13T12:00:00Z');

// 1. Explicit completed status from RPC
const completedPayment = {
  status: 'confirmed',
  starts_at: '2026-12-10T10:00:00Z',
  duration_minutes: 45,
  expires_at: '2026-12-10T09:00:00Z',
};
assert.equal(getAppointmentCategory(completedPayment, 'completed', nowMs), 'completed');
assert.deepEqual(getAppointmentBadge(completedPayment, 'completed', nowMs), {
  label: 'برگزارشده',
  tone: 'success',
});

// 2. Past confirmed appointment WITHOUT explicit completed status -> awaiting_resolution, never upcoming or completed
const pastConfirmedPayment = {
  status: 'confirmed',
  starts_at: '2026-12-10T10:00:00Z',
  duration_minutes: 45,
  expires_at: '2026-12-10T09:00:00Z',
};
assert.equal(getAppointmentCategory(pastConfirmedPayment, 'confirmed', nowMs), 'awaiting_resolution');
assert.deepEqual(getAppointmentBadge(pastConfirmedPayment, 'confirmed', nowMs), {
  label: 'در انتظار ثبت نتیجه جلسه',
  tone: 'warning',
});

// 2b. Confirmed payment when RPC status is unavailable -> never claim session is confirmed
assert.equal(getAppointmentCategory(pastConfirmedPayment, undefined, nowMs), 'awaiting_resolution');
assert.deepEqual(getAppointmentBadge(pastConfirmedPayment, undefined, nowMs), {
  label: 'وضعیت جلسه در دسترس نیست',
  tone: 'muted',
});
assert.deepEqual(getPaymentBadge(pastConfirmedPayment, nowMs), {
  label: 'پرداخت قطعی',
  tone: 'success',
});

// 3. Expired unpaid booking -> never upcoming, accessible under 'all' ('other')
const expiredUnpaid = {
  status: 'waiting',
  starts_at: '2026-12-15T10:00:00Z',
  duration_minutes: 45,
  expires_at: '2026-12-13T11:00:00Z',
};
assert.equal(getAppointmentCategory(expiredUnpaid, undefined, nowMs), 'other');
assert.deepEqual(getPaymentBadge(expiredUnpaid, nowMs), {
  label: 'مهلت پرداخت تمام شد',
  tone: 'muted',
});
assert.deepEqual(getAppointmentBadge(expiredUnpaid, undefined, nowMs), {
  label: 'نوبت ثبت نشد',
  tone: 'muted',
});

// 4. Rejected payment -> never presented as canceled therapy session or in 'cancelled'
const rejectedPayment = {
  status: 'rejected',
  starts_at: '2026-12-15T10:00:00Z',
  duration_minutes: 60,
  expires_at: '2026-12-14T10:00:00Z',
};
assert.equal(getAppointmentCategory(rejectedPayment, undefined, nowMs), 'other');
assert.deepEqual(getPaymentBadge(rejectedPayment, nowMs), {
  label: 'پرداخت تأیید نشد',
  tone: 'danger',
});
assert.deepEqual(getAppointmentBadge(rejectedPayment, undefined, nowMs), {
  label: 'نوبت ثبت نشد',
  tone: 'muted',
});

// 5. Canceled appointment independently of confirmed payment
const canceledWithPaid = {
  status: 'confirmed',
  starts_at: '2026-12-15T10:00:00Z',
  duration_minutes: 60,
  expires_at: '2026-12-14T10:00:00Z',
};
assert.equal(getAppointmentCategory(canceledWithPaid, 'canceled', nowMs), 'cancelled');
assert.deepEqual(getAppointmentBadge(canceledWithPaid, 'canceled', nowMs), {
  label: 'جلسه لغو شده',
  tone: 'danger',
});
assert.deepEqual(getPaymentBadge(canceledWithPaid, nowMs), {
  label: 'پرداخت قطعی',
  tone: 'success',
});

// 6. Upcoming confirmed appointment and active waiting appointment
const futureConfirmed = {
  status: 'confirmed',
  starts_at: '2026-12-15T10:00:00Z',
  duration_minutes: 45,
  expires_at: '2026-12-14T10:00:00Z',
};
assert.equal(getAppointmentCategory(futureConfirmed, 'confirmed', nowMs), 'upcoming');
assert.deepEqual(getAppointmentBadge(futureConfirmed, 'confirmed', nowMs), {
  label: 'جلسه تأیید شده',
  tone: 'success',
});

const activeWaiting = {
  status: 'waiting',
  starts_at: '2026-12-15T10:00:00Z',
  duration_minutes: 45,
  expires_at: '2026-12-13T12:10:00Z',
};
assert.equal(getAppointmentCategory(activeWaiting, undefined, nowMs), 'upcoming');

// 6b. Future confirmed payment with unavailable RPC status -> never claim confirmed
assert.equal(getAppointmentCategory(futureConfirmed, undefined, nowMs), 'upcoming');
assert.deepEqual(getAppointmentBadge(futureConfirmed, undefined, nowMs), {
  label: 'وضعیت جلسه در دسترس نیست',
  tone: 'muted',
});
assert.deepEqual(getPaymentBadge(futureConfirmed, nowMs), {
  label: 'پرداخت قطعی',
  tone: 'success',
});

// 6c. Late payment -> excluded from upcoming, shown under awaiting_resolution
const latePayment = {
  status: 'late',
  starts_at: '2026-12-15T10:00:00Z',
  duration_minutes: 45,
  expires_at: '2026-12-13T11:30:00Z',
};
assert.equal(getAppointmentCategory(latePayment, undefined, nowMs), 'awaiting_resolution');
assert.deepEqual(getAppointmentBadge(latePayment, undefined, nowMs), {
  label: 'نیاز به پیگیری پرداخت',
  tone: 'warning',
});

// 7. Category counts consistency
const sample = [
  { item: completedPayment, status: 'completed' },
  { item: pastConfirmedPayment, status: 'confirmed' },
  { item: expiredUnpaid, status: undefined },
  { item: rejectedPayment, status: undefined },
  { item: canceledWithPaid, status: 'canceled' },
  { item: futureConfirmed, status: 'confirmed' },
];
const counts = sample.reduce(
  (acc, entry) => {
    const cat = getAppointmentCategory(entry.item, entry.status, nowMs);
    if (cat !== 'other') acc[cat] += 1;
    acc.all += 1;
    return acc;
  },
  { all: 0, upcoming: 0, awaiting_resolution: 0, completed: 0, cancelled: 0 }
);
assert.deepEqual(counts, {
  all: 6,
  upcoming: 1,
  awaiting_resolution: 1,
  completed: 1,
  cancelled: 1,
});

// 8. RPC failure / invalid payload handling
assert.deepEqual(mapAppointmentStatuses(null, new Error('rpc unavailable')), {});
assert.deepEqual(mapAppointmentStatuses([{ payment_id: 'p1', appointment_status: 'unknown' }], null), {});
assert.deepEqual(
  mapAppointmentStatuses(
    [
      { payment_id: 'p1', appointment_status: 'completed' },
      { payment_id: 'p2', appointment_status: 'canceled' },
    ],
    null
  ),
  { p1: 'completed', p2: 'canceled' }
);

console.log('Client appointment categorization tests passed');
