import { readFileSync } from 'node:fs';
import { setup, researcher, participant, other, therapist } from './survey-db.mjs';

export const roles = { teacher: therapist, student: participant, applicant: researcher, admin: other };
export const draft = {
  title: 'مبانی گفت‌وگوی مؤثر',
  description: 'تمرین گوش دادن فعال و شناخت موانع گفت‌وگو در گروه‌های کوچک.',
  online: true,
  location: 'https://example.org/class',
  minutes: 90,
  capacity: 12,
  price: 0,
  starts: new Date(Date.now() + 86400000 * 10).toISOString(),
  ads: {},
  fields: ['full_name', 'city'],
  method: 'visits',
};
export async function workshops() {
  const { db, call } = await setup();
  await db.exec(`
    create schema storage;
    create table storage.buckets(id text, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(bucket_id text,name text,unique(bucket_id,name));
    alter table storage.objects enable row level security;
    grant usage on schema storage,auth to authenticated;
    grant insert,select on storage.objects to authenticated;
    create schema therapist_private;
    create function therapist_private.is_owner(u uuid) returns boolean language sql as $$select u='${other}'$$;
    create table profiles(id uuid primary key, full_name text,phone text,email text,province text,city text);
    insert into profiles select id,'کاربر آزمایشی','09000000000','test@example.org','فارس','شیراز' from auth.users;
    insert into psychologists values ('${therapist}','مدرس آزمایشی پناه','test','active');
    insert into appointment_slots(id,client_id,psychologist_id,starts_at,status)
      select gen_random_uuid(),'${participant}','${therapist}',now()-interval '2 days',
      case when i<=10 then 'completed' else 'confirmed' end from generate_series(1,14) i;
  `);
  await db.exec(readFileSync('supabase/migrations/202612280002_workshops.sql', 'utf8'));
  await db.exec(readFileSync('supabase/migrations/202612280003_workshop_finance.sql', 'utf8'));
  await db.exec(readFileSync('supabase/migrations/202612300001_workshop_payment_retry.sql', 'utf8'));
  const create = (u, changes = {}, fee = 0, id = crypto.randomUUID()) =>
    call(u, 'workshop_create', id, JSON.stringify({ ...draft, ...changes }), fee);
  const event = async (u, id) => (await call(u, 'workshop_home', id)).events[0];
  const upload = (u, path) =>
    db.transaction(async (tx) => {
      await tx.query("select set_config('app.member',$1,true)", [u]);
      await tx.exec('set local role authenticated');
      await tx.query("insert into storage.objects values ('workshop-documents',$1)", [path]);
    });
  const pay = async (u, id, provider = 'zibal') => {
    const { amount } = await call('service', 'workshop_checkout', id, u, provider);
    const ref = crypto.randomUUID();
    await call('service', 'workshop_ticket', id, provider, ref, 'https://example.org');
    return call('service', 'workshop_finish', id, provider, ref, amount);
  };
  return { db, call, create, event, upload, pay };
}
