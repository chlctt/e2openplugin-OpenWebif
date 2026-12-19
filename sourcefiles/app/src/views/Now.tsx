import { api, fmtTime, progress } from '../api';
import { usePoll } from '../usePoll';

// Key codes from the Enigma2 remote (same as the classic remote control page).
const KEYS = [
  ['Info', 358], ['EPG', 365], ['Menü', 139], ['Zurück', 174],
  ['◀', 105], ['▲', 103], ['▶', 106], ['▼', 108], ['OK', 352],
  ['Rot', 398], ['Grün', 399], ['Gelb', 400], ['Blau', 401],
] as const;

export function Now() {
  const cur = usePoll(() => api('getcurrent'), 5000);
  const vol = usePoll(() => api('vol'), 5000);
  const power = usePoll(() => api('powerstate'), 5000);
  const send = (command: number) => api('remotecontrol', { command });
  const setVol = (set: string) => api('vol', { set }).then(vol.reload);
  const standby = power.data?.instandby;
  const { info, now, next } = cur.data ?? {};
  const pct = now ? progress(now.begin_timestamp, now.duration_sec, now.now_timestamp || Date.now() / 1000) : 0;

  return (
    <>
      <h1>{info?.name || 'OpenWebif'}</h1>
      {cur.error && <p class="error" role="alert">Receiver nicht erreichbar: {cur.error}</p>}
      {now && (
        <section class="card">
          <p class="muted">Jetzt · {fmtTime(now.begin_timestamp)}–{fmtTime(now.begin_timestamp + now.duration_sec)}</p>
          <h2>{now.title || '–'}</h2>
          <div class="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
          <p>{now.shortdesc || now.longdesc}</p>
          {next?.title && <p class="muted">Danach · {fmtTime(next.begin_timestamp)} {next.title}</p>}
        </section>
      )}
      <section class="card row">
        <button onClick={() => setVol('down')} aria-label="Leiser">−</button>
        <span class="grow center">Lautstärke {vol.data?.current ?? '–'}{vol.data?.ismute ? ' (stumm)' : ''}</span>
        <button onClick={() => setVol('up')} aria-label="Lauter">+</button>
        <button onClick={() => setVol('mute')}>Stumm</button>
        <button class={standby ? '' : 'primary'} onClick={() => api('powerstate', { newstate: standby ? 4 : 5 }).then(power.reload)}>
          {standby ? 'Einschalten' : 'Standby'}
        </button>
      </section>
      <section class="card keys" aria-label="Fernbedienung">
        {KEYS.map(([label, code]) => <button onClick={() => send(code)}>{label}</button>)}
      </section>
    </>
  );
}
