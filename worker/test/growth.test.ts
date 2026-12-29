// @ts-nocheck
import { describe, expect, it, vi, afterEach } from "vitest";

const sent: { to: string; mime: string }[] = [];
let failNext: any = null;
vi.mock("../src/mail/smtp", async (orig) => {
  const real = await orig();
  return {
    ...real,
    SmtpSession: { open: async () => ({ send: async (_f, to, mime) => { if (failNext) { const e = failNext; failNext = null; throw e; } sent.push({ to, mime }); return "250 ok"; }, quit: async () => {} }) },
  };
});

import { call, makeEnv, post } from "./helpers/env";
import { botAccess, detectVendors, parseRobots, pageKind, scan, targetUrl } from "../src/scanner";
import { SmtpError } from "../src/mail/smtp";
import { setSetting } from "../src/lib/db";
import worker from "../src/index";

afterEach(() => { vi.unstubAllGlobals(); sent.length = 0; failNext = null; });

describe("scanner", () => {
  it("parses robots.txt groups the way crawlers do", () => {
    const g = parseRobots("User-agent: GPTBot\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: *\nDisallow: /admin\n");
    expect(botAccess(g, "GPTBot")).toEqual({ access: "blocked", rule: "named" });
    expect(botAccess(g, "CCBot").access).toBe("blocked");
    expect(botAccess(g, "ClaudeBot")).toEqual({ access: "allowed", rule: "wildcard" });
    expect(botAccess(parseRobots(""), "GPTBot").rule).toBe("none");
  });
  it("detects vendors and page kinds", () => {
    expect(detectVendors('<script src="https://www.google.com/recaptcha/api.js"></script><div class="g-recaptcha">').map((v) => v.id)).toEqual(["recaptcha_v2"]);
    expect(detectVendors('<script src="https://js.hcaptcha.com/1/api.js">').map((v) => v.id)).toEqual(["hcaptcha"]);
    expect(detectVendors('<script src="https://challenges.cloudflare.com/turnstile/v0/api.js">')[0].friction).toBe("none");
    expect(pageKind('<input type="password"><input type="password">', "https://a.example/x")).toBe("signup");
  });
  it("refuses private / odd targets", () => {
    for (const bad of ["http://localhost/", "https://10.0.0.1/", "https://printer.local/", "ftp://a.example/", "https://user:pw@a.example/", "https://a.example:8080/"]) expect(() => targetUrl(bad)).toThrow();
    expect(targetUrl("shop.example/signup").toString()).toBe("https://shop.example/signup");
  });
  it("scans a page for real (fetch stubbed) and stores a shareable report", async () => {
    vi.stubGlobal("fetch", async (url) => {
      const u = String(url);
      if (u.endsWith("/robots.txt")) return new Response("User-agent: *\nAllow: /\n", { status: 200 });
      if (u.includes("security.txt")) return new Response("nope", { status: 404 });
      return new Response('<form><input type="password"><input type="password"></form><script src="https://www.google.com/recaptcha/api.js"></script>', { status: 200, headers: { "strict-transport-security": "max-age=1" } });
    });
    const r = await scan(new URL("https://shop.example/signup"));
    expect(r.vendors[0].id).toBe("recaptcha_v2");
    expect(r.findings.map((f) => f.title).join(" ")).toMatch(/Visible CAPTCHA/);
    expect(r.score).toBeLessThan(70);
    const { env } = await makeEnv();
    const res = await post(env, "/api/v1/scan", { url: "shop.example/signup" });
    const j = await res.json();
    expect(j.id).toMatch(/^[a-z0-9]{12}$/);
    expect(j.emails).toBeUndefined();
    expect((await call(env, `/api/v1/scan/${j.id}`)).status).toBe(200);
    expect((await post(env, `/api/v1/scan/${j.id}/lead`, { email: "me@shop.example" })).status).toBe(200);
  });
});

describe("worker shell", () => {
  it("adds security headers, 404s unknown APIs, serves assets", async () => {
    const { env } = await makeEnv();
    const r = await call(env, "/");
    expect(r.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
    expect(r.headers.get("x-content-type-options")).toBe("nosniff");
    expect((await call(env, "/api/nope")).status).toBe(404);
    const h = await (await call(env, "/api/health")).json();
    expect(h.ok).toBe(true);
    const plans = await (await call(env, "/api/v1/plans")).json();
    expect(plans.plans.map((p) => p.price)).toEqual([0, 49, 149, 99, 299]);
  });
  it("cron jobs run without SQL errors", async () => {
    const { env, q } = await makeEnv();
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));
    const waits = [];
    await worker.scheduled({ cron: "17 3 * * *" }, env, { waitUntil: (p) => waits.push(p) });
    await worker.scheduled({ cron: "*/10 * * * *" }, env, { waitUntil: (p) => waits.push(p) });
    await Promise.all(waits);
    expect(q("SELECT COUNT(*) AS n FROM errors")[0].n).toBe(0);
  });
});

describe("scanner vendor detection", () => {
  it("reCAPTCHA v3 (render=key) is not reported as a visible v2 challenge", async () => {
    const { detectVendors } = await import("../src/scanner");
    const ids = detectVendors('<script src="https://www.google.com/recaptcha/api.js?render=6LcAbCdEfGhIjKlMnOp"></script>').map((v) => v.id);
    expect(ids).toEqual(["recaptcha_v3"]);
    expect(detectVendors('<div class="g-recaptcha" data-sitekey="x"></div><script src="https://www.google.com/recaptcha/api.js" async></script>').map((v) => v.id)).toEqual(["recaptcha_v2"]);
  });
});
