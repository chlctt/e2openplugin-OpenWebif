import { api } from '../api';
import { usePoll } from '../usePoll';
import { EventList } from './EventList';

export function Search({ query }: { query: string }) {
  const r = usePoll(() => api('epgsearch', { search: query }), 0, [query]);
  // the backend groups hits per channel; sort by start time so day headers do not repeat
  const events: any[] = [...(r.data?.events ?? [])].sort((a, b) => a.begin_timestamp - b.begin_timestamp);
  return (
    <>
      <p><a href="#/channels">← Sender</a></p>
      <h1>Suche: {query}</h1>
      {r.error && <p class="error" role="alert">{r.error}</p>}
      {r.data && !events.length && <p class="muted">Nichts gefunden.</p>}
      <EventList events={events} showChannel />
    </>
  );
}
