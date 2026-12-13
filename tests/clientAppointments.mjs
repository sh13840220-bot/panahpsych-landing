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
assert.equal(getAppointmentCategory(completedPayment, 'completed'), 'completed');
assert.deepEqual(getAppointmentBadge(completedPayment, 'completed', nowMs), {
  label: 'برگزارشده',
  tone: 'success',
});

// 2. Past confirmed appointment WITHOUT explicit completed status -> never inferred as completed
const pastConfirmedPayment = {
  status: 'confirmed',
  starts_at: '2026-12-10T10:00:00Z',
  duration_minutes: 45,
  expires_at: '2026-12-10T09:00:00Z',
};
assert.equal(getAppointmentCategory(pastConfirmedPayment, 'confirmed'), 'upcoming');
assert.deepEqual(getAppointmentBadge(pastConfirmedPayment, 'confirmed', nowMs), {
  label: 'در انتظار ثبت نتیجه جلسه',
  tone: 'warning',
});
// Same behavior when RPC row is absent / unavailable
assert.equal(getAppointmentCategory(pastConfirmedPayment, undefined), 'upcoming');
assert.deepEqual(getAppointmentBadge(pastConfirmedPayment, undefined, nowMs), {
  label: 'در انتظار ثبت نتیجه جلسه',
  tone: 'warning',
});

// 3. Canceled appointment independently of confirmed payment
const canceledWithPaid = {
  status: 'confirmed',
  starts_at: '2026-12-15T10:00:00Z',
  duration_minutes: 60,
  expires_at: '2026-12-14T10:00:00Z',
};
assert.equal(getAppointmentCategory(canceledWithPaid, 'canceled'), 'cancelled');
assert.deepEqual(getAppointmentBadge(canceledWithPaid, 'canceled', nowMs), {
  label: 'جلسه لغو شده',
  tone: 'danger',
});
assert.deepEqual(getPaymentBadge(canceledWithPaid, nowMs), {
  label: 'پرداخت قطعی',
  tone: 'success',
});

// 4. Upcoming confirmed appointment
const futureConfirmed = {
  status: 'confirmed',
  starts_at: '2026-12-15T10:00:00Z',
  duration_minutes: 45,
  expires_at: '2026-12-14T10:00:00Z',
};
assert.equal(getAppointmentCategory(futureConfirmed, 'confirmed'), 'upcoming');
assert.deepEqual(getAppointmentBadge(futureConfirmed, 'confirmed', nowMs), {
  label: 'جلسه تأیید شده',
  tone: 'success',
});

// 5. RPC failure / invalid payload handling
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
