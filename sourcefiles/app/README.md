# OpenWebif App (Preact)

Neues Frontend, ausgeliefert unter `/app/`. Spricht nur die bestehende JSON-API (`/api/*`), das Backend bleibt unverändert.
Ausgabe: `plugin/public/app/` (eingecheckt, der Receiver braucht kein Node). Gesamt ca. 8,5 KB JS gzip.

## Aktivieren

Plugin-Einstellungen → „Use new app interface (/app/)“ (`config.OpenWebif.app_enabled`, Standard aus).
Dann leitet `/` auf `/app/` um. Die bisherigen UIs bleiben über `/?legacy=1` erreichbar.
`/app/` ist auch ohne den Schalter direkt aufrufbar.

## Umfang (Stand 0.1.0)

Jetzt (Now/Next, Lautstärke, Standby, Fernbedienung), Sender (Bouquets, Zap, Now-Fortschritt), EPG pro Sender und EPG-Suche, jeweils mit „Timer anlegen“, Timer (an/aus, bearbeiten, löschen),
Filme (Suche, Abspielen), Mehr (Hell/Dunkel/System, Receiver-Info).
**Noch nicht enthalten:** Multi-EPG, Timer manuell anlegen, Bouquet-Editor, AutoTimer, Medien-Player, Screenshot, Einstellungen, Radio, Streaming im Browser, Übersetzungen (UI ist deutsch).

## Entwickeln

```
cd sourcefiles/app
npm ci
npm run dev        # Mock-Receiver auf http://localhost:8089/app/ (zeigt die zuletzt gebauten Dateien)
npm run build      # schreibt nach plugin/public/app
npm test           # Vitest (Helfer)
npm run e2e        # Playwright gegen den Mock, braucht vorher build und playwright (NODE_PATH)
```

Der Mock (`mock/server.mjs`) bildet die verwendeten Endpunkte nach (`getcurrent`, `vol`, `powerstate`, `bouquets`, `getservices`,
`epgnow`, `epgservice`, `epgsearch`, `timeraddbyeventid`, `timerchange`, `zap`, `remotecontrol`, `timerlist`, `timertogglestatus`, `timerdelete`, `movielist`, `about`).
Mit `REAL_BOX=<ip> npm run dev` leitet der Mock die lesenden Endpunkte an einen echten Receiver weiter (schreibende und `vol?set=`/`powerstate?newstate=` werden blockiert).
Die Formate wurden am 19.12.2026 gegen Vu+ Uno4K (PurE2 7.6, OWIF 2.3.3) geprüft: `about`, `getcurrent`, `vol`, `powerstate`, `bouquets`, `getservices`, `epgnow`, `timerlist`, `movielist` passen.
Schreibende Aufrufe (`zap`, `timeraddbyeventid`, `remotecontrol`, `timertogglestatus`, `timerdelete`, `vol?set`, `powerstate?newstate`) sind nur gegen den Mock geprüft.

## Design

Tonkuhle-Palette (Terrakotta `#A94A22`/`#E07A4F`, Teich `#1A716B`/`#4FB3A9`, warme Neutrale), Hell/Dunkel per `prefers-color-scheme`
oder manuell. Tokens in `src/styles.css`. Die Modern-UI hat zusätzlich die Skins „Tonkuhle“ und „Tonkuhle Teich“.

## Achtung: Timer bearbeiten

`timerchange` überschreibt im Backend alle Felder (`editTimer` in `models/timers.py`). Die App schickt deshalb alle bestehenden Werte unverändert zurück
(`timerChangeParams` in `src/api.ts`, per Unit-Test abgesichert). **Unklar ohne Box-Test:** Das Tag-Format. Die Timerliste liefert Tags mit `_` verbunden, `timerchange` erwartet Leerzeichen;
die App wandelt zurück. Vor dem produktiven Einsatz einmal an einem Timer mit Tags/Zielordner auf einer echten Box prüfen, ob beides erhalten bleibt.
