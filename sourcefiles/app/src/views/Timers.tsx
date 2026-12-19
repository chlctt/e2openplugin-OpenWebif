import { useState } from 'preact/hooks';
import { api, fmtDate, fmtTime, fromLocalInput, timerChangeParams, toLocalInput } from '../api';
import { usePoll } from '../usePoll';

function Edit({ t, done }: { t: any; done: () => void }) {
  const [name, setName] = useState<string>(t.name);
  const [begin, setBegin] = useState(toLocalInput(t.begin));
  const [end, setEnd] = useState(toLocalInput(t.end));
  const [err, setErr] = useState<string>();
  const ok = name.trim() && fromLocalInput(end) > fromLocalInput(begin);
  const save = async (e: Event) => {
    e.preventDefault();
    const r = await api('timerchange', timerChangeParams(t, { name: name.trim(), begin: fromLocalInput(begin), end: fromLocalInput(end) }));
    r.result === false ? setErr(r.message ?? 'Speichern fehlgeschlagen') : done();
  };
  return (
    <form onSubmit={save} class="edit">
      <label>Name<input value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} /></label>
      <label>Beginn<input type="datetime-local" value={begin} onInput={(e) => setBegin((e.target as HTMLInputElement).value)} /></label>
      <label>Ende<input type="datetime-local" value={end} onInput={(e) => setEnd((e.target as HTMLInputElement).value)} /></label>
      {!ok && <p class="error">Name fehlt oder Ende liegt nicht nach dem Beginn.</p>}
      {err && <p class="error" role="alert">{err}</p>}
      <div class="row">
        <button class="primary" type="submit" disabled={!ok}>Speichern</button>
        <button type="button" onClick={done}>Abbrechen</button>
      </div>
    </form>
  );
}

export function Timers() {
  const t = usePoll(() => api('timerlist'), 15000);
  const [editing, setEditing] = useState<string>();
  const id = (x: any) => `${x.serviceref}/${x.begin}/${x.end}`;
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
            {editing === id(x) ? (
              <Edit t={x} done={() => { setEditing(undefined); t.reload(); }} />
            ) : (
              <div class="row">
                <button onClick={() => setEditing(id(x))}>Bearbeiten</button>
                <button onClick={() => toggle(x)}>{x.disabled ? 'Aktivieren' : 'Deaktivieren'}</button>
                <button class="danger" onClick={() => del(x)}>Löschen</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
