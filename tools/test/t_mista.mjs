// Pojmenovaná místa (3.3, 26. 12. 2026): přistane na každém místě z nabídky „📍 známá místa“ a na městech u členitého břehu a změří, co má platit
// všude: konečné výšky, oko nad zemí, sklon země kolem nohou, obraz, který není jednolitý ani přepálený. Vznikla po Honolulu: města i břeh
// měly vlastní zkoušky, ale jejich spojení ne, a dlažba tam stála svisle. Snímky slepí do mřížek <složka>/mrizka_N.jpg k prohlédnutí okem.
// Použití: node tools/test/t_mista.mjs <složka> [těleso,…]     (všech 90 míst asi 10 minut, `node … /tmp/m earth` 3 minuty)
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import { createRequire } from 'module';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { PLACES } from '../../src/data/mista.js';
const sharp = createRequire(import.meta.url)('sharp'),
  OUT = process.argv[2] || '/tmp/mista',
  JEN = (process.argv[3] || '').split(',').filter(Boolean),
  DIST = process.env.DIST || 'dist',
  MIME = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.webp': 'image/webp',
    '.json': 'application/json',
    '.png': 'image/png',
  };
/* města u členitého břehu a vesnice pod kopcem: jméno, šířka, délka */
const NAVIC = [
  ['Honolulu', 21.28, -157.83],
  ['Rio de Janeiro', -22.97, -43.19],
  ['San Francisco', 37.79, -122.42],
  ['Neapol', 40.84, 14.25],
  ['Hongkong', 22.28, 114.16],
  ['Lofoty', 68.2, 13.6],
  ['Makarská', 43.27, 17.0],
];
const MISTA = Object.entries({ ...PLACES, earth: [...PLACES.earth, ...NAVIC] })
  .filter(([id]) => !JEN.length || JEN.includes(id))
  .flatMap(([id, L]) => L.map((p) => ({ id, jm: p[0], lat: p[1], lon: p[2], utes: p[4] })));
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, t) => {
  console.log((c ? '  ok   ' : '  CHYBA ') + t);
  if (!c) bad++;
};
const srv = http
  .createServer((q, r) => {
    const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
    fs.readFile(f, (e, d) => {
      r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
      r.end(e ? '' : d);
    });
  })
  .listen(0);
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 560, height: 350 } }),
  errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
page.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200 && window.S200.S, null, { timeout: 90000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 120000 });
await page.evaluate(() => {
  document.body.classList.add('cine');
  window.S200.S.paused = true;
});
const obr = [];
for (const m of MISTA) {
  const v = await page.evaluate(async (m) => {
    const { S, sim, povrch, misto } = window.S200,
      i = sim.idx.get(m.id),
      D = Math.PI / 180;
    if (S.surf) povrch.exit({ now: true });
    await S.krajina.prep(i);
    const a = S.krajina.adjust(i, m.lat, m.lon, m.utes),
      la = a ? a.lat : m.lat,
      lo = a ? a.lon : m.lon;
    /* den: Slunce co nejblíž 28° nad obzorem (u pólů nejvyšší, jaké jde) */
    const den = Math.min(Math.abs(misto.solarDay(i) || 1) / 60, 6);
    let jd = 0,
      nej = 1e9;
    for (const d0 of ['2026-06-10', '2026-12-10']) {
      const j0 = Date.parse(d0) / 86400000 + 2440587.5;
      for (let k = 0; k < 90; k++) {
        const e = Math.abs(misto.elevAt(i, la, lo, sim.SUN, j0 + k * den) / D - 28);
        if (e < nej) ((nej = e), (jd = j0 + k * den));
      }
      if (nej < 4) break;
    }
    S.jd = jd;
    sim.updateAll(jd);
    const klic = S.krajina.state().key;
    povrch.enter(i, la, lo, { fov: 64, el: -5, quiet: false, utes: m.utes });
    for (let k = 0; k < 600 && (!S.surf || S.trans); k++) await new Promise((r) => setTimeout(r, 50));
    /* krajina se staví až v dalším snímku: bez čekání by se měřila ta z minulého místa */
    for (let k = 0; k < 300 && (!S.krajina.state().rMax || S.krajina.state().key === klic); k++) {
      S.wake();
      await new Promise((r) => setTimeout(r, 50));
    }
    S.surf.track = -1;
    S.surf.az = S.surfDir(sim.SUN).az + 110 * D;
    S.surf.el = -5 * D;
    S.krajina.follow(0, 0);
    if (S.krajina.finishRecenter) S.krajina.finishRecenter();
    /* sklon země: rozdíl výšek na 3 m ve 12 směrech do 45 m od nohou */
    const g = (r, t) => S.krajina.ground(r * Math.sin(t), -r * Math.cos(t));
    let sklon = 0,
      konec = true;
    for (let k = 0; k < 12; k++)
      for (let r = 3; r < 45; r += 3) {
        const a0 = g(r, (k / 12) * 6.2832),
          a1 = g(r + 3, (k / 12) * 6.2832);
        if (!Number.isFinite(a0) || !Number.isFinite(a1)) konec = false;
        sklon = Math.max(sklon, Math.atan(Math.abs(a1 - a0) / 3) / D);
      }
    const st = S.krajina.state();
    for (let k = 0; k < 5; k++) {
      S.wake();
      await new Promise((r) => requestAnimationFrame(r));
    }
    return { sklon, konec, mesto: !!st.mesto, slunce: st.sunEl, breh: !!a && !!a.breh };
  }, m);
  await page.waitForTimeout(700);
  const f = path.join(OUT, `${m.id}_${m.jm.replace(/[^\p{L}\d]+/gu, '_').slice(0, 30)}.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 84, timeout: 120000 });
  const { data } = await sharp(f)
    .extract({ left: 0, top: 40, width: 560, height: 270 })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let s = 0,
    s2 = 0;
  for (const x of data) ((s += x), (s2 += x * x));
  /* zem na Zemi nesmí být růžovofialová (Paranal, 26. 12. 2026): zelená zřetelně pod průměrem červené a modré */
  const { channels: B } = await sharp(f).extract({ left: 0, top: 210, width: 560, height: 95 }).stats(),
    fial = m.id === 'earth' ? (B[0].mean + B[2].mean) / 2 - B[1].mean : 0;
  const pr = s / data.length,
    od = Math.sqrt(s2 / data.length - pr * pr),
    mez = m.utes ? 90 : v.mesto ? 16 : 62;
  ok(
    v.konec && v.sklon < mez && fial < 12 && ((od > 4 && pr > 6) || v.slunce < 8) && pr < 246,
    `${m.id} · ${m.jm}: sklon do ${v.sklon.toFixed(0)}°${v.mesto ? ' (město)' : ''}, jas ${pr.toFixed(0)} ± ${od.toFixed(0)},${fial >= 12 ? ' FIALOVÁ ZEM,' : ''} Slunce ${(v.slunce ?? 0).toFixed(0)}°`
  );
  obr.push([f, `${m.id} · ${m.jm}`]);
}
for (let n = 0; n * 20 < obr.length; n++) {
  const L = obr.slice(n * 20, n * 20 + 20),
    kus = await Promise.all(
      L.map(async ([f, t], k) => ({
        input: await sharp(f)
          .resize(380, 238)
          .composite([
            {
              input: Buffer.from(
                `<svg width="380" height="16"><rect width="380" height="16" fill="#0b1018"/><text x="4" y="12" font-size="11" font-family="sans-serif" fill="#ffe08a">${t.replace(/[<&>]/g, '')}</text></svg>`
              ),
              top: 0,
              left: 0,
            },
          ])
          .toBuffer(),
        left: (k % 5) * 384,
        top: Math.floor(k / 5) * 242,
      }))
    );
  await sharp({ create: { width: 1916, height: Math.ceil(L.length / 5) * 242, channels: 3, background: '#223' } })
    .composite(kus)
    .jpeg({ quality: 86 })
    .toFile(path.join(OUT, `mrizka_${n + 1}.jpg`));
}
if (errs.length) ok(false, 'konzole: ' + [...new Set(errs)].slice(0, 4).join(' | '));
console.log(bad ? `CHYBY: ${bad}` : `bez chyb, ${MISTA.length} míst`);
await browser.close();
srv.close();
process.exit(bad ? 1 : 0);
