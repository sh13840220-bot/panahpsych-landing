import assert from 'node:assert/strict';
import { workshops, roles } from './workshop-db.mjs';
const { db, call, create, event, pay } = await workshops();
const { teacher: t, student: u, applicant: v, admin: a } = roles;
const act = (user, kind, target, value = '', amount) =>
  call(user, 'workshop_action', kind, target, JSON.stringify({ value, amount }));
const fin = (user, id = null, admin = false) => call(user, 'workshop_finance', id, admin);
const enroll = async (user, id, provider = 'zibal') => {
  const w = await event(user, id);
  const oid = await call(user, 'workshop_join', id, JSON.stringify(w.profile), w.price);
  await pay(user, oid, provider);
  return oid;
};
const w = await create(t, { price: 800000, capacity: 1 });
assert.equal((await fin(t)).rate, 10);
assert.equal((await fin(v)).rate, 15);
await assert.rejects(fin(u, null, true), /forbidden/);
const oid = await enroll(u, w);
await act(u, 'preference', w, 'yes');
await db.query("update workshop_private.events set starts=now()+interval '10 hours' where id=$1", [w]);
assert.equal((await fin(u, w)).percent, 100);
await db.query("update workshop_private.orders set confirmed_at=now()-interval '30 days' where id=$1", [oid]);
for (const [hours, percent] of [
  [10, 0],
  [25, 50],
  [49, 75],
  [73, 100],
]) {
  await db.query("update workshop_private.events set starts=now()+$2::int*interval '1 hour' where id=$1", [
    w,
    hours,
  ]);
  assert.equal((await fin(u, w)).percent, percent);
}
await db.query("update workshop_private.events set starts=now()+interval '60 hours' where id=$1", [w]);
assert.equal((await fin(u, w)).percent, 75);
await act(u, 'leave', w, '75');
assert.equal((await fin(u)).account.wallet, 600000);
await enroll(v, w, 'digipay');
assert.equal((await fin(u)).account.wallet, 800000);
assert.equal((await fin(t, w)).events[0].commission, 80000);
await assert.rejects(act(v, 'cancel', w, 'platform'), /forbidden/);
await act(t, 'cancel', w, 'teacher');
const r = (await fin(v)).refunds[0];
assert.equal(r.destination, 'digipay');
assert.equal(r.amount, 800000);
await assert.rejects(act(v, 'refund_paid', r.id, 'fake01', 800000));
await act(a, 'refund_paid', r.id, 'test01', 800000);
await assert.rejects(act(a, 'refund_paid', r.id, 'test02', 800000));
assert.equal((await event(v, w)).location, null);
assert.equal((await fin(t)).strikes, 1);
const id = await create(t, { price: 800000, lessons: 2 });
const order = await call(u, 'workshop_join', id, JSON.stringify((await event(u, id)).profile), 800000);
await act(u, 'credit', id);
assert.equal((await fin(u)).account.wallet, 0);
await assert.rejects(act(u, 'credit', id));
const sid = (await fin(t, id)).sessions[0].id;
await assert.rejects(act(t, 'report', sid));
await db.query("update workshop_private.events set starts=now()-interval '4 days' where id=$1", [id]);
await db.query("update workshop_private.sessions set ends=now()-interval '3 days' where id=$1", [sid]);
await act(t, 'report', sid);
await assert.rejects(act(a, 'approve', sid));
await act(u, 'complain', sid, 'test issue');
await assert.rejects(act(a, 'approve', sid));
await db.query("update workshop_private.sessions set reported=now()-interval '49 hours' where id=$1", [sid]);
await assert.rejects(act(a, 'approve', sid));
const complaint = (await fin(a, null, true)).complaints[0];
await act(a, 'resolve', complaint.id, 'verified');
await act(a, 'approve', sid);
await assert.rejects(act(t, 'withdraw', sid));
const body = '0'.repeat(21) + '1';
const iban = 'IR' + String(98 - Number(BigInt(body + '182700') % 97n)).padStart(2, '0') + body;
await act(t, 'iban', null, iban);
await assert.rejects(act(t, 'verify', t, iban));
await act(a, 'verify', t, iban);
await act(t, 'withdraw', sid);
await assert.rejects(act(t, 'withdraw', sid));
assert.equal((await fin(t, id)).sessions[0].amount, 360000);
await act(a, 'paid', sid, 'synthetic123', 360000);
await assert.rejects(act(a, 'paid', sid, 'synthetic124', 360000));
await act(a, 'cancel', id, 'remaining');
assert.equal((await fin(u)).account.wallet, 400000);
await db.query(
  "insert into appointment_slots(id,client_id,psychologist_id,starts_at,status) select gen_random_uuid(),$1,$2,now()-interval '1 day','completed' from generate_series(1,40)",
  [u, t],
);
assert.equal((await fin(t)).rate, 8);
assert.equal((await fin(t, id)).events[0].rate, 10);
const next = await create(t, {});
await act(t, 'cancel', next, 'teacher');
await assert.rejects(create(t), /suspended/);
await act(a, 'excuse', next);
await db.query(
  "insert into appointment_slots(id,client_id,psychologist_id,starts_at,status) select gen_random_uuid(),$1,$2,now()-interval '1 day','completed' from generate_series(1,50)",
  [u, t],
);
assert.equal((await fin(t)).rate, 5);
const promo = await create(t, { ads: { banner: 1, telegram: 2 }, method: 'paid' }, 450000);
await pay(t, (await event(t, promo)).order.id);
await act(a, 'deliver', promo, 'banner');
await act(a, 'cancel', promo, 'platform');
assert.equal((await fin(t, promo)).refunds[0].amount, 400000);
const strikes = await Promise.all([create(t), create(t), create(t)]);
for (const extra of strikes) await act(t, 'cancel', extra, 'teacher');
assert.equal((await fin(t)).account.recheck, true);
await assert.rejects(create(t), /suspended/);
await act(a, 'reinstate', t);
const low = await create(t, { minimum: 2, price: 200000 });
await enroll(u, low);
await act(t, 'cancel', low, 'minimum');
assert.equal((await fin(u, low)).refunds[0].amount, 200000);
assert.equal((await fin(t)).strikes, 4);
const change = await create(t, { price: 60000 });
const changeOrder = await enroll(u, change);
await db.query("update workshop_private.orders set confirmed_at=now()-interval '30 days' where id=$1", [
  changeOrder,
]);
await db.query("update workshop_private.events set starts=now()+interval '12 hours' where id=$1", [change]);
await act(a, 'change', change);
assert.equal((await fin(u, change)).percent, 100);
await db.close();
console.log('Finance checks passed');
