// Thin client for the existing OpenWebif JSON API (/api/*). Same origin, so basic auth just works.
export async function api<T = any>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  const res = await fetch(`/api/${path}${qs ? `?${qs}` : ''}`, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

export const fmtTime = (ts: number) =>
  ts ? new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '';

export const fmtDate = (ts: number) =>
  ts ? new Date(ts * 1000).toLocaleDateString([], { weekday: 'short', day: '2-digit', month: '2-digit' }) : '';

/** Progress 0..100 of an event; clamps, and 0 for events without duration. */
export function progress(begin: number, duration: number, now: number): number {
  if (!duration) return 0;
  return Math.max(0, Math.min(100, Math.round(((now - begin) / duration) * 100)));
}

export const piconUrl = (sref: string) => `/picon/${sref.replace(/:/g, '_').replace(/_$/, '')}.png`;

/** EPG texts arrive with HTML entities (&quot;); a textarea decodes them without ever executing markup. */
export function decodeEntities(s: string): string {
  const t = document.createElement('textarea');
  t.innerHTML = s;
  return t.value;
}
