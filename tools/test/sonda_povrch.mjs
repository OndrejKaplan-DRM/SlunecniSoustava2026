// Sonda vzhledu z povrchu (3.0b): přistane na seznamu míst, najde okamžik se Sluncem v dané výšce, otočí pohled o dAz od
// Slunce a skloní ho 7° pod obzor, uloží snímek <pořadí>_<tělo>.jpg a vypíše výšku Slunce. Mřížku snímků si slož zvlášť.
// Použití: node tools/test/sonda_povrch.mjs /tmp/sonda '[["mars",18.44,77.45,25,120],["earth",30.5,7.5,8,170]]'
//   položka = [těleso, šířka, délka, výška Slunce °, odklon pohledu od Slunce °, den „RRRR-MM-DD“ (jinak 2026-12-17),
//   sklon pohledu ° (jinak −7)]; data: dist/ přes vlastní server.
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.png': 'image/png',
};
const srv = http
  .createServer((q, r) => {
    const f = path.join('dist', decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
    fs.readFile(f, (e, d) => {
      if (e) {
        r.writeHead(404);
        r.end();
      } else {
        r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
        r.end(d);
      }
    });
  })
  .listen(0);
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200 && window.S200.S, null, { timeout: 30000 });
await page.evaluate(() => document.querySelector('#sp-go') && document.querySelector('#sp-go').click());
await page.waitForTimeout(2000);
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const SC = JSON.parse(process.argv[3]);
await page.evaluate(() => {
  document.body.classList.add('cine');
  window.S200.S.paused = true;
});
let poradi = 0;
for (const [body, lat, lon, elT, dAz, den = '2026-12-17', skl = -7] of SC) {
  const info = await page.evaluate(
    async ([body, lat, lon, elT, dAz, den, skl]) => {
      const { S, sim, povrch } = window.S200;
      if (S.surf) povrch.exit({ now: true });
      const i = sim.idx.get(body);
      let jd = new Date(den + 'T00:00:00Z').getTime() / 86400000 + 2440587.5;
      await S.krajina.prep(i);
      S.jd = jd;
      sim.updateAll(S.jd);
      povrch.enter(i, lat, lon, { track: 0, landed: true });
      let best = null;
      const sd = Math.abs(window.S200.misto.solarDay(i) || 1),
        st = Math.min(sd / 200, 0.5);
      for (let k = 0; k < 400; k++) {
        S.jd = jd + k * st;
        sim.updateAll(S.jd);
        const e = (S.surfDir(0).el * 180) / Math.PI;
        if (best === null || Math.abs(e - elT) < Math.abs(best[1] - elT)) best = [S.jd, e];
      }
      S.jd = best[0];
      sim.updateAll(S.jd);
      const az = S.surfDir(0).az;
      S.surf.track = -1;
      S.surf.az = az + (dAz * Math.PI) / 180;
      S.surf.el = (skl * Math.PI) / 180;
      return best[1];
    },
    [body, lat, lon, elT, dAz, den, skl]
  );
  await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.evaluate(
    ([dAz, skl]) => {
      const { S } = window.S200;
      S.surf.track = -1;
      /* 3.1: směr znovu až po dosednutí – sestup si azimut drží z okamžiku, kdy začal */
      S.surf.az = S.surfDir(0).az + (dAz * Math.PI) / 180;
      S.surf.el = (skl * Math.PI) / 180;
      if (S.wake) S.wake();
    },
    [dAz, skl]
  );
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${String(++poradi).padStart(2, '0')}_${body}.jpg`, type: 'jpeg', quality: 84 });
  const st = await page.evaluate(() => window.S200.S.krajina.state()),
    tr = st.trava;
  console.log(
    body,
    'el',
    info.toFixed(1),
    `světlo oblohy ${((st.rozptyl || 0) * 100).toFixed(1)} %`,
    tr ? `tráva ${tr.n} trsů, ${tr.ms} ms` : ''
  );
}
console.log(errs.length ? [...new Set(errs)].slice(0, 5).join('\n') : 'bez chyb');
await browser.close();
srv.close();
