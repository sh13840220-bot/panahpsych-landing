import assert from 'node:assert/strict';
import { setup, researcher, participant, other, therapist } from './survey-db.mjs';

const { db, call, publish } = await setup();
const form = {
  title: 'Test survey',
  description: '',
  category: 'education',
  target: 2,
  questions: [
    { kind: 'choice', text: 'Choose', options: ['a', 'b'] },
    { kind: 'text', text: 'Why?' },
    { kind: 'scale', text: 'Rate' },
  ],
};
const create = (user, payload = form, price = 300) =>
  call(user, 'survey_create', JSON.stringify(payload), price);
const home = (user, id = null) => call(user, 'survey_home', id);
await assert.rejects(create(null), /permission denied/);
await assert.rejects(create(researcher, form, 1), /quote_changed/);
await assert.rejects(
  create(researcher, { ...form, questions: [{ kind: 'choice', text: '?', options: ['a', 'a'] }] }),
  /invalid_options/,
);
const id = await create(researcher);
assert.equal((await home(null, id)).surveys.length, 0);
assert.equal((await home(researcher, id)).surveys[0].fee, 300);
await assert.rejects(call(researcher, 'finish_survey_zibal', '14', 3000), /permission denied/);
await assert.rejects(call(participant, 'survey_submit', id, '[]'), /survey_closed/);
await publish(id, researcher, '14');
assert.equal(await call('service', 'finish_survey_zibal', '14', 3000), 'confirmed');
await assert.rejects(call('service', 'finish_survey_zibal', '14', 13));
assert.equal((await home(null, id)).surveys[0].owner_id, undefined);
const submit = (user, answers = ['a', 'ok', '4']) => call(user, 'survey_submit', id, JSON.stringify(answers));
await assert.rejects(submit(null), /permission denied/);
await assert.rejects(submit(researcher), /own_survey/);
await assert.rejects(submit(participant, ['a']), /incomplete/);
await assert.rejects(submit(participant, ['z', 'ok', '4']), /invalid_answer/);
await assert.rejects(submit(participant, ['a', 'ok', '6']), /invalid_answer/);
assert.equal(await submit(participant), 6);
await assert.rejects(submit(participant), /already_answered/);
assert.deepEqual(await call(participant, 'survey_results', id), []);
assert.deepEqual(await call(researcher, 'survey_results', id), [['a', 'ok', '4']]);
await submit(other);
assert.deepEqual(await call(researcher, 'survey_results', id, 1), [['a', 'ok', '4']]);
assert.deepEqual(await call(researcher, 'survey_results', id, 2), []);
await assert.rejects(submit(therapist), /survey_closed/);
assert.equal((await home(null)).surveys.length, 0);
assert.equal((await home(participant, id)).balance, 6);
assert.equal((await home(researcher, id)).surveys[0].received, 2);
await assert.rejects(
  db.exec('begin; set local role authenticated; select * from survey_answers;'),
  /permission denied/,
);
await db.exec('rollback');
await db.exec(`
  update survey_rates set discount_coins=6;
  insert into psychologists values ('${therapist}','Test','Test','active');
  insert into visit_rates values ('${therapist}','online',45,100000);
  insert into appointment_slots(id,psychologist_id,starts_at,is_open,kind,duration_minutes)
    select gen_random_uuid(),'${therapist}',now()+interval '1 day'*n,true,'online',45 from generate_series(1,2) n;
`);
const slots = (await db.query('select * from appointment_slots')).rows;
const book = (s, amount = 50000) =>
  call(
    participant,
    'start_club_booking',
    s.id,
    'Test',
    'City',
    100000,
    s.starts_at,
    'online',
    45,
    null,
    6,
    amount,
  );
await assert.rejects(book(slots[0], 10000), /quote_changed/);
await book(slots[0]);
assert.equal((await home(participant)).balance, 0);
await assert.rejects(book(slots[1]), /quote_changed/);
const order = (await db.query('select * from booking_payments')).rows[0];
assert.equal(order.fee_toman, 50000);
await call(participant, 'report_booking_payment', order.id, null);
assert.equal((await home(participant)).balance, 6);
await book(slots[1]);
await db.exec("update booking_payments set expires_at=now()-interval '1 minute' where status='waiting'");
assert.equal((await home(participant)).balance, 6);
await book(slots[0]);
await db.exec(
  "insert into zibal_attempts(payment_id,amount,track) select id,500000,'15' from booking_payments where status='waiting' and expires_at>now()",
);
await db.exec("select finish_zibal('15',500000)");
assert.equal((await home(participant)).balance, 0);
assert.equal((await home(participant)).history[0].title, 'تخفیف نوبت مشاوره');
await db.close();
console.log('Survey, privacy, payment, rewards and booking checks passed');
