import { api } from '../api';
import { usePoll } from '../usePoll';
import { EventList } from './EventList';

export function Epg({ sref }: { sref: string }) {
  const e = usePoll(() => api('epgservice', { sRef: sref }), 60000, [sref]);
  const events: any[] = (e.data?.events ?? []).map((ev: any) => ({ ...ev, sref }));
  return (
    <>
      <p><a href="#/channels">← Sender</a></p>
      <h1>{events[0]?.sname ?? 'Programm'}</h1>
      {e.error && <p class="error" role="alert">{e.error}</p>}
      {e.data && !events.length && <p class="muted">Keine EPG-Daten.</p>}
      <EventList events={events} />
    </>
  );
}
