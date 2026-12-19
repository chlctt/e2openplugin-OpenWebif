import { useState } from 'preact/hooks';
import { api, fmtDate, fmtTime } from '../api';
import { usePoll } from '../usePoll';

export function Movies() {
  const m = usePoll(() => api('movielist'));
  const [q, setQ] = useState('');
  const movies: any[] = (m.data?.movies ?? []).filter((x: any) =>
    `${x.eventname} ${x.servicename} ${x.filename_stripped}`.toLowerCase().includes(q.toLowerCase()));
  const play = (x: any) => api('zap', { sRef: x.serviceref });

  return (
    <>
      <h1>Filme</h1>
      <input type="search" placeholder="Suchen" aria-label="Filme suchen" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      {m.error && <p class="error" role="alert">{m.error}</p>}
      <ul class="list">
        {movies.map((x) => (
          <li>
            <button class="row item" onClick={() => play(x)}>
              <span class="grow">
                <b>{x.eventname || x.filename_stripped}</b>
                <small>{x.servicename} · {fmtDate(x.recordingtime)} {fmtTime(x.recordingtime)} · {x.length}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
