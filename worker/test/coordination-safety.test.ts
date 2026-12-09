// @ts-nocheck: synthetic gateway and SMTP; never uses provider credentials.
import {afterEach, describe, expect, it, vi} from 'vitest';
const deliveries: string[]=[];
let sendFailure: Error | null=null;
let onSend: (()=>void) | null=null;
vi.mock('../src/mail/smtp',async(orig)=>{const real=await orig();return {...real,
 SmtpSession:{open:async()=>({async send(_from,to){if(sendFailure)throw sendFailure;deliveries.push(to);if(onSend)onSend();return '250 accepted'},async quit(){}})}}});
import {makeEnv} from './helpers/env';
import {makeD1} from './helpers/d1';
import {enqueue,processOutbox,suppress} from '../src/mail/outbox';
import {flushSuppressions} from '../src/mail/suppression-sync';
import {coordinationClient} from '../src/mail/coordination';
const LANE={MAILBOXES:'[{"id":"gm1","provider":"gmail","cold":30,"transactional":40,"hourly":10}]',MAILBOX_GM1_USER:'box@gmail.com',MAILBOX_GM1_PASS:'test-pass'};
afterEach(()=>{deliveries.length=0;sendFailure=null;onSend=null;vi.unstubAllGlobals()});
async function setup(){const o=await makeEnv(LANE);const id=await enqueue(o.env,{to:'one@example.test',subject:'s',body:'body',kind:'first'});return {...o,id};}

describe('shared mailbox coordination',()=>{
 it('fails closed and preserves the queue on absent, reserve or consume denial',async()=>{
  for(const deny of ['missing','reserve','consume']){
   const {env,q,id}=await setup();const before=q('SELECT * FROM outbox WHERE id=?',id)[0];
   if(deny==='missing')delete env.MAIL_COORDINATOR_TEST;else env.MAIL_COORDINATOR_TEST=async op=>op!==deny;
   await processOutbox(env);expect(q('SELECT * FROM outbox WHERE id=?',id)[0]).toEqual(before);expect(deliveries).toHaveLength(0);
  }
 });
 it('backfills existing stops; idempotent migration preserves acknowledgements; updates become pending',async()=>{
  const d=await makeD1({upTo:'0002'});
  d.q("INSERT INTO suppress(email,reason) VALUES ('old@example.test','replied-no')");d.migrate('0003');
  const env={DB:d.DB};const ops=[];
  expect(await flushSuppressions(env,async(op,data)=>{ops.push({op,...data});return true})).toBe(true);
  expect(ops).toEqual([{op:'suppress',recipient:'old@example.test',reason:'reply-stop'}]);
  d.migrate('0003');expect(d.q('SELECT revision-acknowledged_revision AS n FROM coordination_suppression_outbox')[0].n).toBe(0);
  d.q("UPDATE suppress SET reason='bounced' WHERE email='old@example.test'");
  expect(d.q('SELECT revision-acknowledged_revision AS n FROM coordination_suppression_outbox')[0].n).toBe(1);
 });
 it('does not acknowledge a stop changed during transmission',async()=>{
  const {env,q}=await setup();await suppress(env,'old@example.test','replied-no');
  expect(await flushSuppressions(env,async()=>{q("UPDATE suppress SET reason='bounced' WHERE email='old@example.test'");return true})).toBe(false);
  expect(q('SELECT revision-acknowledged_revision n FROM coordination_suppression_outbox')[0].n).toBe(2);
  expect(await flushSuppressions(env,async()=>true)).toBe(true);
 });
 it('unavailable, failed, or incomplete suppression sync blocks sends without changing queue',async()=>{
  for(const type of ['missing','failure','backlog']){
   const {env,q,id}=await setup();
   if(type==='missing')q('DROP TABLE coordination_suppression_outbox');else for(let i=0;i<(type==='backlog'?9:1);i++)q('INSERT INTO suppress(email,reason) VALUES (?,?)',`u${i}@elsewhere.test`,'replied-no');
   env.MAIL_COORDINATOR_TEST=async op=>type!=='failure'||op!=='suppress';
   const before=q('SELECT * FROM outbox WHERE id=?',id)[0];expect((await processOutbox(env)).reason).toBe('suppression synchronization pending');
   expect(q('SELECT * FROM outbox WHERE id=?',id)[0]).toEqual(before);expect(deliveries).toHaveLength(0);
  }
 });
 it('stop or lane pause during consume prevents SMTP and preserves queue state',async()=>{
  for(const event of ['stop','pause','row']){
   const {env,q,id}=await setup();
   env.MAIL_COORDINATOR_TEST=async op=>{if(op==='consume'){
    if(event==='stop')await suppress(env,'one@example.test','replied-no');
    if(event==='pause')q("INSERT INTO settings(key,value) VALUES ('lane:gm1','{\"status\":\"paused\"}')");
    if(event==='row')q("UPDATE outbox SET status='failed',error='stopped' WHERE id=?",id);
   }return true};
   await processOutbox(env);expect(deliveries).toHaveLength(0);
   expect(q('SELECT status FROM outbox WHERE id=?',id)[0].status).toBe(event==='row'?'failed':'queued');
  }
 });
 it('a timeout after DATA and stale sending claims are quarantined, never retried',async()=>{
  const {env,q,id}=await setup();sendFailure=Error('connection lost after DATA');
  await processOutbox(env);expect(q('SELECT status FROM outbox WHERE id=?',id)[0].status).toBe('uncertain');
  sendFailure=null;await processOutbox(env);expect(deliveries).toHaveLength(0);
  q("UPDATE outbox SET status='sending',created_at='2000-01-01 00:00:00' WHERE id=?",id);
  await processOutbox(env);expect(q('SELECT status FROM outbox WHERE id=?',id)[0].status).toBe('sending');
 });
 it('post-acceptance database failure quarantines instead of automatically retrying',async()=>{
  const {env,q,id}=await setup(),old=env.DB.prepare;let once=true;
  env.DB.prepare=sql=>{if(once&&sql.startsWith("UPDATE outbox SET status = 'sent'")){once=false;throw Error('synthetic D1 failure')}return old(sql)};
  await processOutbox(env);expect(deliveries).toHaveLength(1);expect(q('SELECT status FROM outbox WHERE id=?',id)[0].status).toBe('uncertain');
  await processOutbox(env);expect(deliveries).toHaveLength(1);
 });
 it('a stop recorded in flight is not overwritten by the eventual SMTP response',async()=>{
  const {env,q,id}=await setup();
  onSend=()=>q("UPDATE outbox SET status='failed', error='stop during SMTP' WHERE id=?",id);
  await processOutbox(env);expect(deliveries).toHaveLength(1);
  expect(q('SELECT status,error FROM outbox WHERE id=?',id)[0]).toMatchObject({status:'failed',error:'stop during SMTP'});
  await processOutbox(env);expect(deliveries).toHaveLength(1);
 });
 it('competing attempts do not both reach SMTP',async()=>{
  const {env}=await setup();let count=0,release;const gate=new Promise(r=>release=r);
  env.MAIL_COORDINATOR_TEST=async op=>{if(op==='reserve'){if(++count===2)release();await gate;}return true};
  await Promise.all([processOutbox(env),processOutbox(env)]);expect(deliveries).toHaveLength(1);
 });
 it('rejects unsafe URLs, timeouts, malformed responses and denial',async()=>{
  const env={MAIL_COORDINATOR_URL:'https://coldcode-mail-coordinator.proofhand-test.workers.dev/',MAIL_COORDINATOR_TOKEN:'x'.repeat(64)};
  expect(coordinationClient({...env,MAIL_COORDINATOR_URL:'https://untrusted.test/'})).toBeNull();
  for(const f of [async()=>{throw Error('timeout')},async()=>new Response('not json'),async()=>new Response('{"ok":true}'),async()=>new Response('',{status:503})])
   expect(await coordinationClient(env,f)('reserve',{recipient:'synthetic@example.test'})).toBe(false);
 });
});
