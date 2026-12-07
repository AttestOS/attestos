// @ts-nocheck: test fixtures use the SQLite D1 stand-in and a mocked mail transport.
import { describe, it, expect } from 'vitest';
import { makeEnv } from './helpers/env';
import { recordHistoricalSignal, nextReplyUids } from '../src/outreach';
import { enqueue } from '../src/mail/outbox';

describe('Proofhand historical mail exclusion ledger', () => {
  it('records a stop from a previously sent address even without an active prospect and cancels cold queues', async () => {
    const { env, q } = await makeEnv();
    q("INSERT INTO outbox (to_email, subject, body, kind, status) VALUES (?,?,?,?,?)", 'person@example.test', 'old', 'x', 'notice', 'sent');
    for (const kind of ['first', 'follow', 'nudge']) await enqueue(env, { to: 'person@example.test', subject: 'x', body: 'x', kind });
    expect(await recordHistoricalSignal(env, 'PERSON@example.test', 'replied-no')).toBe(true);
    expect(q("SELECT reason FROM suppress WHERE email = ?", 'person@example.test')[0].reason).toBe('replied-no');
    expect(q("SELECT count(*) n FROM outbox WHERE status = 'queued'")[0].n).toBe(0);
    expect(await enqueue(env, { to: 'person@example.test', subject: 'x', body: 'x', kind: 'first' })).toBeNull();
  });
  it('records bounces and undeliverable for sent recipients', async () => {
    const { env, q } = await makeEnv();
    for (const address of ['one@example.test', 'two@example.test'])
      q("INSERT INTO outbox (to_email, subject, body, kind, status) VALUES (?,?,?,?,?)", address, 'old', 'x', 'notice', 'sent');
    expect(await recordHistoricalSignal(env, 'one@example.test', 'bounced')).toBe(true);
    expect(await recordHistoricalSignal(env, 'two@example.test', 'undeliverable')).toBe(true);
    expect(q('SELECT count(*) n FROM suppress')[0].n).toBe(2);
  });
  it('does not suppress unknown addresses or malformed input', async () => {
    const { env, q } = await makeEnv();
    expect(await recordHistoricalSignal(env, 'unknown@example.test', 'replied-no')).toBe(false);
    expect(await recordHistoricalSignal(env, 'not-an-email', 'bounced')).toBe(false);
    expect(q('SELECT count(*) n FROM suppress')[0].n).toBe(0);
  });
  it('paginates oldest first instead of losing more than 40 new replies', () => {
    const all = Array.from({ length: 100 }, (_, i) => 100 - i);
    const first = nextReplyUids(all, 1);
    expect(first).toHaveLength(40);
    expect(first[0]).toBe(1);
    expect(first[39]).toBe(40);
    const second = nextReplyUids(all, first[39] + 1);
    expect(second[0]).toBe(41);
    expect(second[39]).toBe(80);
  });
});
