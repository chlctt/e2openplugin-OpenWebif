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

const pad = (n: number) => String(n).padStart(2, '0');

/** Unix seconds -> value for <input type="datetime-local"> (local time, minute precision). */
export function toLocalInput(ts: number): string {
  const d = new Date(ts * 1000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const fromLocalInput = (v: string): number => Math.floor(new Date(v).getTime() / 1000);

/**
 * Query for timerchange. The backend overwrites every field it is given a default for
 * (editTimer in models/timers.py), so all existing values are sent back unchanged.
 */
export function timerChangeParams(t: any, edit: { name: string; begin: number; end: number }): Record<string, string | number> {
  const p: Record<string, string | number> = {
    sRef: t.serviceref, channelOld: t.serviceref, beginOld: t.begin, endOld: t.end,
    begin: edit.begin, end: edit.end, name: edit.name,
    description: t.description ?? '', disabled: t.disabled ? 1 : 0, justplay: t.justplay ? 1 : 0,
    afterevent: t.afterevent ?? 3, repeated: t.repeated ?? 0,
    always_zap: t.always_zap ?? -1, pipzap: t.pipzap ?? -1, allow_duplicate: t.allow_duplicate ? 1 : 0,
  };
  if (t.recordingtype) p.recordingtype = t.recordingtype;
  if (t.dirname && t.dirname !== 'None') p.dirname = t.dirname;
  if (t.tags) p.tags = String(t.tags).replace(/_/g, ' '); // shortcut: list view shows tags joined with "_"; verify on a real box
  return p;
}
