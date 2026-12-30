import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {PGlite} from '@electric-sql/pglite';

const db = new PGlite();
const migration = readFileSync(new URL('../supabase/migrations/20261230080023_manual_intake_and_contract_review.sql', import.meta.url), 'utf8');
const edge = readFileSync(new URL('../supabase/functions/panah-intake-v3/index.ts', import.meta.url), 'utf8');
assert.doesNotMatch(edge,/jibit|pcoiran|registry\(/i);
// Synthetic database. Keep the actual stage, contract and archive routines under test.
await db.exec(`
create schema contract_private;
create schema therapist_private;
create schema auth;
create table auth.users(id uuid,email text,email_confirmed_at timestamptz);
create table contract_private.site_checks(account uuid primary key,day date default current_date,attempts int,ticket uuid,fields jsonb,result jsonb,checked timestamptz,candidate uuid);
create table contract_private.guest_checks(email_key text primary key,day date default current_date,attempts int,ticket uuid,fields jsonb,result jsonb,checked timestamptz,candidate uuid);
create table contract_private.intake_ip_limits(ip_hash text primary key,day date,attempts int,guest_emails text[]);
create table contract_private.applications(id uuid primary key default gen_random_uuid(),source_stamp text,form jsonb,phase text default 'pending',revision int default 1,invite uuid,approved_at timestamptz,sent_at timestamptz,wanted text[],deadline timestamptz,fix uuid);
create table contract_private.files(id uuid default gen_random_uuid(),owner_id uuid,content text);
create table contract_private.invites(token uuid primary key,email text,expires_at timestamptz);
create table contract_private.invite_drafts(invitation uuid,fields jsonb);
create table contract_private.terms(version text,postal text);
create table contract_private.nowruz(y int,d date);
insert into contract_private.nowruz select 1405+i,current_date-10+i*365 from generate_series(0,2)i;
create table public.contracts(id uuid default gen_random_uuid(),full_name text,national_id text,email text,phone text,father_name text,medical_id text,license_id text,sheba text,address text,signature_data text,pdf_data text,is_approved boolean,created_at timestamptz default now());
create table contract_private.signed_terms(candidate uuid,contract_id text,version text,starts date,ends date,legal_address text);
create table contract_private.legal_archives(contract_id uuid,candidate_id uuid,invitation_token uuid,verification_method text,verification_reference text,verified_at timestamptz,verification_summary jsonb,contract_snapshot jsonb,document_sha256 text,archived_at timestamptz);
create table contract_private.trail(candidate uuid,kind text,body text,at_time timestamptz);
create function therapist_private.actor(boolean) returns boolean language sql as $$select true$$;
create function contract_private.import_response(f jsonb) returns boolean language plpgsql as $$
begin
 insert into contract_private.applications(source_stamp,form) values (f->>0,
 jsonb_build_object('نام و نام خانوادگی',f->>1,'شماره موبایل',f->>2,'ایمیل',f->>3,'کد ملی',f->>4,
 'شماره نظام روانشناسی',f->>8,'شماره کارت',f->>13,'شماره شبا',f->>14));
 return true;
end $$;
`);
await db.exec(migration.split('-- Retire only')[0]);
const query = async (q,args=[]) => (await db.query(q,args)).rows[0];
let handler, lastError;
const env = {SUPABASE_URL:'https://db.invalid',SUPABASE_SERVICE_ROLE_KEY:'test'};
new Function('Deno','fetch',stripTypeScriptTypes(edge))(
  {env:{get:k=>env[k]},serve:fn=>handler=fn},
  async (url,init)=>{
    assert.equal(url,'https://db.invalid/rest/v1/rpc/panah_intake_v3');
    const b=JSON.parse(init.body);
    try {
      const {result}=await query('select public.panah_intake_v3($1,$2,$3) result',[b.account_id,b.action_name,b.request_body]);
      return Response.json(result);
    } catch (e) {lastError=e;throw e}
  },
);
const identity={role:'ir',email:'synthetic@example.invalid',first:'کاربر',last:'آزمایشی',national:'0000000019',
  birth:'1370/01/02',mobile:'09000000000',member:'123',license:'456',card:'4000000000000002',
  iban:'IR'+String(98n-1182700n%97n).padStart(2,'0')+'1'.padStart(22,'0')};
const call=async (stage,ticket,extra={})=>{
  const res=await handler(new Request('https://edge.invalid/',{method:'POST',
    body:JSON.stringify({identity,stage,ticket,action:'advance',...extra})}));
  if(lastError)throw lastError;
  assert.equal(res.status,200);
  return res.json();
};
assert.ok((await call(3)).expired);
const one=await call(1,null,{action:'check'}); // existing cached form
assert.ok(one.ticket);
assert.ok((await call(2,one.ticket,{identity:{...identity,mobile:'09000000001'}})).expired);
const two=await call(2,one.ticket);
const three=await call(3,two.ticket);
assert.ok(three.ticket);
const file='data:application/pdf;base64,JVBERg==';
const submission={action:'submit',consent:true,files:{'آپلود رزومه':file,'تصویر کارت ملی':file},
  details:{city:'شهر',subject:'رشته',years:'4',university:'دانشگاه',specialty:'کودک',mode:'آنلاین',fee:'100',region:'استان',degree:'دکتری'}};
const {receipt}=await call(3,three.ticket,submission);
assert.ok(receipt);
assert.deepEqual(await call(3,three.ticket,submission),{existing:true});
const [app]=(await query('select public.panah_applications() list')).list;
assert.equal(app.phase,'pending');
assert.equal(app.form['شماره پروانه'],'456');
assert.equal(app.form['شماره کارت'],'****0002');
assert.equal(app.form['زمان استعلام'],undefined);
assert.equal(app.gateway,undefined);
const ticket=crypto.randomUUID();
await query("insert into contract_private.invites values ($1,$2,now()+interval '1 day')",[ticket,identity.email]);
await query("update contract_private.applications set phase='invited',invite=$1 where id=$2",[ticket,receipt]);
const terms=(await query('select public.partner_terms_v2($1) t',[ticket])).t;
assert.equal(terms.gateway,undefined);
assert.equal(terms.kyc,undefined);
const payload={version:terms.version,starts:terms.starts,accepted:true,email:identity.email,
  national_id:identity.national,medical_id:identity.member,license_id:identity.license,phone:identity.mobile,
  full_name:'کاربر آزمایشی',sheba:identity.iban,address:'نشانی آزمایشی',signature_data:'data:image/png;base64,iVBORw0KGgo'+'A'.repeat(101)};
const submit=patch=>query('select public.submit_invited_contract($1,$2)',[ticket,{...payload,...patch}]);
for(const patch of [{accepted:false},{signature_data:null},{national_id:'0000000000'},{license_id:'999'},{email:'other@example.invalid'},{version:'old'}]){
  await assert.rejects(submit(patch));
}
await submit({});
await assert.rejects(submit({}));
assert.deepEqual(await query('select is_approved,phase,verification_method,verified_at,verification_reference from public.contracts,contract_private.applications,contract_private.legal_archives'),
  {is_approved:false,phase:'signed',verification_method:'signature_image',verified_at:null,verification_reference:null});
for (const role of ['md','abroad']) {
  // Isolate each applicant. The source timestamp has second precision.
  await db.exec('truncate contract_private.applications, contract_private.legal_archives, public.contracts');
  const abroad = role === 'abroad';
  const person = {...identity,role,email:role+'@example.invalid',member:'',license:'',whatsapp:abroad?'+12025550123':''};
  const advance = (s,ticket,extra={}) => call(s,ticket,{identity:person,...extra});
  let step = await advance(1);
  if (!abroad) step = await advance(2,step.ticket);
  step = await advance(3,step.ticket);
  assert.ok(step.ticket);
  const details = {...submission.details,degree:abroad?'دکتری':'تخصص روان‌پزشکی'};
  const files = {'آپلود رزومه':file,'آپلود پروانه فعالیت':file};
  if (!abroad) files['تصویر کارت ملی'] = file;
  const result = await advance(3,step.ticket,{...submission,details,files});
  assert.ok(result.receipt);
  await query("insert into contract_private.invites values ($1,$2,now()-interval '1 second')",[ticket,person.email]);
  await query("update contract_private.applications set phase='invited',invite=$1 where id=$2",[ticket,result.receipt]);
  const fields = {email:person.email,phone:abroad?person.whatsapp:person.mobile,
    national_id:abroad?'':person.national,sheba:abroad?'':person.iban,medical_id:abroad?'':'123',license_id:abroad?'':'456'};
  await assert.rejects(submit(fields));
  await query("update contract_private.invites set expires_at=now()+interval '1 day' where token=$1",[ticket]);
  await assert.rejects(submit({...fields,phone:'00000000'}));
  await submit(fields);
  assert.deepEqual(await query('select is_approved,verification_method,verified_at from public.contracts,contract_private.legal_archives'),
    {is_approved:false,verification_method:abroad?'abroad_photo':'signature_image',verified_at:null});
}
await db.close();
console.log('Manual intake, owner review and single-use signed contract passed');
