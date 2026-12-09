import type { Env } from '../env';
import {run} from '../lib/db';
import type { Coordinator } from './coordination';
const reasonOf = (reason: string) => ({'bounced':'bounced','undeliverable':'undeliverable',
  'reply-stop':'reply-stop','replied-no':'reply-stop'} as Record<string,string>)[reason] || 'opt-out';
export async function hasPendingSuppressions(env: Env): Promise<boolean> {
  const r = await env.DB.prepare('SELECT 1 AS pending FROM coordination_suppression_outbox WHERE revision > acknowledged_revision LIMIT 1').all();
  if (!r.success || !Array.isArray(r.results)) throw new Error('suppression state unavailable');
  return r.results.length > 0;
}
export async function flushSuppressions(env: Env, coordinator: Coordinator, limit = 8): Promise<boolean> {
  try {
    const result = await env.DB.prepare('SELECT email,reason,revision FROM coordination_suppression_outbox WHERE revision > acknowledged_revision ORDER BY email LIMIT ?').bind(limit).all<{email:string;reason:string;revision:number}>();
    if (!result.success || !Array.isArray(result.results)) return false;
    for (const r of result.results) {
      if (typeof r.email !== 'string' || !r.email || r.email !== r.email.trim()) return false;
      if (!(await coordinator('suppress',{recipient:r.email,reason:reasonOf(r.reason)}))) return false;
      const ack = await run(env, 'UPDATE coordination_suppression_outbox SET acknowledged_revision=? WHERE email=? AND revision=?',r.revision,r.email,r.revision);
      if (!ack.success) return false;
    }
    return !(await hasPendingSuppressions(env));
  } catch { return false; }
}
