import { api, fmtDate, fmtTime } from '../api';
import { usePoll } from '../usePoll';

export function Timers() {
  const t = usePoll(() => api('timerlist'), 15000);
  const key = (x: any) => ({ sRef: x.serviceref, begin: x.begin, end: x.end });
  const toggle = (x: any) => api('timertogglestatus', key(x)).then(t.reload);
  const del = (x: any) => confirm(`Timer „${x.name}“ löschen?`) && api('timerdelete', key(x)).then(t.reload);
  const timers: any[] = [...(t.data?.timers ?? [])].sort((a, b) => a.begin - b.begin);

  return (
    <>
      <h1>Timer</h1>
      {t.error && <p class="error" role="alert">{t.error}</p>}
      {t.data && !timers.length && <p class="muted">Keine Timer.</p>}
      <ul class="list">
        {timers.map((x) => (
          <li class={`card ${x.disabled ? 'off' : ''}`}>
            <b>{x.name}</b>
            <p class="muted">{x.servicename} · {fmtDate(x.begin)} {fmtTime(x.begin)}–{fmtTime(x.end)}</p>
            <div class="row">
              <button onClick={() => toggle(x)}>{x.disabled ? 'Aktivieren' : 'Deaktivieren'}</button>
              <button class="danger" onClick={() => del(x)}>Löschen</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
