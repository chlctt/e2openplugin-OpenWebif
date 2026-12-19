import { useState } from 'preact/hooks';
import { api, fmtTime, progress } from '../api';
import { usePoll } from '../usePoll';

export function Channels() {
  const bq = usePoll(() => api('bouquets', { stype: 'tv' }));
  const [ref, setRef] = useState<string>();
  const bouquets: [string, string][] = bq.data?.bouquets ?? [];
  const active = ref ?? bouquets[0]?.[0];
  const list = usePoll(async () => {
    if (!active) return undefined;
    const [svc, epg] = await Promise.all([api('getservices', { sRef: active }), api('epgnow', { bRef: active })]);
    const byRef = new Map<string, any>((epg.events ?? []).map((e: any) => [e.sref, e]));
    return (svc.services ?? []).map((s: any) => ({ ...s, ev: byRef.get(s.servicereference) }));
  }, 30000, [active]);
  const [zapped, setZapped] = useState<string>();
  const zap = (s: any) => api('zap', { sRef: s.servicereference }).then(() => setZapped(s.servicereference));

  return (
    <>
      <h1>Sender</h1>
      <form class="row" onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget as HTMLFormElement).get('q')?.toString().trim(); if (q) location.hash = `#/search/${encodeURIComponent(q)}`; }}>
        <input class="grow" type="search" name="q" placeholder="Programm durchsuchen" aria-label="Programm durchsuchen" />
        <button type="submit">Suchen</button>
      </form>
      <select aria-label="Bouquet" value={active} onChange={(e) => setRef((e.target as HTMLSelectElement).value)}>
        {bouquets.map(([r, n]) => <option value={r}>{n}</option>)}
      </select>
      {(bq.error || list.error) && <p class="error" role="alert">{bq.error || list.error}</p>}
      <ul class="list">
        {(list.data ?? []).filter((s: any) => s.servicereference && !s.servicereference.startsWith('1:64:')).map((s: any) => (
          <li class="row">
            <button class={`grow row item ${zapped === s.servicereference ? 'on' : ''}`} onClick={() => zap(s)}>
              <span class="num">{s.pos}</span>
              <span class="grow">
                <b>{s.servicename}</b>
                <small>{s.ev?.begin_timestamp ? `${fmtTime(s.ev.begin_timestamp)} ${s.ev.title}` : ''}</small>
                {s.ev?.begin_timestamp > 0 && <div class="bar thin"><i style={{ width: `${progress(s.ev.begin_timestamp, s.ev.duration_sec, s.ev.now_timestamp)}%` }} /></div>}
              </span>
            </button>
            <a class="epglink" href={`#/epg/${encodeURIComponent(s.servicereference)}`} aria-label={`Programm ${s.servicename}`}>EPG</a>
          </li>
        ))}
      </ul>
    </>
  );
}
