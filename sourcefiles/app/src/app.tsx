import { useEffect, useState } from 'preact/hooks';
import { Now } from './views/Now';
import { Channels } from './views/Channels';
import { Timers } from './views/Timers';
import { Movies } from './views/Movies';
import { Settings } from './views/Settings';
import { Epg } from './views/Epg';

const TABS = [
  { id: 'now', label: 'Jetzt', icon: '▶', view: Now },
  { id: 'channels', label: 'Sender', icon: '☰', view: Channels },
  { id: 'timers', label: 'Timer', icon: '●', view: Timers },
  { id: 'movies', label: 'Filme', icon: '▤', view: Movies },
  { id: 'settings', label: 'Mehr', icon: '⚙', view: Settings },
] as const;

const tabFromHash = () => TABS.find((t) => t.id === location.hash.slice(2).split('/')[0])?.id ?? 'now';
// #/epg/<sRef>: detail page below the Sender tab
const currentTab = () => (location.hash.startsWith('#/epg/') ? 'channels' : tabFromHash());
const epgRef = () => (location.hash.startsWith('#/epg/') ? decodeURIComponent(location.hash.slice(6)) : '');

export function App() {
  const [tab, setTab] = useState<string>(currentTab());
  const [epg, setEpg] = useState(epgRef());
  useEffect(() => {
    const on = () => (setTab(currentTab()), setEpg(epgRef()));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const View = TABS.find((t) => t.id === tab)!.view;
  return (
    <div class="shell">
      <main>{epg ? <Epg sref={epg} /> : <View />}</main>
      <nav aria-label="Hauptnavigation">
        {TABS.map((t) => (
          <a href={`#/${t.id}`} aria-current={t.id === tab ? 'page' : undefined}>
            <span aria-hidden="true">{t.icon}</span>{t.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
