// Drives the built app against the mock receiver. Needs: playwright (preinstalled), `npm run build` first.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { start } from '../mock/server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const server = await start(8089);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const shot = (n) => page.screenshot({ path: `${process.env.SHOTS ?? '.'}/${n}.png` });
  const state = () => fetch('http://localhost:8089/api/__state').then((r) => r.json());

  await page.goto('http://localhost:8089/app/');
  await page.getByText('Tagesschau').first().waitFor();
  assert.match(await page.locator('h1').innerText(), /Das Erste/);
  await page.getByLabel('Lauter').click();
  await page.getByText('Lautstärke 45').waitFor();
  await page.getByRole('button', { name: 'Standby' }).click();
  await page.getByRole('button', { name: 'Einschalten' }).waitFor();
  await shot('now');

  await page.getByRole('link', { name: /Sender/ }).click();
  await page.getByText('arte HD').waitFor();
  await page.getByRole('button', { name: /ZDF HD/ }).click();
  await page.waitForFunction(async () => (await (await fetch('/api/__state')).json()).zapped.includes(':2:'));
  await shot('channels');

  await page.getByRole('link', { name: 'Programm ZDF HD' }).click();
  await page.getByText('Sendung 2').waitFor();
  await page.getByRole('button', { name: /Sendung 2/ }).click();
  await page.getByText('Lang mit "Zitat"').waitFor();
  await page.getByRole('button', { name: 'Timer anlegen' }).click();
  await page.getByText('Timer angelegt').waitFor();
  assert.equal((await state()).timerAdds, 1);
  await shot('epg');

  await page.getByRole('link', { name: 'Sender', exact: true }).click();
  await page.getByLabel('Programm durchsuchen').fill('tatort');
  await page.getByRole('button', { name: 'Suchen' }).click();
  await page.getByText('Tatort (tatort)').waitFor();
  await page.getByRole('button', { name: /Tatort \(tatort\)/ }).click();
  await page.getByRole('button', { name: 'Timer anlegen' }).click();
  await page.getByText('Timer angelegt').waitFor();
  assert.equal((await state()).timerAdds, 2);
  await shot('search');

  await page.getByRole('link', { name: /Timer/ }).click();
  await page.getByRole('heading', { name: 'Timer' }).waitFor();
  await page.getByText('Tatort', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Bearbeiten' }).first().click();
  await page.getByLabel('Name').fill('Tatort (neu)');
  await page.getByRole('button', { name: 'Speichern' }).click();
  await page.getByText('Tatort (neu)').waitFor();
  const ch = (await state()).lastChange;
  assert.equal(ch.name, 'Tatort (neu)');
  assert.equal(ch.disabled, '0');
  assert.ok(+ch.end > +ch.begin && ch.beginOld && ch.channelOld);
  await shot('timer-edit');
  await page.getByRole('button', { name: 'Deaktivieren' }).first().click();
  await page.getByRole('button', { name: 'Aktivieren' }).first().waitFor();
  await shot('timers');

  await page.getByRole('link', { name: /Filme/ }).click();
  await page.getByText('Krimi am Montag').waitFor();
  await page.getByLabel('Filme suchen').fill('nordsee');
  assert.equal(await page.getByText('Krimi am Montag').count(), 0);
  await shot('movies');

  await page.getByRole('link', { name: /Mehr/ }).click();
  await page.getByText('Uno 4K SE', { exact: false }).waitFor();
  await page.getByRole('radio', { name: 'Dunkel' }).click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  await shot('settings-dark');

  assert.deepEqual(errors, [], `browser errors: ${errors}`);
  console.log('e2e OK', (await state()).calls.length, 'API calls');
} finally {
  await browser.close();
  server.close();
}
