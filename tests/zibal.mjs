import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const src = readFileSync('supabase/functions/zibal/index.ts','utf8').replace(/^import .*$/m,'');
let serve, calls=0, enabled=false, ipReady=false, survey=false;
const attempt={track:'123',amount:500000,token:'abc',payment_id:'id'};
const db={
  from(table){assert.equal(table,survey?'survey_attempts':'zibal_attempts');return this}, select(){return this}, eq(){return this},
  single(){return {data:attempt}},
  rpc(name,args){
    assert.equal(name,survey?'finish_survey_zibal':'finish_zibal');
    assert.deepEqual(args,{ticket:'123',paid:500000});
    calls++;
    return {data:'confirmed'};
  }
};
const deno={serve:f=>serve=f,env:{get:k=>k==='ZIBAL_ENABLED'?String(enabled):k==='ZIBAL_IP_READY'?String(ipReady):'test'}};
let reply={result:100,status:1,amount:500000,orderId:'abc'};
const mock=async url=>Response.json(url.endsWith('/inquiry')?{...reply,result:100}:reply);
const init=new Function('Deno','createClient','fetch',stripTypeScriptTypes(src));
init(deno,()=>db,mock);
const check=()=>serve(new Request('https://test/',{method:'POST',body:'{"check":true}'}));
assert.equal((await (await check()).json()).ready,false);
enabled=true;
init(deno,()=>db,mock);
assert.equal((await (await check()).json()).ready,false);
assert.deepEqual(await (await serve(new Request('https://test/health'))).json(), {configured:true,ready:false});
ipReady=true;
init(deno,()=>db,mock);
assert.equal((await (await check()).json()).ready,true);
const callback=async (success=1)=>(await serve(new Request('https://test/callback?trackId=123&success='+success))).headers.get('location');
assert.match(await callback(0),/cancelled/);
reply.amount=50;
assert.match(await callback(),/unknown/);
reply.amount=500000;
reply.orderId='other';
assert.match(await callback(),/unknown/);
assert.equal(calls,0);
reply.orderId='abc';
assert.match(await callback(),/confirmed/);
reply.result=201;
assert.match(await callback(),/confirmed/);
attempt.outcome='manual';
assert.match(await callback(),/manual/);
assert.equal(calls,2);
survey=true;
delete attempt.outcome;
const surveyCallback=async (success=1)=>(await serve(new Request('https://test/survey-callback?trackId=123&success='+success))).headers.get('location');
assert.match(await surveyCallback(0),/surveys\/id\?payment=cancelled/);
reply.amount=1;
assert.match(await surveyCallback(),/payment=unknown/);
reply.amount=500000;
reply.orderId='other';
assert.match(await surveyCallback(),/payment=unknown/);
assert.equal(calls,2);
reply.orderId='abc';
assert.match(await surveyCallback(),/surveys\/id\?payment=confirmed/);
attempt.outcome='confirmed';
assert.match(await surveyCallback(),/payment=confirmed/);
assert.equal(calls,3);
// Checkout gets its amount from the current user's unpublished survey, never the request body.
const filters = {};
let request, saved, authenticated = true;
const checkoutDb = {
  auth:{getUser:async()=>({data:{user:authenticated?{id:'owner'}:null}})},
  from(table){
    const chain = {
      select(){return this},
      eq(key,value){filters[key]=value;return this},
      is(key,value){filters[key]=value;return this},
      insert(row){assert.deepEqual(row,{payment_id:'survey',amount:125000});return this},
      update(row){saved=row;return this},
      single(){
        if(table==='student_surveys'){
          assert.equal(filters.owner_id,'owner');
          assert.equal(filters.published_at,null);
          return {data:filters.id==='survey'?{id:'survey',fee_toman:12500}:null};
        }
        assert.equal(table,'survey_attempts');
        return {data:{token:'abc'}};
      },
    };
    return chain;
  },
};
init(deno,()=>checkoutDb,async (url,options)=>{
  request=JSON.parse(options.body);
  return Response.json({result:100,trackId:123});
});
const checkout = (surveyId)=>serve(new Request('https://test/',{
  method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({surveyId,amount:1}),
}));
authenticated=false;
assert.equal((await checkout('survey')).status,401);
authenticated=true;
assert.equal((await checkout('other')).status,409);
assert.equal(request,undefined);
assert.deepEqual(await (await checkout('survey')).json(),{redirectUrl:'https://gateway.zibal.ir/start/123'});
assert.deepEqual(saved,{track:'123'});
assert.equal(request.amount,125000);
assert.equal(request.orderId,'abc');
assert.equal(request.callbackUrl,'https://panahpsych.ir/survey-return');
console.log('Zibal mock checks passed');
