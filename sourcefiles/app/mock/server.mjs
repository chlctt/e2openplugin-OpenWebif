// Fake Enigma2 receiver for dev and tests: serves plugin/public/app at /app/ and fixtures at /api/*.
import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '../../../../plugin/public');
const now = Math.floor(Date.now() / 1000);
const state = { vol: 40, mute: false, standby: false, zapped: '1:0:19:283D:3FB:1:C00000:0:0:0:', calls: [] };
const svc = (n, name) => ({ servicereference: `1:0:19:${n}:3FB:1:C00000:0:0:0:`, servicename: name, pos: n });
const services = [svc(1, 'Das Erste HD'), svc(2, 'ZDF HD'), svc(3, 'arte HD'), svc(4, 'NDR HD')];
const timers = [
  { name: 'Tatort', servicename: 'Das Erste HD', serviceref: services[0].servicereference, begin: now + 3600, end: now + 9000, disabled: 0 },
  { name: 'heute-journal', servicename: 'ZDF HD', serviceref: services[1].servicereference, begin: now + 90000, end: now + 93000, disabled: 1 },
];
const movies = [
  { eventname: 'Dokumentation Nordsee', servicename: 'NDR HD', serviceref: '1:0:0:0:0:0:0:0:0:0:/hdd/a.ts', recordingtime: now - 86400, length: '0:45', filename_stripped: 'a.ts' },
  { eventname: 'Krimi am Montag', servicename: 'ZDF HD', serviceref: '1:0:0:0:0:0:0:0:0:0:/hdd/b.ts', recordingtime: now - 172800, length: '1:30', filename_stripped: 'b.ts' },
];
const ev = (s, t) => ({ sref: s.servicereference, sname: s.servicename, title: t, begin_timestamp: now - 1200, duration_sec: 3600, now_timestamp: now, shortdesc: 'Kurzbeschreibung der Sendung.', longdesc: '' });

function route(path, q) {
  state.calls.push([path, Object.fromEntries(q)]);
  switch (path) {
    case 'getcurrent': {
      const s = services.find((x) => x.servicereference === state.zapped) ?? services[0];
      return { info: { name: s.servicename, ref: s.servicereference }, now: ev(s, 'Tagesschau'), next: { ...ev(s, 'Wetter'), begin_timestamp: now + 2400 } };
    }
    case 'vol': {
      const set = q.get('set');
      if (set === 'up') state.vol = Math.min(100, state.vol + 5);
      if (set === 'down') state.vol = Math.max(0, state.vol - 5);
      if (set === 'mute') state.mute = !state.mute;
      return { result: true, current: state.vol, ismute: state.mute };
    }
    case 'powerstate':
      if (q.get('newstate')) state.standby = q.get('newstate') === '5';
      return { result: true, instandby: state.standby };
    case 'bouquets': return { bouquets: [['1:7:1:0:0:0:0:0:0:0:FROM BOUQUET "fav.tv"', 'Favoriten'], ['1:7:1:0:0:0:0:0:0:0:FROM BOUQUET "all.tv"', 'Alle']] };
    case 'getservices': return { result: true, services };
    case 'epgnow': return { result: true, events: services.slice(0, 3).map((s, i) => ev(s, ['Tagesschau', 'heute', 'Die Alpen'][i])) };
    case 'epgservice': return { result: true, events: Array.from({ length: 6 }, (_, i) => ({ id: 100 + i, sref: q.get('sRef'), sname: 'ZDF HD', begin_timestamp: now + i * 3600, duration_sec: 3300, title: `Sendung ${i + 1}`, shortdesc: 'Kurz', longdesc: 'Lang mit &quot;Zitat&quot;', genre: 'Film' })) };
    case 'epgsearch': return { result: true, events: q.get('search') === 'nichts' ? [] : [{ id: 7, sref: services[1].servicereference, sname: 'ZDF HD', begin_timestamp: now + 7200, duration_sec: 5400, title: `Tatort (${q.get('search')})`, shortdesc: 'Krimi', longdesc: 'Ermittlungen', genre: 'Krimi' }] };
    case 'timeraddbyeventid': state.timerAdds = (state.timerAdds ?? 0) + 1; return { result: true, message: 'Timer added' };
    case 'zap': state.zapped = q.get('sRef'); return { result: true };
    case 'remotecontrol': return { result: true };
    case 'timerlist': return { result: true, timers };
    case 'timertogglestatus': { const t = timers.find((x) => x.begin == q.get('begin')); if (t) t.disabled = t.disabled ? 0 : 1; return { result: true }; }
    case 'timerchange': {
      state.lastChange = Object.fromEntries(q);
      const t = timers.find((x) => x.begin == q.get('beginOld') && x.serviceref === q.get('channelOld'));
      if (!t) return { result: false, message: 'timer not found' };
      t.name = q.get('name'); t.begin = +q.get('begin'); t.end = +q.get('end');
      return { result: true, message: 'Timer changed' };
    }
    case 'timerdelete': { const i = timers.findIndex((x) => x.begin == q.get('begin')); if (i >= 0) timers.splice(i, 1); return { result: true }; }
    case 'movielist': return { result: true, movies, directories: [], bookmarks: [] };
    case 'about': return { info: { brand: 'Vu+', model: 'Uno 4K SE', imagedistro: 'openATV', imagever: '7.5', webifver: 'OWIF 2.0-mock' } };
    case '__state': return state;
    default: return { result: false, message: `mock: unknown ${path}` };
  }
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
// REAL_BOX=192.168.43.50: forward read-only endpoints to a real receiver instead of the fixtures.
const READ_ONLY = new Set(['about', 'getcurrent', 'vol', 'powerstate', 'bouquets', 'getservices', 'epgnow', 'timerlist', 'movielist', 'epgservice', 'epgsearch']);
export function start(port = 8089) {
  const box = process.env.REAL_BOX;
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    if (box && u.pathname.startsWith('/api/')) {
      const name = u.pathname.slice(5);
      // vol/powerstate change state when given set/newstate; only plain reads pass
      const readOnly = READ_ONLY.has(name) && !u.searchParams.has('set') && !u.searchParams.has('newstate');
      res.setHeader('content-type', 'application/json');
      if (!readOnly) return res.end(JSON.stringify({ result: true, message: 'blocked by read-only proxy' }));
      const r = await fetch(`http://${box}${u.pathname}${u.search}`);
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    if (u.pathname.startsWith('/api/')) {
      res.setHeader('content-type', 'application/json');
      return res.end(JSON.stringify(route(u.pathname.slice(5), u.searchParams)));
    }
    let file = normalize(join(root, u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname));
    if (!file.startsWith(root) || !existsSync(file)) { res.statusCode = 404; return res.end('not found'); }
    res.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
    res.end(readFileSync(file));
  });
  return new Promise((r) => server.listen(port, () => r(server)));
}
if (import.meta.url === `file://${process.argv[1]}`) start().then(() => console.log('mock receiver on http://localhost:8089/app/'));
