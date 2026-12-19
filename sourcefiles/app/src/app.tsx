import { useEffect, useState } from 'preact/hooks';
import { Now } from './views/Now';
import { Channels } from './views/Channels';
import { Timers } from './views/Timers';
import { Movies } from './views/Movies';
import { Settings } from './views/Settings';

const TABS = [
  { id: 'now', label: 'Jetzt', icon: '▶', view: Now },
  { id: 'channels', label: 'Sender', icon: '☰', view: Channels },
  { id: 'timers', label: 'Timer', icon: '●', view: Timers },
  { id: 'movies', label: 'Filme', icon: '▤', view: Movies },
  { id: 'settings', label: 'Mehr', icon: '⚙', view: Settings },
] as const;

const tabFromHash = () => TABS.find((t) => t.id === location.hash.slice(2))?.id ?? 'now';

export function App() {
  const [tab, setTab] = useState<string>(tabFromHash());
  useEffect(() => {
    const on = () => setTab(tabFromHash());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const View = TABS.find((t) => t.id === tab)!.view;
  return (
    <div class="shell">
      <main><View /></main>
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
