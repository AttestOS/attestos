// @ts-nocheck: fake IMAP, local in-memory database; no actual inbox access.
import {afterEach, describe, expect, it, vi} from 'vitest';
import {makeEnv} from './helpers/env';
import {pollReplies} from '../src/outreach';
import {ImapSession} from '../src/mail/imap';
const LANE={MAILBOXES:'[{"id":"gm1","provider":"gmail","cold":3,"transactional":5,"hourly":10}]',MAILBOX_GM1_USER:'box@gmail.test',MAILBOX_GM1_PASS:'test-pass'};
const msg=(uid,from='stranger@example.test',text='Hello')=>({uid,flags:[],header:`From: ${from}\r\nSubject: Re: hello\r\n`,text:new TextEncoder().encode(text)});
const cursor=(q)=>q("SELECT key,value FROM settings WHERE key LIKE 'imap-history-v2:%' ORDER BY key");
afterEach(()=>vi.restoreAllMocks());

describe('Proofhand IMAP historical cursor (partial coverage only)',()=>{
 it('starts at UID 1 even when an older partial cursor exists, and processes oldest pages without skipping',async()=>{
  const {env,q}=await makeEnv(LANE);q("INSERT INTO settings(key,value) VALUES ('lane:gm1',?)",JSON.stringify({status:'ok',imap:{INBOX:{v:7,u:90}}}));
  q("INSERT INTO outbox(to_email,subject,body,kind,status) VALUES ('old@example.test','old','x','first','sent')");
  const searches=[];
  vi.spyOn(ImapSession,'open').mockImplementation(async()=>({
   async examine(){return {uidValidity:7,uidNext:101,exists:100}},
   async uidSearch(c){searches.push(c);const n=Number(c.match(/UID (\d+)/)[1]);return Array.from({length:101-n},(_,i)=>i+n)},
   async fetch(ids){return ids.map(uid=>uid===1?msg(uid,'old@example.test','Please stop emailing me.'):msg(uid))},async logout(){}
  }));
  await pollReplies(env);expect(searches[0]).toBe('UID 1:*');expect(JSON.parse(cursor(q)[0].value).u).toBe(40);
  expect(q("SELECT reason FROM suppress WHERE email='old@example.test'")[0].reason).toBe('replied-no');
  await pollReplies(env);expect(searches[1]).toBe('UID 41:*');expect(JSON.parse(cursor(q)[0].value).u).toBe(80);
  await pollReplies(env);expect(searches[2]).toBe('UID 81:*');expect(JSON.parse(cursor(q)[0].value).u).toBe(100);
  expect(JSON.parse(q("SELECT value FROM settings WHERE key='lane:gm1'")[0].value).imap.INBOX.u).toBe(90);
 });
 it('a missing message or changed UIDVALIDITY never advances cursor',async()=>{
  for(const failure of ['missing','validity']){
   const {env,q}=await makeEnv(LANE);let exams=0;
   vi.spyOn(ImapSession,'open').mockImplementation(async()=>({
    async examine(){return {uidValidity:failure==='validity'&&++exams===2?8:7,uidNext:4,exists:3}},
    async uidSearch(){return [1,2,3]},async fetch(ids){return (failure==='missing'?ids.slice(1):ids).map(uid=>msg(uid))},async logout(){}
   }));
   await pollReplies(env);expect(cursor(q)).toHaveLength(0);vi.restoreAllMocks();
  }
 });
 it('UIDVALIDITY reset and a changed mailbox force backfill instead of reusing the old mark',async()=>{
  const {env,q}=await makeEnv(LANE);let validity=7,searches=[];
  vi.spyOn(ImapSession,'open').mockImplementation(async()=>({
   async examine(){return {uidValidity:validity,uidNext:3,exists:2}},async uidSearch(c){searches.push(c);return [1,2]},async fetch(ids){return ids.map(uid=>msg(uid))},async logout(){}
  }));
  await pollReplies(env);await pollReplies(env);expect(searches.slice(0,2)).toEqual(['UID 1:*','UID 3:*']);
  validity=8;await pollReplies(env);expect(searches.at(-1)).toBe('UID 1:*');expect(JSON.parse(cursor(q)[0].value).v).toBe(8);
  env.MAILBOX_GM1_USER='different@gmail.test';await pollReplies(env);expect(searches.at(-1)).toBe('UID 1:*');expect(cursor(q)).toHaveLength(2);
 });
 it('preserves a concurrent lane pause and will not overwrite a newer cursor',async()=>{
  const {env,q}=await makeEnv(LANE);let change=false,exams=0;
  vi.spyOn(ImapSession,'open').mockImplementation(async()=>({
   async examine(){
    exams++;if(change&&exams===2){q("UPDATE settings SET value=? WHERE key LIKE 'imap-history-v2:%'",JSON.stringify({v:7,u:42}));q("INSERT INTO settings(key,value) VALUES ('lane:gm1',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",JSON.stringify({status:'paused'}))}
    return {uidValidity:7,uidNext:51,exists:50}},
   async uidSearch(c){const n=Number(c.match(/UID (\d+)/)[1]);return Array.from({length:51-n},(_,i)=>i+n)},
   async fetch(ids){return ids.map(uid=>msg(uid))},async logout(){}
  }));
  await pollReplies(env);expect(JSON.parse(cursor(q)[0].value).u).toBe(40);
  change=true;exams=0;await pollReplies(env);
  expect(JSON.parse(cursor(q)[0].value).u).toBe(42);expect(JSON.parse(q("SELECT value FROM settings WHERE key='lane:gm1'")[0].value).status).toBe('paused');
 });
 it('missing or malformed IMAP SEARCH responses fail instead of appearing as an empty inbox',async()=>{
  const session=ImapSession.over({});
  for(const lines of [[],['* SEARCH 1 x'],['* SEARCH 1 1'],['* SEARCH 0'],['* SEARCH 9007199254740992']]){
   session.cmd=async()=>({status:'OK',untagged:lines.map(line=>({line,literals:[]})),text:''});
   await expect(session.uidSearch('UID 1:*')).rejects.toThrow();
  }
  session.cmd=async()=>({status:'OK',untagged:[{line:'* SEARCH',literals:[]}],text:''});
  expect(await session.uidSearch('UID 1:*')).toEqual([]);
 });
 it('malformed fetched headers do not advance the cursor',async()=>{
  const {env,q}=await makeEnv(LANE);
  vi.spyOn(ImapSession,'open').mockImplementation(async()=>({
   async examine(){return {uidValidity:7,uidNext:2,exists:1}},async uidSearch(){return [1]},
   async fetch(){return [{uid:1,header:'',text:new Uint8Array()}]},async logout(){}
  }));
  await pollReplies(env);expect(cursor(q)).toHaveLength(0);
 });
 it('only processes UIDNEXT snapshot; later-arriving messages wait for next poll',async()=>{
  const {env,q}=await makeEnv(LANE);let next=3;const fetched=[];
  vi.spyOn(ImapSession,'open').mockImplementation(async()=>({
   async examine(){return {uidValidity:7,uidNext:next,exists:next-1}},async uidSearch(){return [1,2,3]},
   async fetch(ids){fetched.push([...ids]);return ids.map(uid=>msg(uid))},async logout(){}
  }));
  await pollReplies(env);expect(fetched[0]).toEqual([1,2]);expect(JSON.parse(cursor(q)[0].value).u).toBe(2);
  next=4;await pollReplies(env);expect(fetched[1]).toEqual([3]);expect(JSON.parse(cursor(q)[0].value).u).toBe(3);
 });
});
