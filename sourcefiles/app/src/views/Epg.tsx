import { useState } from 'preact/hooks';
import { api, decodeEntities, fmtTime } from '../api';
import { usePoll } from '../usePoll';

const PAGE = 40;

export function Epg({ sref }: { sref: string }) {
  const e = usePoll(() => api('epgservice', { sRef: sref }), 60000, [sref]);
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<number>();
  const [msg, setMsg] = useState<Record<number, string>>({});
  const events: any[] = e.data?.events ?? [];
  const name = events[0]?.sname ?? 'Programm';

  const record = async (ev: any) => {
    const r = await api('timeraddbyeventid', { sRef: sref, eventid: ev.id });
    setMsg((m) => ({ ...m, [ev.id]: r.result === false ? `Fehler: ${r.message ?? 'unbekannt'}` : 'Timer angelegt' }));
  };

  let lastDay = '';
  return (
    <>
      <p><a href="#/channels">← Sender</a></p>
      <h1>{name}</h1>
      {e.error && <p class="error" role="alert">{e.error}</p>}
      {e.data && !events.length && <p class="muted">Keine EPG-Daten.</p>}
      <ul class="list">
        {events.slice(0, shown).map((ev) => {
          const day = new Date(ev.begin_timestamp * 1000).toLocaleDateString([], { weekday: 'long', day: '2-digit', month: '2-digit' });
          const head = day !== lastDay ? <li class="day" aria-hidden="true">{day}</li> : null;
          lastDay = day;
          return (
            <>
              {head}
              <li>
                <button class="row item" aria-expanded={open === ev.id} onClick={() => setOpen(open === ev.id ? undefined : ev.id)}>
                  <span class="num">{fmtTime(ev.begin_timestamp)}</span>
                  <span class="grow"><b>{ev.title}</b><small>{ev.shortdesc}</small></span>
                </button>
                {open === ev.id && (
                  <div class="card">
                    <p>{decodeEntities(ev.longdesc || ev.shortdesc || '')}</p>
                    <p class="muted">{ev.genre} · {Math.round(ev.duration_sec / 60)} min</p>
                    <div class="row">
                      <button class="primary small" onClick={() => record(ev)}>Timer anlegen</button>
                      {msg[ev.id] && <span role="status">{msg[ev.id]}</span>}
                    </div>
                  </div>
                )}
              </li>
            </>
          );
        })}
      </ul>
      {shown < events.length && <button onClick={() => setShown(shown + PAGE)}>Mehr anzeigen</button>}
    </>
  );
}
