import type { Env } from '../env';
export type Operation = 'reserve' | 'consume' | 'suppress';
export type Coordinator = (op: Operation, data: Record<string, unknown>) => Promise<boolean>;

// Proofhand-owned client; no credentials or recipient data are logged.
export function coordinationClient(env: Env, fetcher: typeof fetch = fetch): Coordinator | null {
  // A function is used only in tests; it cannot be a normal Worker binding.
  if (typeof env.MAIL_COORDINATOR_TEST === 'function') return env.MAIL_COORDINATOR_TEST as Coordinator;
  let root: URL;
  try {
    root = new URL(String(env.MAIL_COORDINATOR_URL || ''));
    if (root.protocol !== 'https:' || root.username || root.password || root.port || root.search || root.hash || root.pathname !== '/' ||
      !/^coldcode-mail-coordinator\.[a-z0-9-]+\.workers\.dev$/.test(root.hostname)) return null;
  } catch { return null; }
  const token = String(env.MAIL_COORDINATOR_TOKEN || '');
  if (token.length < 40 || token.length > 200 || /[\r\n]/.test(token)) return null;
  return async (op, data) => {
    if (!['reserve','consume','suppress'].includes(op)) return false;
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 5000);
    try {
      const r = await fetcher(new URL(op, root), { method:'POST', redirect:'error', signal:controller.signal,
        headers:{authorization:`Bearer ${token}`,'content-type':'application/json'}, body:JSON.stringify(data) });
      if (!r.ok) return false;
      const v: any = await r.json();
      return v?.ok === true && (op === 'suppress' || v.authorized === true);
    } catch { return false; } finally { clearTimeout(timer); }
  };
}
