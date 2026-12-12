import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const src = readFileSync('supabase/functions/zibal/index.ts','utf8').replace(/^import .*$/m,'');
let serve, calls=0, enabled=false, ipReady=false;
const attempt={track:'123',amount:500000,token:'abc',payment_id:'id'};
const db={
  from(){return this}, select(){return this}, eq(){return this},
  single(){return {data:attempt}},
  rpc(name,args){
    assert.equal(name,'finish_zibal');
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
console.log('Zibal mock checks passed');
