// A narrow coordination gateway. It never sends mail and cannot enable the database.
// All content is private; never log request bodies, credentials, addresses or responses.
import { RESERVE, CONSUME } from './sql.js';
const encoder = new TextEncoder();
const asHex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2,'0')).join('');
const json = (body, status=200) => new Response(JSON.stringify(body), {status, headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const fail = () => json({ok:false, authorized:false}, 503);

async function digest(s) { return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(s))); }
async function equalToken(a,b) {
  const [x,y]=await Promise.all([digest(a),digest(b)]);let d=0;
  for(let i=0;i<x.length;i++) d |= x[i]^y[i];
  return d===0;
}
async function authenticate(req,env) {
  const raw=req.headers.get('authorization') || '';
  if (!raw.startsWith('Bearer ') || raw.length>256) return null;
  let tokens;
  try { tokens=JSON.parse(env.CLIENT_TOKENS || ''); } catch { return null; }
  if (!tokens || Array.isArray(tokens) || typeof tokens!=='object') return null;
  const candidate=raw.slice(7);let match=null;
  // Traverse all configured tokens to avoid stopping at the first matching entry.
  for(const [venture,token] of Object.entries(tokens)) {
    if (!/^[a-z0-9-]{1,40}$/.test(venture) || typeof token!=='string' || token.length<40 || token.length>200) return null;
    if(await equalToken(candidate,token)) { if(match!==null) return null; match=venture; }
  }
  return match;
}
function address(raw) {
  if(typeof raw!=='string') throw new Error('invalid address');
  const v=raw.trim().toLowerCase();
  // Fail closed for unfamiliar address forms rather than guessing normalization.
  if(v.length>254 || !/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}$/.test(v)) throw new Error('invalid address');
  const [local,host]=v.split('@');
  if(local.length>64 || local.startsWith('.') || local.endsWith('.') || local.includes('..') ||
     host.split('.').some(label=>label.length>63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label))) throw new Error('invalid address');
  return v;
}
function domain(raw) {
  if (typeof raw !== 'string') throw new Error('invalid domain');
  const host = raw.trim().toLowerCase();
  // Reuse the same conservative canonicalization as address hashing.
  if (address('x@' + host).split('@')[1] !== host) throw new Error('invalid domain');
  return host;
}
async function keyedHash(secret,kind,value) {
  if(typeof secret!=='string' || secret.length<40)throw new Error('missing hash key');
  const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return asHex(await crypto.subtle.sign('HMAC',key,encoder.encode(kind+':'+value)));
}
async function bodyOf(req) {
  const type=req.headers.get('content-type') || '';
  if(!/^application\/json(?:\s*;|$)/i.test(type))throw new Error('type');
  const declared=req.headers.get('content-length');
  if(declared && (!/^\d+$/.test(declared) || Number(declared)>4096))throw new Error('size');
  if(!req.body)throw new Error('empty');
  const reader=req.body.getReader();const chunks=[];let size=0;
  for(;;) { const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();throw new Error('size');}chunks.push(value); }
  const bytes=new Uint8Array(size);let i=0;for(const c of chunks){bytes.set(c,i);i+=c.length;}
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!data || typeof data!=='object' || Array.isArray(data))throw new Error('body');
  return data;
}
function fields(obj,allowed) { if(Object.keys(obj).some(k=>!allowed.includes(k)))throw new Error('unknown field'); }
function requestId(v,id) {
  if(typeof id!=='string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))throw new Error('invalid id');
  return v+':'+id;
}
function statement(db,sql,params) {
  const vals=[];const positional=sql.replace(/:([a-z_]+)/g,(_,k)=>{
    if(!Object.hasOwn(params,k))throw new Error('missing parameter');vals.push(params[k]);return '?';
  });
  return db.prepare(positional).bind(...vals);
}
async function hashes(env, mailbox, recipient) {
  const m=address(mailbox),r=address(recipient),domain=r.split('@')[1];
  const [mailbox_hash,recipient_hash,domain_hash]=await Promise.all([
    keyedHash(env.HASH_KEY,'mailbox',m),keyedHash(env.HASH_KEY,'email',r),keyedHash(env.HASH_KEY,'domain',domain)]);
  return {mailbox_hash,recipient_hash,domain_hash};
}
export default {
 async fetch(req,env) {
  try {
    if(req.method!=='POST')return json({ok:false},405);
    const url=new URL(req.url);
    if(!['/reserve','/consume','/suppress'].includes(url.pathname) || url.search)return json({ok:false},404);
    const venture=await authenticate(req,env);
    if(!venture)return json({ok:false},401);
    if(!env.DB || typeof env.HASH_KEY!=='string' || env.HASH_KEY.length<40)return fail();
    let data;try {data=await bodyOf(req);} catch {return json({ok:false},400);}
    if(url.pathname==='/reserve') {
      try {
        fields(data,['request_id','mailbox','recipient','mail_class']);
        const id=requestId(venture,data.request_id);
        if(!['cold','transactional'].includes(data.mail_class))return json({ok:false},400);
        const h=await hashes(env,data.mailbox,data.recipient);
        const result=await statement(env.DB,RESERVE,{request_id:id,venture,...h,mail_class:data.mail_class}).all();
        if(!result || result.success===false || !Array.isArray(result.results) || result.results.length>1) return fail();
        return json({ok:true,authorized:result.results.length===1});
      } catch(e) { if(e instanceof TypeError || /invalid|unknown field|missing hash key/.test(String(e.message))) return json({ok:false},400); throw e; }
    }
    if(url.pathname==='/consume') {
      let id;try {fields(data,['request_id']);id=requestId(venture,data.request_id);} catch {return json({ok:false},400);}
      const result=await statement(env.DB,CONSUME,{request_id:id,venture}).all();
      if(!result || result.success===false || !Array.isArray(result.results) || result.results.length>1) return fail();
      return json({ok:true,authorized:result.results.length===1});
    }
    try {
      fields(data,['recipient','domain','reason']);
      if(!['reply-stop','opt-out','bounced','undeliverable'].includes(data.reason))return json({ok:false},400);
      if(Object.hasOwn(data,'recipient') === Object.hasOwn(data,'domain'))return json({ok:false},400);
      const kind=Object.hasOwn(data,'domain') ? 'domain' : 'email';
      const value=kind==='domain' ? domain(data.domain) : address(data.recipient);
      const target=await keyedHash(env.HASH_KEY,kind,value);
      const result=await env.DB.prepare('INSERT OR IGNORE INTO suppressions(target_hash,reason) VALUES (?,?)').bind(target,data.reason).run();
      if(!result || result.success===false)return fail();
      return json({ok:true});
    } catch(e) { if(e instanceof TypeError || /invalid|unknown field|missing hash key/.test(String(e.message))) return json({ok:false},400);throw e; }
  } catch { return fail(); }
 }
};
