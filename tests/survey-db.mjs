import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

export const researcher = '00000000-0000-4000-8000-000000000001';
export const participant = '00000000-0000-4000-8000-000000000002';
export const other = '00000000-0000-4000-8000-000000000003';
export const therapist = '00000000-0000-4000-8000-000000000004';

export async function setup() {
  const db = new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${researcher}'),('${participant}'),('${other}'),('${therapist}');
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('app.member', true),'')::uuid
    $$;
    create table psychologists(id uuid primary key, full_name text, specialty text, status text);
    create table visit_offices(id uuid primary key, name text, address text);
    create table appointment_slots(id uuid primary key, client_id uuid, client_name text, psychologist_id uuid,
      starts_at timestamptz, is_open boolean, kind text, duration_minutes smallint, office_id uuid, status text);
  `);
  for (const migration of [
    '202612030001_client_booking',
    '20261212110000_zibal',
    '202612280001_student_surveys',
  ]) {
    await db.exec(readFileSync('supabase/migrations/' + migration + '.sql', 'utf8'));
  }
  async function call(member, name, ...values) {
    if (!/^[a-z_]+$/.test(name)) throw Error('Invalid function name');
    return db.transaction(async (tx) => {
      await tx.query("select set_config('app.member',$1,true)", [member || '']);
      await tx.exec(
        'set local role ' + (member === 'service' ? 'service_role' : member ? 'authenticated' : 'anon'),
      );
      const args = values.map((_, i) => '$' + (i + 1)).join(',');
      const { rows } = await tx.query('select public.' + name + '(' + args + ') as result', values);
      return rows[0].result;
    });
  }
  async function publish(id, owner, track = String(Date.now())) {
    const { rows } = await db.query(
      `insert into survey_attempts(payment_id,amount,track)
      select id,fee_toman::bigint*10,$2 from student_surveys where id=$1 and owner_id=$3 returning amount`,
      [id, track, owner],
    );
    return call('service', 'finish_survey_zibal', track, rows[0].amount);
  }
  return { db, call, publish };
}
