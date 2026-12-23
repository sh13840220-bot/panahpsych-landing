const env=(k:string)=>Deno.env.get(k)||"";
const clean=(v:unknown)=>String(v??"").replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15)).replace(/[ -]/g,"");
const base="https://napi.jibit.ir/ide/v1/";
const headers={"access-control-allow-origin":"https://panahpsych.ir","access-control-allow-headers":"authorization,apikey,content-type,x-client-info,x-supabase-client-platform,x-supabase-client-platform-version,x-supabase-client-runtime,x-supabase-client-runtime-version","cache-control":"no-store"};
const reply=(status:string,n=200)=>Response.json({status},{status:n,headers});

async function registry(number:string, applicant:string){
 const member=clean(number);
 if(!/^[0-9]{1,10}$/.test(member))return reply("invalid_member",422);
 async function lookup(filter=""){
  const url=new URL("https://my.pcoiran.ir/member/");
  url.searchParams.set("mem_id",member);
  if(filter)url.searchParams.set(filter,"true");
  url.searchParams.set("submit","جستجو");
  const res=await fetch(url,{signal:AbortSignal.timeout(7500),redirect:"error"});
  if(!res.ok)throw Error();
  const html=await res.text();
  if(!html.includes('name="mem_id"')||!html.includes('name="has_nlplic"'))throw Error();
  if(filter&&!html.split('name="'+filter+'"')[1]?.split('</select>')[0]?.match(/value="true"\s+selected/))throw Error();
  const cards=[...html.matchAll(/<a href="\/member\/(\d+)\/[\da-f-]+\/">\s*<h5 class="card-title">([^<>]{1,160})<\/h5>\s*<\/a>\s*<p class="card-text mb-0">([^<>]+)<\/p>/gi)];
  if(cards.length!==1||cards[0][1]!==member||!new RegExp("^#?"+member+"$").test(clean(cards[0][3])))return "";
  return cards[0][2].trim();
 }
 const name=await lookup();
 if(!name)return reply("not_found");
 const hits=await Promise.allSettled(["has_prolic","has_nplic","has_nlplic"].map(lookup));
 const norm=(s:string)=>s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]/g,'');
 return Response.json({status:"found",same:!!applicant&&norm(name)===norm(applicant),licenses:hits.map(x=>x.status==="fulfilled"&&x.value===name)},{headers});
}

const url=env('SUPABASE_URL'),key=env('SUPABASE_SERVICE_ROLE_KEY')
const respond=(o:unknown)=>Response.json(o,{headers})
const pending='پاسخ سرویس دریافت نشد',ok='مطابق',bad='عدم تطابق'
async function verify(f:Record<string,string>,stage:number){
 const result:Record<string,string>={}
 if(f.role==='abroad')return {'بررسی':'دستی'}
 if(stage===3){
 if(f.role==='md')return {'پروانه':'بررسی دستی'}
 const r=await (await registry(f.member,f.name)).json()
 return {'عضویت':r.same?ok:r.status==='found'?bad:'عضویت پیدا نشد','پروانه':r.same&&r.licenses?.some(Boolean)?ok:'پروانه تأیید نشد'}
 }
 const labels=stage===1?['هویت','موبایل']:['کارت','شبا']
 for(const k of labels)result[k]=pending
 if(stage===1)result['هویت']='پس از تأیید موبایل بررسی می‌شود'
 function failure(code:string,msg:string){
 console.warn('intake-provider',code)
 for(const k of labels)if(result[k]===pending)result[k]=msg
 return result
 }
 let phase='token'
 try{
 const apiKey=env('JIBIT_API_KEY'),secretKey=env('JIBIT_SECRET_KEY')
 if(!apiKey||!secretKey)return failure('config','تنظیمات استعلام پناه تکمیل نشده است')
 const token=await fetch(base+'tokens/generate',{method:'POST',redirect:'error',headers:{'content-type':'application/json'},body:JSON.stringify({apiKey,secretKey}),signal:AbortSignal.timeout(15000)})
 if(!token.ok)return failure('token_'+token.status,'دریافت مجوز استعلام از جیبیت انجام نشد')
 phase='token_body'
 const {accessToken}=await token.json()
 if(!accessToken)return failure('token_format','پاسخ مجوز جیبیت قابل بررسی نبود')
 phase='matching'
 const nationalCode=f.national,birthDate=f.birth.replaceAll('/','')
 async function call(label:string,params:Record<string,string>,identity=false){
 result[label]=pending
 const r=await fetch(base+'services/'+(identity?'identity/similarity':'matching')+'?'+new URLSearchParams(params),{headers:{authorization:'Bearer '+accessToken},redirect:'error',signal:AbortSignal.timeout(12000)})
 if(!r.ok){
 console.warn('intake-provider',label,r.status)
 result[label]=r.status===429?'سقف درخواست سرویس پر شده است':r.status===401||r.status===403?'سرویس اجازه استعلام نداد':r.status===422?'سرویس ورودی استعلام را نپذیرفت، شماره و کد ملی را بررسی کنید':'سرویس استعلام با خطا پاسخ داد'
 return
 }
 phase='matching_body'
 const x=await r.json()
 result[label]='پاسخ سرویس قابل تشخیص نبود'
 if(identity){if(typeof x.fullNameSimilarityPercentage==='number')result[label]=x.fullNameSimilarityPercentage===100?ok:bad}
 else if(typeof x.matched==='boolean')result[label]=x.matched?ok:bad
 }
 if(stage===1){
 await call('موبایل',{nationalCode,mobileNumber:f.mobile})
 if(result['موبایل']===ok)await call('هویت',{nationalCode,birthDate,fullName:f.name},true)
 }else await Promise.allSettled([call('کارت',{nationalCode,birthDate,cardNumber:f.card}),call('شبا',{nationalCode,birthDate,iban:f.iban})])
 }catch(err){
 const timeout=err instanceof Error&&['TimeoutError','AbortError'].includes(err.name)
 const tokenPhase=phase.startsWith('token')
 return failure(phase+(timeout?'_timeout':'_error'),timeout?(tokenPhase?'مهلت اتصال پناه برای دریافت مجوز جیبیت تمام شد':'زمان پاسخ استعلام جیبیت تمام شد'):tokenPhase?'ارتباط پناه برای دریافت مجوز جیبیت ناموفق بود':'پاسخ استعلام جیبیت دریافت نشد')
 }
 return result
}
function pick(x:Record<string,string>,stage:number){
 const {role}=x
 const f={role,name:[x.first,x.last].map(v=>String(v||'').trim()).join(' '),birth:clean(x.birth),national:clean(x.national),mobile:clean(x.mobile),whatsapp:clean(x.whatsapp),iban:stage>=2?clean(x.iban).toUpperCase():'',card:stage>=2?clean(x.card):'',member:stage>=3&&role==='ir'?clean(x.member):''}
 if(!['ir','md','abroad'].includes(role)||!x.first?.trim()||!x.last?.trim()||!/^\p{L}[\p{L}\p{M} ‌.-]{2,89}$/u.test(f.name)||!/^13\d\d\/(0[1-9]|1[012])\/(0[1-9]|[12]\d|3[01])$/.test(f.birth))return null
 const [y,m,d]=f.birth.split('/').map(Number)
 const dt=new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'})
 const start=new Date(Date.UTC(y+621,2,18))
 while(start.getUTCMonth()===2&&dt.format(start).split(' ')[0]!=='1/1/'+y)start.setUTCDate(start.getUTCDate()+1)
 start.setUTCDate(start.getUTCDate()+Math.min(m-1,6)*31+Math.max(m-7,0)*30+d-1)
 if(dt.format(start).split(' ')[0]!==m+'/'+d+'/'+y)return null
 if(role==='abroad')return /^\+[1-9]\d{6,14}$/.test(f.whatsapp)?{...f,mobile:f.whatsapp,national:'',iban:'',card:''}:null
 if(!/^09\d{9}$/.test(f.mobile)||!/^\d{10}$/.test(f.national)||stage>=2&&(!/^IR\d{24}$/.test(f.iban)||!/^\d{16}$/.test(f.card)||BigInt(f.iban.slice(4)+'1827'+f.iban.slice(2,4))%97n!==1n)||stage===3&&role==='ir'&&!/^\d{1,10}$/.test(f.member))return null
 return {...f,whatsapp:''}
}
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST'||!req.headers.get('authorization')?.startsWith('Bearer '))return reply('denied',403)
 if(Number(req.headers.get('content-length'))>8600000)return reply('large',413)
 try{
 const auth=await fetch(url+'/auth/v1/user',{headers:{authorization:req.headers.get('authorization')!,apikey:env('SUPABASE_ANON_KEY')},redirect:'error'})
 if(!auth.ok)return reply('denied',403)
 const user=await auth.json()
 if(!user.id||!user.email_confirmed_at||user.is_anonymous)return reply('denied',403)
 async function rpc(action_name:string,request_body:unknown={}){
 const r=await fetch(url+'/rest/v1/rpc/panah_intake_v3',{method:'POST',headers:{authorization:'Bearer '+key,apikey:key,'content-type':'application/json'},body:JSON.stringify({account_id:user.id,action_name,request_body}),redirect:'error'})
 if(!r.ok)throw Error('rpc')
 return r.json()
 }
 const b=await req.json()
 if(b.action==='status')return respond(await rpc('status'))

 const stage=b.action==='submit'?3:b.stage
 if(![1,2,3].includes(stage))return respond({invalid:true})
 const f=pick(b.identity||{},stage)
 if(!f)return respond({invalid:true})
 if(b.action==='check'){
 const start=await rpc('begin',{identity:f,previous:pick(b.identity,stage-1),stage,ticket:b.ticket})
 if(!start.attempt)return respond(start)
 const result=await verify(f,stage)
 if(Object.values(result).some(v=>![ok,'دستی','بررسی دستی'].includes(v as string)))return respond({result})
 const saved=await rpc('checked',{identity:f,attempt:start.attempt,result:{...start.prior,stage,...result}})
 return respond({...saved,result})
 }
 if(!['city','subject','years','university','specialty','mode','fee','region'].every(k=>typeof b.details?.[k]==='string'&&b.details[k].trim()&&b.details[k].length<=300)||!/^\d{1,2}$/.test(b.details.years)||(f.role==='md')!==(b.details.degree==='تخصص روان‌پزشکی'))return respond({invalid:true})
 if(!['کارشناسی ارشد','دکتری','پسادکتری','تخصص روان‌پزشکی'].includes(b.details?.degree)||!b.details?.region?.trim()||b.details.region.length>90||b.consent!==true)return respond({invalid:true})
 if(b.action==='submit'&&typeof b.ticket==='string'){
 for(const name of ['آپلود رزومه','آپلود پروانه فعالیت',...(f.role==='abroad'?[]:['تصویر کارت ملی'])]){
 const v=b.files?.[name]
 if(typeof v!=='string'||v.length>2850000||!/^data:(application\/pdf;base64,JVBER|image\/png;base64,iVBOR|image\/jpeg;base64,\/9j\/)/.test(v)||!/^[a-zA-Z0-9+/]+={0,2}$/.test(v.split(',')[1])||v.split(',').length!==2)return respond({fileError:true})
 }
 return respond(await rpc('submit',{identity:f,details:b.details,files:b.files,ticket:b.ticket}))
 }
 return reply('invalid',400)
 }catch{return reply('unavailable',503)}
})
