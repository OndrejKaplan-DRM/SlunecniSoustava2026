// Srovnání grafických principů na témže snímku (3.3): přistane na místech, nastaví Slunce do zadané výšky a pro každou variantu
// přepínačů S.efekty uloží snímek <místo>_<varianta>.jpg. S MERIT=1 změří i dobu snímku (softwarové kreslení, jen poměrně), MERIT=2 jen měří.
// Použití: node tools/test/efekty.mjs <složka> '[{"jm":"mars","id":"mars","lat":18.44,"lon":77.45,"el":12,"daz":120}]'
//   '{"plne":{},"bez":{"kouty":0}}'
//   místo: rano (1 = Slunce stoupá, 0 = klesá, jinak první vhodný čas), den „RRRR-MM-DD“, daz odklon pohledu od Slunce °, skl sklon
//   pohledu °, fov, js (kód po přistání, má S, sim, povrch), ceka (ms), adj (1 = místo upraví krajina jako při skutečném přistání:
//   z vody na pláž), azb (azimut ° od směru k vodě místo od Slunce), azp (azimut ° od severu),
//   utes (výška útesu m), kvode (o kolik m popojít k vodě). VEL=1280x720 velikost, KVALITA=0–2, DIST=<složka sestavení>.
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
  },
  DIST = process.env.DIST || 'dist',
  [W, H] = (process.env.VEL || '1280x720').split('x').map(Number);
const srv = http
  .createServer((q, r) => {
    const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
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
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errs.push(m.text().slice(0, 900));
});
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200 && window.S200.S, null, { timeout: 60000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
const out = process.argv[2],
  MISTA = JSON.parse(process.argv[3]),
  VAR = JSON.parse(process.argv[4] || '{"plne":{}}');
fs.mkdirSync(out, { recursive: true });
await page.evaluate(
  (kv) => {
    document.body.classList.add('cine');
    const { S } = window.S200;
    S.paused = true;
    if (kv !== null) Object.defineProperty(S, 'quality', { get: () => kv, set() {} });
  },
  process.env.KVALITA ? +process.env.KVALITA : 2
);
for (const m of MISTA) {
  const t0 = Date.now(),
    r = await page.evaluate(async (m) => {
      const { S, sim, povrch, misto } = window.S200,
        i = sim.idx.get(m.id),
        D = Math.PI / 180;
      if (S.surf) povrch.exit({ now: true });
      if (m.adj) {
        await S.krajina.prep(i);
        const a = S.krajina.adjust(i, m.lat, m.lon, m.utes);
        if (a) {
          m.lat = a.lat;
          m.lon = a.lon;
        }
      }
      let jd = new Date((m.den || '2026-06-01') + 'T00:00:00Z').getTime() / 86400000 + 2440587.5;
      const step = Math.min(Math.abs(misto.solarDay(i) || 1) / 200, 2),
        E = (t) => misto.elevAt(i, m.lat, m.lon, sim.SUN, t) / D;
      let e0 = E(jd);
      for (let k = 0; k < 900; k++) {
        const e1 = E(jd + step),
          hit = e0 < m.el !== e1 < m.el && (m.rano === undefined || (m.rano ? e1 > e0 : e1 < e0));
        if (hit) {
          let a = jd,
            b = jd + step;
          for (let j = 0; j < 26; j++) {
            const c = (a + b) / 2;
            if (E(c) < m.el === e0 < m.el) a = c;
            else b = c;
          }
          jd = (a + b) / 2;
          break;
        }
        jd += step;
        e0 = e1;
      }
      S.jd = jd;
      sim.updateAll(jd);
      await S.krajina.prep(i);
      povrch.enter(i, m.lat, m.lon, { fov: m.fov || 68, el: m.skl ?? -4, quiet: false, utes: m.utes });
      const q = S.surf;
      q.track = -1;
      q.az = S.surfDir(sim.SUN).az + (m.daz || 0) * D;
      q.el = (m.skl ?? -4) * D;
      S.wake();
      return jd;
    }, m);
  await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.evaluate(async (m) => {
    const { S, sim } = window.S200,
      D = Math.PI / 180;
    S.surf.track = -1;
    const br = S.krajina.breh && S.krajina.breh();
    S.surf.az =
      m.azp !== undefined
        ? m.azp * D
        : m.azb !== undefined && br
          ? br.az + m.azb * D
          : S.surfDir(sim.SUN).az + (m.daz || 0) * D;
    if (m.kvode !== undefined && br) window.S200.chuze.skoc(Math.sin(br.az) * m.kvode, -Math.cos(br.az) * m.kvode);
    S.surf.el = (m.skl ?? -4) * D;
    S.krajina.follow(S.surf.walk ? S.surf.walk.x : 0, S.surf.walk ? S.surf.walk.z : 0);
    if (m.js) await (0, eval)(`(async()=>{const { S, sim, povrch } = window.S200;${m.js}})()`);
    S.wake();
  }, m);
  await page.waitForTimeout(m.ceka || 2500);
  for (const [jm, v] of Object.entries(VAR)) {
    await page.evaluate(async (v) => {
      const { S } = window.S200;
      if (!window.__ef) window.__ef = { ...(S.efekty || {}) };
      if (S.efekty) Object.assign(S.efekty, window.__ef, v);
      for (let k = 0; k < 3; k++) {
        S.wake();
        await new Promise((r) => requestAnimationFrame(r));
      }
    }, v);
    let ms = '';
    if (process.env.MERIT)
      ms = await page.evaluate(async () => {
        const { S } = window.S200,
          gl = S.renderer.getContext(),
          px = new Uint8Array(4),
          t = [];
        for (let k = 0; k < 9; k++) {
          S.wake();
          await new Promise((r) => requestAnimationFrame(r));
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          t.push(performance.now());
        }
        const d = t
          .slice(1)
          .map((x, k) => x - t[k])
          .sort((a, b) => a - b);
        return d[3].toFixed(0) + ' ms';
      });
    if (process.env.MERIT !== '2')
      await page.screenshot({ path: `${out}/${m.jm}_${jm}.jpg`, type: 'jpeg', quality: 90, timeout: 180000 });
    if (ms) console.log('  ', jm, ms);
  }
  const st = await page.evaluate(() => {
    const { S } = window.S200,
      k = S.krajina.state();
    return { sun: k.sunEl, mlha: k.mlha, dof: k.dof, kg: k.kg, q: S.quality, fps: S.fps };
  });
  console.log(
    m.jm,
    ((Date.now() - t0) / 1000).toFixed(0) + ' s',
    'Slunce',
    st.sun?.toFixed(1),
    JSON.stringify(st),
    'jd',
    r.toFixed(3)
  );
}
console.log(errs.length ? [...new Set(errs)].slice(0, 6).join('\n') : 'bez chyb');
await browser.close();
srv.close();
