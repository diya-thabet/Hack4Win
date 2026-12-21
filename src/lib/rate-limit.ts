// A simple limit per visitor. It lives in one server instance's memory, so it
// slows abuse down but is not a strict quota.
export function createLimiter(max: number, windowMs: number, now = Date.now) {
  const hits = new Map<string, number[]>();
  return function allow(key: string) {
    const since = now() - windowMs;
    const recent = (hits.get(key) ?? []).filter((time) => time > since);
    const ok = recent.length < max;
    if (ok) recent.push(now());
    if (hits.size > 1000) hits.clear();
    hits.set(key, recent);
    return ok;
  };
}
