import { useState } from 'preact/hooks';
import { api } from '../api';
import { usePoll } from '../usePoll';

type Mode = 'auto' | 'light' | 'dark';

export function Settings() {
  const about = usePoll(() => api('about'));
  const [mode, setMode] = useState<Mode>((localStorage.getItem('owif-mode') as Mode) || 'auto');
  const pick = (m: Mode) => {
    setMode(m);
    localStorage.setItem('owif-mode', m);
    m === 'auto' ? document.documentElement.removeAttribute('data-theme') : document.documentElement.setAttribute('data-theme', m);
  };
  const i = about.data?.info ?? {};
  return (
    <>
      <h1>Mehr</h1>
      <section class="card">
        <h2>Darstellung</h2>
        <div class="row" role="radiogroup" aria-label="Farbschema">
          {(['auto', 'light', 'dark'] as Mode[]).map((m) => (
            <button role="radio" aria-checked={mode === m} class={mode === m ? 'primary' : ''} onClick={() => pick(m)}>
              {{ auto: 'System', light: 'Hell', dark: 'Dunkel' }[m]}
            </button>
          ))}
        </div>
      </section>
      <section class="card">
        <h2>Receiver</h2>
        {about.error && <p class="error" role="alert">{about.error}</p>}
        <dl>
          <dt>Modell</dt><dd>{i.brand} {i.model}</dd>
          <dt>Image</dt><dd>{i.imagedistro} {i.imagever}</dd>
          <dt>OpenWebif</dt><dd>{i.webifver}</dd>
        </dl>
        <p><a href="/?legacy=1">Zur bisherigen Oberfläche</a></p>
      </section>
    </>
  );
}
