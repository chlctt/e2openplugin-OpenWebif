# UI-Modernisierung 2026 – Analyse

Stand: 19.12.2026. Ziel: UI auf 2026-Niveau, Plugin läuft weiter auf Enigma2-Receivern, Tonkuhle-Farbpalette.

## Ist-Zustand (aus dem Code)

- Server: Twisted + **Cheetah-Templates** (`plugin/controllers/views/**/*.tmpl`, 156 Stück), `six` in 52 Dateien, also Py2/Py3-kompatibel.
- Drei UIs: Classic (jQuery UI), Mobile (jQuery Mobile, soll entfallen), **Modern/responsive** (AdminBSB: Bootstrap 3 + Materialize + jQuery, Webpack-Build in `sourcefiles/modern`).
- Backend liefert bereits JSON (`/api/*`, ~108 Endpunkte in `web.py`). Kein WebSocket/SSE.
- Theming der Modern-UI: Body-Klassen `theme--<mode>` und `skin--<farbe>` plus CSS-Variablen in `sourcefiles/modern/css/themes/all-themes.css`.
- Build-Artefakte (minifiziert) liegen im Repo (`plugin/public/**`); ein CI-Bot kompiliert sie. Der Receiver braucht **kein Node**, nur fertige Dateien.

## Randbedingungen Receiver

Flash und CPU sind knapp (ARM/MIPS, oft 100–300 MB freier Flash), Twisted bedient einen Request-Thread. Daraus folgt: Auslieferung nur statisch und vorkomprimiert, kein Server-Side-Rendering in Node, kein Runtime-Build. Gesamtgröße der UI klar unter ~2 MB (aktuell `public/` 17 MB, davon Bilder 9,6 MB, modern 2,1 MB).

## Optionen

| Option | Aufwand | Receiver-Eignung | Bewertung |
|---|---|---|---|
| A. Bestehende Modern-UI neu stylen (CSS-Variablen, Palette, Typo, Radius, Dark/Light) | klein | unverändert | **Sofort, risikoarm.** Löst Palette + 60 % des „Looks“. |
| B. Bootstrap 3 / Materialize / jQuery schrittweise ablösen (Vanilla JS, Web Components, Custom Properties) | mittel | besser (weniger Bytes) | Sinnvoll als Nebenprodukt von A/D. |
| C. Vue 3 (Single-File-Build) | hoch | gut (~35 KB gz) | Gute Alternative zu React, aber kein Vorteil gegenüber D außer Ökosystem. |
| D. **Preact + Vite SPA** auf `/api/*` | hoch | sehr gut (~4 KB gz Runtime, React-API) | **Empfohlene Zielarchitektur.** Statisches `dist/`, per Plugin ausgeliefert, kein Node auf dem Receiver. |
| E. Volles React 19 | hoch | ok (~45 KB gz) | Funktioniert, aber Preact/compat bietet dasselbe Ökosystem bei einem Zehntel der Größe. |
| F. Svelte 5 / Solid | hoch | sehr gut (kleinster Output) | Technisch top, kleineres Ökosystem; nur wenn kein React-Know-how gebraucht wird. |
| G. HTMX + Cheetah-Fragmente | mittel | sehr gut | Passt zum bestehenden Server, aber Cheetah-Templates bleiben Wartungslast, Live-Updates schwach. |
| H. Quasar/Vuetify/MUI-Komplett-Frameworks | hoch | schlecht (Bundle 300 KB+) | Nicht empfohlen. |
| I. PWA-Schicht (Manifest, Service Worker, offline Shell) | klein | gut | Als Ergänzung zu D. Installierbar auf dem Handy. |

„Vu“ = Vue (hier Option C). Eine Vu+-spezifische Variante gibt es nicht; die Vu+-Boxen sind normale Enigma2-Receiver mit demselben Plugin.

## Empfehlung

1. **Phase 1 (dieser Branch):** Tonkuhle-Theme in der Modern-UI (Option A). Auswählbar neben den alten Skins, keine Funktionsänderung.
2. **Phase 2:** Neues Frontend in `sourcefiles/app/` mit **Preact + Vite + TypeScript**, Ausgabe nach `plugin/public/app/`, Route `/app/` neben der Modern-UI (parallel, abschaltbar per Config wie `responsive_enabled`). Reihenfolge: Fernbedienung + Now/Next, Senderliste/EPG, Timer, Filme, Bouquet-Editor (kann auf dem Konzept von `e2-bouquet-ui` aufbauen), Einstellungen.
3. **Phase 3:** Modern-UI als „Legacy“ behalten, Classic/Mobile entfernen, wenn Phase 2 Funktionsparität hat.

Warum Preact statt React: gleiche API (`preact/compat`), Bundle ~10× kleiner, Flash-schonend. Wechsel auf React bleibt später trivial.

## Offene Risiken

- Alte Images mit Python 2 / altem Twisted: nur Frontend ändert sich, Backend unberührt, also kein Risiko dort. Browser-Zielgrad: aktuelle Evergreen-Browser (Build-Target `es2020`).
- Kein Push-Kanal: Live-Status läuft per Polling (`/api/getcurrent`, `/api/statusinfo`); SSE wäre ein späteres Backend-Thema.
- Vite-Bundle muss ins Repo committed werden (wie bisher die Minified-Assets), sonst braucht jeder Installer Node.
- Upstream-PR-Fähigkeit: Phase 1 ist klein und unabhängig, Phase 2 sollte als eigene Option (`/app/`) hinter einem Config-Schalter kommen.

## Umsetzungsstand (19.12.2026)

- **Phase 1 erledigt:** Skins `tonkuhle` und `tonkuhle-teich` in der Modern-UI (Swatches im Skin-Tab, Warm-Dunkel in Kombination mit „City Lights“). `all-themes.min.css` neu minifiziert.
- **Phase 2 begonnen (MVP):** `sourcefiles/app` (Preact + Vite + TS), Route `/app/`, Schalter `app_enabled`, Redirect von `/` mit `?legacy=1` als Ausweg. Umfang und Lücken: `sourcefiles/app/README.md`.
- **Phase 3 bewusst nicht ausgeführt:** Classic/Mobile zu entfernen ist erst nach Funktionsparität sinnvoll (EPG-Suche, Timer anlegen, Bouquet-Editor, AutoTimer fehlen) und wäre für Upstream ein Breaking Change.

## Getestet / nicht getestet

Getestet: Typecheck, 3 Vitest-Tests, Playwright-E2E (Navigation, Zap, Lautstärke, Standby, Timer an/aus, Filmsuche, Dark-Mode, keine Konsolenfehler) gegen den Mock-Receiver.
Zusätzlich lesend gegen die echte Box (Vu+ Uno4K, PurE2 7.6, OWIF 2.3.3): Antwortformate und Darstellung stimmen, keine Konsolenfehler.
**Nicht getestet:** schreibende Aufrufe auf einer echten Box, Python-Änderungen (`root.py`, `plugin.py`, `vtiaddon.py` nur per `py_compile`, Enigma2-Module fehlen lokal), Python-2-Images, Browser außer Chromium, Auth-Prompt (Basic Auth), Plugin-Setup-Dialog, Modern-UI-Skin im Browser.
