import { useState } from 'preact/hooks';
import { api, decodeEntities, fmtDate, fmtTime } from '../api';

const PAGE = 40;

/** Shared by EPG-per-channel and EPG search: expandable events with "Timer anlegen". */
export function EventList({ events, showChannel }: { events: any[]; showChannel?: boolean }) {
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<string>();
  const [msg, setMsg] = useState<Record<string, string>>({});
  const key = (ev: any) => `${ev.sref}/${ev.id}`;

  const record = async (ev: any) => {
    const r = await api('timeraddbyeventid', { sRef: ev.sref, eventid: ev.id });
    setMsg((m) => ({ ...m, [key(ev)]: r.result === false ? `Fehler: ${r.message ?? 'unbekannt'}` : 'Timer angelegt' }));
  };

  let lastDay = '';
  return (
    <>
      <ul class="list">
        {events.slice(0, shown).map((ev) => {
          const day = new Date(ev.begin_timestamp * 1000).toLocaleDateString([], { weekday: 'long', day: '2-digit', month: '2-digit' });
          const head = day !== lastDay ? <li class="day" aria-hidden="true">{day}</li> : null;
          lastDay = day;
          const k = key(ev);
          return (
            <>
              {head}
              <li>
                <button class="row item" aria-expanded={open === k} onClick={() => setOpen(open === k ? undefined : k)}>
                  <span class="num">{fmtTime(ev.begin_timestamp)}</span>
                  <span class="grow">
                    <b>{ev.title}</b>
                    <small>{showChannel ? `${ev.sname} · ` : ''}{ev.shortdesc}</small>
                  </span>
                </button>
                {open === k && (
                  <div class="card">
                    <p>{decodeEntities(ev.longdesc || ev.shortdesc || '')}</p>
                    <p class="muted">{showChannel ? `${fmtDate(ev.begin_timestamp)} · ` : ''}{ev.genre} · {Math.round(ev.duration_sec / 60)} min</p>
                    <div class="row">
                      <button class="primary small" onClick={() => record(ev)}>Timer anlegen</button>
                      {msg[k] && <span role="status">{msg[k]}</span>}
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
