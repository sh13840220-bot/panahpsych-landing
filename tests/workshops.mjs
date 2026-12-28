import assert from 'node:assert/strict';
import { workshops, roles, draft } from './workshop-db.mjs';
const { teacher, student, applicant, admin } = roles;
const { db, call, create, event, upload, pay } = await workshops();
const home = (u) => call(u, 'workshop_home', null);
const denied = assert.rejects;
assert.equal((await home(teacher)).balance, 10);
await denied(create(student), /unverified/);
await denied(create(teacher, { fields: ['full_name', 'birth_date'] }), /bad_fields/);
await denied(create(teacher, { location: 'javascript:void(0)' }), /invalid_event/);
await denied(create(teacher, { ads: { banner: 2 } }), /bad_ads/);
await denied(create(teacher, { ads: { telegram_story: 1 } }), /bad_ads/);
await denied(create(teacher, { method: 'paid' }), /quote_changed/);
const id = await create(teacher, { capacity: 1, price: 75000 });
assert.equal(await create(teacher, {}, 0, id), id);
assert.equal((await home(teacher)).balance, 5);
const race = await Promise.allSettled([create(teacher), create(teacher)]);
assert.equal(race.filter((x) => x.status === 'fulfilled').length, 1);
await denied(create(teacher), /insufficient_visits/);
assert.equal((await home(teacher)).balance, 0);
const free = race.find((x) => x.status === 'fulfilled').value;
const guest = await event(null, id);
assert.equal(guest.location, null);
assert.equal(guest.roster, null);
assert.equal(guest.profile, null);
const join = (u, w, profile, fee) => call(u, 'workshop_join', w, JSON.stringify(profile), fee);
const profile = (await event(student, id)).profile;
assert.deepEqual(Object.keys(profile).sort(), ['city', 'full_name']);
await denied(join(student, id, { ...profile, phone: '123' }, 75000), /profile_changed/);
await denied(join(student, id, profile, 1), /profile_changed/);
await denied(join(teacher, id, profile, 75000), /closed/);
await denied(join(null, id, profile, 75000), /permission denied/);
const oid = await join(student, id, profile, 75000);
assert.equal(await join(student, id, profile, 75000), oid);
await denied(join(applicant, id, profile, 75000), /full/);
assert.deepEqual((await event(teacher, id)).roster, []);
await denied(call(student, 'workshop_finish', oid, 'zibal', '123', 750000), /permission denied/);
await denied(call('service', 'workshop_checkout', oid, applicant, 'zibal'), /unavailable/);
assert.equal((await call('service', 'workshop_checkout', oid, student, 'zibal')).amount, 750000);
await denied(call('service', 'workshop_checkout', oid, student, 'digipay'), /unavailable/);
await call('service', 'workshop_ticket', oid, 'zibal', '123', 'https://example.org');
assert.equal((await call('service', 'workshop_lookup', 'zibal', '123')).id, oid);
const finish = (ref, amount) => call('service', 'workshop_finish', oid, 'zibal', ref, amount);
await denied(finish('123', 75000), /invalid_receipt/);
await denied(finish('321', 750000), /invalid_receipt/);
assert.equal(await finish('123', 750000), 'confirmed');
assert.equal(await finish('123', 750000), 'confirmed');
assert.deepEqual((await event(teacher, id)).roster, [profile]);
assert.equal((await event(applicant, id)).roster, null);
assert.equal((await event(student, id)).location, draft.location);
await join(student, free, profile, 0);
assert.equal((await event(student, free)).order.status, 'confirmed');
const paths = [1, 2].map(() => applicant + '/' + crypto.randomUUID() + '.pdf');
await denied(upload(student, paths[0]), /row-level security/);
for (const path of paths) await upload(applicant, path);
await call(applicant, 'workshop_apply', 'مدرس دوم', '1234', 'کارشناسی ارشد', ...paths);
await denied(call(student, 'workshop_admin'), /forbidden/);
assert.equal(await call(student, 'workshop_can_read_document', paths[0]), false);
assert.equal(await call(admin, 'workshop_can_read_document', paths[0]), true);
async function documentCount(member) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('app.member',$1,true)", [member]);
    await tx.exec('set local role authenticated');
    return (await tx.query('select name from storage.objects')).rows.length;
  });
}
assert.equal(await documentCount(student), 0);
assert.equal(await documentCount(admin), 2);
const submitted = (await call(admin, 'workshop_admin')).applications[0].submitted_at;
await denied(call(applicant, 'workshop_review', applicant, submitted, true), /forbidden/);
await denied(create(applicant, { method: 'paid' }, 200000), /unverified/);
await call(admin, 'workshop_review', applicant, submitted, true);
assert.equal(await call(admin, 'workshop_can_read_document', paths[0]), false);
assert.equal(await documentCount(admin), 0);
const ads = { banner: 1, whatsapp: 2, telegram: 3, ig_story: 2, ig_post: 1, bale: 1 };
const paid = await create(applicant, { method: 'paid', ads }, 4750000);
assert.equal(await event(null, paid), undefined);
const order = (await event(applicant, paid)).order;
assert.equal(await pay(applicant, order.id, 'digipay'), 'confirmed');
assert.equal((await event(null, paid)).published, true);
assert.deepEqual((await call(admin, 'workshop_admin')).campaigns[0].ads, ads);
await denied(call(student, 'workshop_fulfill', paid), /forbidden/);
await call(admin, 'workshop_fulfill', paid);
assert.equal((await call(admin, 'workshop_admin')).campaigns.length, 0);
const late = await create(applicant, { method: 'paid' }, 200000);
const pending = (await event(applicant, late)).order.id;
await call('service', 'workshop_checkout', pending, applicant, 'digipay');
await call('service', 'workshop_ticket', pending, 'digipay', 't', 'https://example.org');
await db.query("update workshop_private.orders set deadline=now()-interval '1 minute' where id=$1", [
  pending,
]);
assert.equal(await call('service', 'workshop_finish', pending, 'digipay', 'ref', 2000000), 'manual');
assert.equal(await event(null, late), undefined);
// Pending ads hold exactly one bundle. Expiration releases the bundle and the student seat.
await db.query("update appointment_slots set status='completed' where status='confirmed'");
await db.query(
  "insert into appointment_slots(id,psychologist_id,client_id,starts_at,status) values(gen_random_uuid(),$1,$2,now()-interval '1 day','completed')",
  [teacher, student],
);
assert.equal((await home(teacher)).balance, 5);
const held = await create(teacher, { ads: { banner: 1 } }, 50000);
assert.equal((await home(teacher)).balance, 0);
await db.query("update workshop_private.orders set deadline=now()-interval '1 minute' where event_id=$1", [
  held,
]);
assert.equal((await home(teacher)).balance, 5);
const single = await create(teacher, { capacity: 1, price: 20000 });
const first = await join(student, single, profile, 20000);
await db.query("update workshop_private.orders set deadline=now()-interval '1 minute' where id=$1", [first]);
const expired = await event(student, single);
assert.equal(expired.available, 1);
assert.equal(expired.order.status, 'expired');
assert.deepEqual(expired.profile, profile);
const attempts = await Promise.allSettled([
  join(student, single, profile, 20000),
  join(applicant, single, profile, 20000),
]);
assert.equal(attempts.filter((x) => x.status === 'fulfilled').length, 1);
assert.equal((await event(null, single)).available, 0);
await db.close();
console.log('Workshop SQL checks passed');
