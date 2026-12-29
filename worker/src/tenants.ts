import type { Env } from "./env";
import { all, changes, first, run } from "./lib/db";
import { randomId } from "./lib/crypto";
import type { Account } from "./accounts";

// Tenant pool: pre-provisioned, claimable account shells (one entitlement-
// neutral tier, 'signup'). Plan is DERIVED by refreshPlan() from Whop
// memberships + comp_plan after claim — never stamped on a shell. A shell is
// locked three ways (status 'pool' — login/currentAccount require 'active';
// pw_hash sentinel 'pool-no-login' — verifyPassword fails closed on
// non-pbkdf2 values; verified=0 with an unguessable @invalid email) and the
// acc_<random16> id minted here is kept at claim, so signup's post-claim tail
// (leads, refreshPlan, verify link, session) runs unchanged. Claim is one
// UPDATE in signup(); pool-empty falls through to today's INSERT path.

export const POOL_TIER = "signup";
export const SHELL_PW_HASH = "pool-no-login";

type ShellRow = { pool_state?: string | null; status?: string | null };

/** True for rows still claimable by signup. Guards (resetRequest, admin
 *  counts/search/edits) use it so shells stay invisible and cannot be
 *  reset, edited or counted into life. */
export const isPoolShell = (row: ShellRow | null | undefined): boolean =>
  row?.pool_state === "unclaimed" && row?.status === "pool";

export async function poolCount(env: Env): Promise<number> {
  const r = await first<{ n: number }>(env, "SELECT COUNT(*) AS n FROM accounts WHERE pool_state = 'unclaimed' AND status = 'pool'");
  return Number(r?.n || 0);
}

/** Create `count` unclaimed account shells. Owner/batch only (admin route).
 *  The sentinel hash keeps provisioning free of PBKDF2 cost; claim pays the
 *  one hash today's signup pays, via the caller's precomputed pwHash. */
export async function provisionAccountShells(env: Env, { count = 25 }: { count?: number } = {}) {
  const made: string[] = [];
  for (let i = 0; i < count; i++) {
    const id = `acc_${randomId(16)}`;
    const email = `pool-${randomId(32)}@invalid`;
    try {
      await run(env,
        "INSERT INTO accounts (id, email, pw_hash, plan, comp_plan, sess_ver, verified, status, pool_state, pool_tier, pool_precreated_at) " +
        "VALUES (?, ?, ?, 'free', NULL, 1, 0, 'pool', 'unclaimed', ?, datetime('now'))",
        id, email, SHELL_PW_HASH, POOL_TIER);
      made.push(id);
    } catch {
      // UNIQUE collision on id/email — skip and continue the batch.
    }
  }
  return { tier: POOL_TIER, made, pool: await poolCount(env) };
}

export type ClaimResult =
  | { ok: true; account: Account }
  | { ok: false; reason: "pool_empty" | "email_taken" | "invalid_email" };

/**
 * Rebind the oldest unclaimed shell onto a real signup: email + password hash
 * + verified flag (1 only when signup proved mailbox control via the claim
 * token, exactly as today's `verified` local). Caller then runs today's
 * post-signup steps unchanged. Idempotency key is the email itself
 * (accounts.email is UNIQUE): a concurrent signup with the same email trips
 * UNIQUE here and reports 'email_taken', after which the caller's INSERT
 * OR IGNORE path produces today's clean 409.
 */
export async function claimAccountShell(env: Env, { email, pwHash, verified = 0 }: { email: string; pwHash: string; verified?: number }): Promise<ClaimResult> {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail) || cleanEmail.endsWith("@invalid") || !pwHash) {
    return { ok: false, reason: "invalid_email" };
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    const cand = await first<{ id: string }>(env,
      "SELECT id FROM accounts WHERE pool_state = 'unclaimed' AND status = 'pool' ORDER BY pool_precreated_at ASC, created_at ASC LIMIT 1");
    if (!cand) return { ok: false, reason: "pool_empty" };
    let res;
    try {
      res = await run(env,
        "UPDATE accounts SET email = ?, pw_hash = ?, verified = ?, status = 'active', plan = 'free', pool_state = 'claimed' " +
        "WHERE id = ? AND pool_state = 'unclaimed' AND status = 'pool'",
        cleanEmail, pwHash, verified ? 1 : 0, cand.id);
    } catch (err) {
      if (/unique|constraint/i.test(String((err as Error)?.message || err))) return { ok: false, reason: "email_taken" };
      throw err;
    }
    if (changes(res) === 1) {
      const account = await first<Account>(env, "SELECT id, email, plan, comp_plan, sess_ver, verified, status, created_at, last_login FROM accounts WHERE id = ?", cand.id);
      if (account) return { ok: true, account };
    }
    // Lost the race for that shell — loop and take the next one.
  }
  return { ok: false, reason: "pool_empty" };
}

/**
 * Delete unclaimed shells older than maxAgeDays. Shells are generic and cheap
 * (no reserved resources, no tier value), so ALL unclaimed shells reap on the
 * same clock from the daily cron. Guards refuse deletion once a shell has
 * sites (passkeys hang off sites, so the join covers both) — impossible while
 * sign-in is locked, but the invariant stays explicit. Claimed accounts are
 * never touched (pool_state filter).
 */
export async function reapAccountShells(env: Env, { maxAgeDays = 30 }: { maxAgeDays?: number } = {}) {
  const days = Number.isFinite(maxAgeDays) ? Math.max(0, Math.floor(maxAgeDays)) : 30;
  const stale = await all<{ id: string }>(env,
    "SELECT id FROM accounts WHERE pool_state = 'unclaimed' AND status = 'pool' AND pool_precreated_at <> '' AND pool_precreated_at < datetime('now', ?)",
    `-${days} days`);
  let reaped = 0;
  for (const row of stale) {
    const r = await run(env,
      "DELETE FROM accounts WHERE id = ? AND pool_state = 'unclaimed' AND status = 'pool' AND " +
      "NOT EXISTS (SELECT 1 FROM sites WHERE account_id = accounts.id) AND " +
      "NOT EXISTS (SELECT 1 FROM passkeys p JOIN sites s ON s.id = p.site_id WHERE s.account_id = accounts.id)",
      row.id);
    reaped += changes(r);
  }
  return { tier: POOL_TIER, reaped, remaining: await poolCount(env) };
}
