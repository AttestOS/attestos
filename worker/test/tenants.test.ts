// @ts-nocheck
import { describe, expect, it } from "vitest";
import { call, cookieOf, makeEnv, post } from "./helpers/env";
import { signLink } from "../src/lib/auth";
import { signStandardWebhook } from "../src/webhooks/verify";
import { poolCount, reapAccountShells } from "../src/tenants";

const PW = "correct horse battery";

async function ownerCookie(env) {
  const ok = await post(env, "/admin/api/login", { password: "owner-pass-123" });
  if (ok.status !== 200) throw new Error(`owner login ${ok.status}`);
  return cookieOf(ok);
}

const shellRow = (q) => q("SELECT * FROM accounts WHERE status = 'pool' ORDER BY pool_precreated_at ASC LIMIT 1")[0];

describe("tenant pool admin", () => {
  it("provision/counts are owner-gated; shells stay out of customer counts and search", async () => {
    const { env, q } = await makeEnv();
    expect((await post(env, "/admin/api/tenant-pool/provision", { count: 2 })).status).toBe(401);
    expect((await call(env, "/admin/api/tenant-pool/counts")).status).toBe(401);
    const cookie = await ownerCookie(env);
    const made = await (await post(env, "/admin/api/tenant-pool/provision", { count: 2 }, { cookie })).json();
    expect(made).toMatchObject({ ok: true, tier: "signup", made: 2, pool: 2 });
    // Shell locks: placeholder email, sentinel hash, unverified, pool status.
    const shell = shellRow(q);
    expect(shell.email).toMatch(/^pool-[a-z0-9]+@invalid$/);
    expect(shell.pw_hash).toBe("pool-no-login");
    expect(shell.verified).toBe(0);
    expect(shell.plan).toBe("free");
    // A placeholder can never sign in (sentinel fails verifyPassword closed).
    expect((await post(env, "/api/v1/account/login", { email: shell.email, password: PW })).status).toBe(401);
    // Overview counts real customers only, pool reported apart.
    const ov = await (await call(env, "/admin/api/overview", { cookie })).json();
    expect(ov.accounts).toBe(0);
    expect(ov.pool_shells).toBe(2);
    // One real signup claims a shell and from then on counts as a customer.
    await post(env, "/api/v1/account/signup", { email: "real@shop.example", password: PW });
    const ov2 = await (await call(env, "/admin/api/overview", { cookie })).json();
    expect(ov2.accounts).toBe(1);
    expect(ov2.pool_shells).toBe(1);
    const counts = await (await call(env, "/admin/api/tenant-pool/counts", { cookie })).json();
    expect(counts.pool).toBe(1); // the real signup above claimed one shell
    const search = await (await call(env, "/admin/api/accounts?q=pool", { cookie })).json();
    expect(search.accounts).toEqual([]);
  });
});

describe("tenant pool claim at signup", () => {
  it("binds the oldest shell keeping its id; duplicate signup still 409s via the legacy path", async () => {
    const { env, q } = await makeEnv();
    const cookie = await ownerCookie(env);
    await post(env, "/admin/api/tenant-pool/provision", { count: 2 }, { cookie });
    const shell = shellRow(q);
    const r = await post(env, "/api/v1/account/signup", { email: "Buyer@Shop.example", password: PW });
    expect(r.status).toBe(201);
    const row = q("SELECT * FROM accounts WHERE id = ?", shell.id)[0];
    expect(row.email).toBe("buyer@shop.example");
    expect(row.status).toBe("active");
    expect(row.pool_state).toBe("claimed");
    expect(row.pw_hash).toMatch(/^pbkdf2\$/);
    expect(row.verified).toBe(0);
    expect(q("SELECT COUNT(*) AS n FROM accounts")[0].n).toBe(2); // bound, not inserted
    expect(await poolCount(env)).toBe(1);
    // Session from the claiming signup works like any fresh account's.
    const me = await (await call(env, "/api/v1/account/me", { cookie: cookieOf(r) })).json();
    expect(me).toMatchObject({ email: "buyer@shop.example", verified: false, plans: ["free"] });
    // Retry with the same email: claim trips UNIQUE(email) -> INSERT OR IGNORE -> today's 409.
    expect((await post(env, "/api/v1/account/signup", { email: "buyer@shop.example", password: PW })).status).toBe(409);
    expect(await poolCount(env)).toBe(1, "the 409 consumed no shell");
  });

  it("pool-empty signup is today's INSERT path verbatim", async () => {
    const { env, q } = await makeEnv();
    const r = await post(env, "/api/v1/account/signup", { email: "solo@shop.example", password: PW });
    expect(r.status).toBe(201);
    const row = q("SELECT * FROM accounts WHERE email = 'solo@shop.example'")[0];
    expect(row.pool_state).toBe("");
    expect(row.status).toBe("active");
  });

  it("purchase-before-signup attaches at a claim-token signup on the claimed shell", async () => {
    const SECRET = `whsec_${btoa("whop-test-secret-1234567890")}`;
    const { env, q } = await makeEnv({ WHOP_WEBHOOK_SECRET: SECRET, WHOP_PLAN_MAP: '{"plan_int":"integrity"}' });
    const ts = Math.floor(Date.now() / 1000);
    const raw = JSON.stringify({ type: "membership.activated", data: { id: "mem_1", status: "active", user: { id: "user_1", email: "buyer@shop.example" }, plan: { id: "plan_int" } } });
    const sig = await signStandardWebhook(SECRET, "msg_pre", ts, raw);
    const hookRes = await call(env, "/api/webhooks/whop", { method: "POST", body: raw, origin: null, headers: { "webhook-id": "msg_pre", "webhook-timestamp": String(ts), "webhook-signature": sig, "content-type": "application/json" } });
    expect(hookRes.status).toBe(200);
    const cookie = await ownerCookie(env);
    await post(env, "/admin/api/tenant-pool/provision", { count: 1 }, { cookie });
    const shell = shellRow(q);
    const claim = await signLink(env, "reset", { e: "buyer@shop.example" }, 14 * 86400);
    const r = await post(env, "/api/v1/account/signup", { email: "buyer@shop.example", password: PW, claim });
    expect(r.status).toBe(201);
    expect((await r.json()).verified).toBe(true);
    const row = q("SELECT * FROM accounts WHERE id = ?", shell.id)[0];
    expect(row.email).toBe("buyer@shop.example");
    expect(row.verified).toBe(1);
    const me = await (await call(env, "/api/v1/account/me", { cookie: cookieOf(r) })).json();
    expect(me.plans).toEqual(["integrity"]); // waiting membership attached in the claiming request
  });
});

describe("tenant pool guards", () => {
  it("shells cannot be reset or verified into life, and reset/request stays silent for them", async () => {
    const { env, q } = await makeEnv({
      MAILBOXES: '[{"id":"gm1","provider":"gmail","fromName":"AttestOS","transactional":5,"hourly":6}]',
      MAILBOX_GM1_USER: "sender@example.org",
      MAILBOX_GM1_PASS: "test-only-not-a-credential",
    });
    const cookie = await ownerCookie(env);
    await post(env, "/admin/api/tenant-pool/provision", { count: 1 }, { cookie });
    const shell = shellRow(q);
    // Forged-in-test reset token for the shell: confirm must refuse (pool guard in the UPDATE).
    const rt = await signLink(env, "reset", { a: shell.id, v: shell.sess_ver, e: shell.email }, 3600);
    expect((await post(env, "/api/v1/account/reset/confirm", { token: rt, password: "brand new password" })).status).toBe(400);
    // Forged verify token: the UPDATE's pool guard refuses too.
    const vt = await signLink(env, "verify", { a: shell.id, e: shell.email }, 3600);
    expect((await call(env, `/api/v1/account/verify?t=${encodeURIComponent(vt)}`)).status).toBe(302);
    const after = q("SELECT * FROM accounts WHERE id = ?", shell.id)[0];
    expect(after.pool_state).toBe("unclaimed");
    expect(after.verified).toBe(0);
    expect(after.pw_hash).toBe("pool-no-login");
    // reset/request answers the same for everyone but enqueues nothing for a shell.
    expect((await post(env, "/api/v1/account/reset/request", { email: shell.email })).status).toBe(200);
    expect(q("SELECT COUNT(*) AS n FROM outbox WHERE to_email = ?", shell.email)[0].n).toBe(0);
    // Owner console cannot comp/edit a shell into entitlement either.
    expect((await post(env, `/admin/api/accounts/${shell.id}`, { comp_plan: "enterprise" }, { cookie })).status).toBe(404);
    expect(q("SELECT comp_plan FROM accounts WHERE id = ?", shell.id)[0].comp_plan).toBeNull();
  });

  it("reap deletes only stale unguarded shells; claimed accounts survive", async () => {
    const { env, q } = await makeEnv();
    const cookie = await ownerCookie(env);
    await post(env, "/admin/api/tenant-pool/provision", { count: 2 }, { cookie });
    const [a, b] = q("SELECT id FROM accounts WHERE status = 'pool' ORDER BY pool_precreated_at ASC, created_at ASC");
    q("UPDATE accounts SET pool_precreated_at = datetime('now','-40 days') WHERE id = ?", a.id);
    // A downstream site guards the stale shell from the reap.
    q("INSERT INTO sites (id, account_id, name, domains, secret_hash, secret_hint) VALUES ('site_guard', ?, 'Guard', '[]', 'hash_guard', 'hint')", a.id);
    expect((await reapAccountShells(env, { maxAgeDays: 30 })).reaped).toBe(0);
    q("DELETE FROM sites WHERE id = 'site_guard'");
    expect((await reapAccountShells(env, { maxAgeDays: 30 })).reaped).toBe(1);
    expect(await poolCount(env)).toBe(1);
    // Claiming the survivor then ageing it: lifecycle-owned now, never pool-reaped.
    await post(env, "/api/v1/account/signup", { email: "keeper@shop.example", password: PW });
    q("UPDATE accounts SET pool_precreated_at = datetime('now','-40 days') WHERE id = ?", b.id);
    expect((await reapAccountShells(env, { maxAgeDays: 30 })).reaped).toBe(0);
    expect(q("SELECT COUNT(*) AS n FROM accounts WHERE id = ?", b.id)[0].n).toBe(1);
  });
});
