import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import gateway from '../src/index.js';
const key='h'.repeat(64), t1='a'.repeat(64),t2='b'.repeat(64), enc=new TextEncoder();
class DB {
 constructor(){this.db=new DatabaseSync(':memory:');this.db.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));}
 prepare(sql){const db=this.db;return {bind(...args){return {
  async all(){return {success:true,results:db.prepare(sql).all(...args).map(x=>({...x}))}},
  async run(){let r=db.prepare(sql).run(...args);return {success:true,meta:{changes:Number(r.changes)}}}
 }}}}
}
async function hash(kind,value){const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);return [...new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(kind+':'+value)))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function fixture(enabled=true){
 const db=new DB(),until='2099-01-01T00:00:00.000Z';
 db.db.prepare('INSERT INTO participants VALUES(?,?,?)').run('one',1,until);
 db.db.prepare('INSERT INTO participants VALUES(?,?,?)').run('two',1,until);
 db.db.prepare('INSERT INTO mailbox_limits VALUES(?,?,?,?,?,?)').run(await hash('mailbox','box@example.test'),2,3,3,1,until);
 if(enabled)db.db.exec('UPDATE coordination_control SET enabled=1,bootstrap_complete=1');
 return {DB:db,HASH_KEY:key,CLIENT_TOKENS:JSON.stringify({one:t1,two:t2})};
}
async function call(env,path,data,token=t1,init={}){
 const req=new Request('https://gateway.test/'+path,{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(data),...init});
 const r=await gateway.fetch(req,env);return {status:r.status,data:await r.json(),headers:r.headers};
}
const reservation=(id,extra={})=>({request_id:id,mailbox:'box@example.test',recipient:'person@example.test',mail_class:'cold',...extra});
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');

test('disabled by default and rejects unauthenticated requests',async()=>{
 const env=await fixture(false);
 assert.deepEqual((await call(env,'reserve',reservation(id(1)))).data,{ok:true,authorized:false});
 assert.equal((await call(env,'reserve',reservation(id(1)),'invalid')).status,401);
 assert.equal(env.DB.db.prepare('SELECT COUNT(*) n FROM reservations').get().n,0);
});
test('per venture scoped one-shot reservations; shared cold and hourly caps',async()=>{
 const env=await fixture();
 assert.equal((await call(env,'reserve',reservation(id(1)))).data.authorized,true);
 assert.equal((await call(env,'reserve',reservation(id(2)),t2)).data.authorized,true);
 assert.equal((await call(env,'reserve',reservation(id(3)))).data.authorized,false);
 assert.equal((await call(env,'consume',{request_id:id(1)},t2)).data.authorized,false);
 assert.equal((await call(env,'consume',{request_id:id(1)})).data.authorized,true);
 assert.equal((await call(env,'consume',{request_id:id(1)})).data.authorized,false);
 assert.equal((await call(env,'reserve',reservation(id(1)))).data.authorized,false);
 assert.equal((await call(env,'reserve',reservation(id(4),{mail_class:'transactional'}),t2)).data.authorized,true);
 assert.equal((await call(env,'reserve',reservation(id(5),{mail_class:'transactional'}))).data.authorized,false);
});
test('cross-venture stop prevents consumption and future reservations; no clear operation',async()=>{
 const env=await fixture();
 assert.equal((await call(env,'reserve',reservation(id(1)))).data.authorized,true);
 assert.equal((await call(env,'suppress',{recipient:'Person@Example.Test',reason:'reply-stop'},t2)).data.ok,true);
 assert.equal((await call(env,'consume',{request_id:id(1)})).data.authorized,false);
 assert.equal((await call(env,'reserve',reservation(id(2)))).data.authorized,false);
 assert.equal((await call(env,'unsuppress',{recipient:'person@example.test'})).status,404);
 const row=env.DB.db.prepare('SELECT target_hash,reason FROM suppressions').get();
 assert.equal(row.target_hash,await hash('email','person@example.test'));
 assert.equal(JSON.stringify(row).includes('person@example.test'),false);
});
test('malformed input, body limit, unsupported class, and database failure fail closed',async()=>{
 const env=await fixture();
 for(const body of [reservation('x'),reservation(id(1),{recipient:'a@localhost'}),reservation(id(1),{mail_class:'bulk'}),reservation(id(1),{extra:1})]){
  assert.equal((await call(env,'reserve',body)).status,400);
 }
 assert.equal((await call(env,'reserve',reservation(id(1)),t1,{headers:{authorization:'Bearer '+t1,'content-type':'application/json','content-length':'5000'}})).status,400);
 assert.equal((await call(env,'reserve',reservation(id(1)),t1,{headers:{authorization:'Bearer '+t1,'content-type':'text/plain'}})).status,400);
 env.DB={prepare(){throw Error('database down')}};
 assert.deepEqual((await call(env,'reserve',reservation(id(1)))).data,{ok:false,authorized:false});
});
test('stale participant or late stop invalidates previously reserved send',async()=>{
 const env=await fixture();assert.equal((await call(env,'reserve',reservation(id(1)))).data.authorized,true);
 env.DB.db.prepare("UPDATE participants SET coverage_valid_until='2000-01-01T00:00:00.000Z' WHERE venture='two'").run();
 assert.equal((await call(env,'consume',{request_id:id(1)})).data.authorized,false);
 assert.equal((await call(env,'reserve',reservation(id(2)))).data.authorized,false);
});
test('output contains no secret, email or response caching',async()=>{
 const env=await fixture();const r=await call(env,'reserve',reservation(id(1)));
 assert.equal(r.headers.get('cache-control'),'no-store');
 assert.doesNotMatch(JSON.stringify(r.data),/person@example|box@example|aaaaaaa|hhhhhhh/);
});

test('cross-venture domain suppressions block reservations and already-reserved sends',async()=>{
 const env=await fixture();
 assert.equal((await call(env,'reserve',reservation(id(20)))).data.authorized,true);
 assert.equal((await call(env,'suppress',{domain:'Example.Test',reason:'opt-out'},t2)).data.ok,true);
 assert.equal((await call(env,'consume',{request_id:id(20)})).data.authorized,false);
 assert.equal((await call(env,'reserve',reservation(id(21),{recipient:'other@example.test'}))).data.authorized,false);
 const row=env.DB.db.prepare('SELECT target_hash FROM suppressions').get();
 assert.equal(row.target_hash,await hash('domain','example.test'));
 for (const data of [{domain:'@example.test',reason:'opt-out'},{domain:'example.test',recipient:'a@example.test',reason:'opt-out'},{reason:'opt-out'},{domain:'bad..test',reason:'opt-out'}])
  assert.equal((await call(env,'suppress',data)).status,400);
});
