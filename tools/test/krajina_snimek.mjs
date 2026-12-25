// Společné pro nástroje, které porovnávají obraz krajiny snímek po snímku (principy.mjs, principy_prehled.mjs): spustí aplikaci bez displeje,
// přistane na místě se Sluncem v zadané výšce, zastaví čas i smyčku a kreslí po jednom snímku na povel. Bez toho se dva stejné snímky
// lišily o desítky procent (vlny, poryvy větru, doběh sestupu, kreslení každého čtvrtého snímku v klidu).
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.png': 'image/png',
};
/** Vrátí { page, chyby, pristan(m), snimek(vypnuto), pust(), konec() }; m = místo podle seznamu v principy.mjs, snimek vrací surové RGB. */
export async function spustKrajinu({ DIST = 'dist', W = 640, H = 360 } = {}) {
  const srv = http
    .createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]),
        f = path.join(DIST, u === '/' ? '/index.html' : u);
      fs.readFile(f, (e, d) => {
        r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
        r.end(e ? undefined : d);
      });
    })
    .listen(0);
  const browser = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    }),
    page = await browser.newPage({ viewport: { width: W, height: H } }),
    chyby = [];
  page.on('pageerror', (e) => chyby.push(e.message));
  page.on('console', (m) => m.type() === 'error' && chyby.push(m.text().slice(0, 300)));
  await page.goto(`http://localhost:${srv.address().port}/`);
  await page.waitForFunction(() => window.S200 && window.S200.S, null, { timeout: 60000 });
  await page.evaluate(() => document.querySelector('#sp-go').click());
  await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
  await page.evaluate(() => {
    document.body.classList.add('cine');
    const { S } = window.S200;
    S.paused = true;
    Object.defineProperty(S, 'quality', { get: () => 2, set() {} });
    /* čas vln stojí, ať se snímky liší jen principem */
    const p0 = performance.now.bind(performance);
    let stoji = null;
    /* poryvy větru (ui/chuze.js) posouvají chodce podle času snímku: kroky S.ticks se na dobu měření odloží */
    let kroky = null;
    window.__stuj = (v) => {
      stoji = v ? (stoji ?? p0()) : null;
      if (v && !kroky) kroky = S.ticks.splice(0);
      else if (!v && kroky) (S.ticks.push(...kroky), (kroky = null), window.__pust());
    };
    performance.now = () => (stoji === null ? p0() : stoji);
    /* při měření se smyčka zastaví a snímky se kreslí po jednom na povel (__krok): čas snímku stojí a mezi snímky se nic nekreslí navíc;
       bez toho scéna v „klidu“ kreslila jen každý čtvrtý snímek a přepnutý princip se ukázal až u souseda v tabulce */
    const raf0 = window.requestAnimationFrame.bind(window);
    let fronta = [];
    window.requestAnimationFrame = (f) =>
      stoji === null ? raf0((t) => (stoji === null ? f(t) : fronta.push(f))) : fronta.push(f);
    window.__krok = () => {
      const q = fronta;
      fronta = [];
      for (const f of q) f(stoji);
    };
    window.__pust = () => fronta.splice(0).forEach((f) => raf0(f));
  });
  const pristan = async (m) => {
    await page.evaluate(async (m) => {
      const { S, sim, povrch, misto } = window.S200,
        i = sim.idx.get(m.id),
        D = Math.PI / 180;
      window.__stuj(false);
      if (S.surf) povrch.exit({ now: true });
      await S.krajina.prep(i);
      const a = m.adj && S.krajina.adjust(i, m.lat, m.lon);
      if (a) Object.assign(m, { lat: a.lat, lon: a.lon });
      let jd = Date.parse((m.den || '2026-06-10') + 'T00:00:00Z') / 86400000 + 2440587.5;
      const st = Math.min(Math.abs(misto.solarDay(i) || 1) / 200, 2),
        E = (t) => misto.elevAt(i, m.lat, m.lon, sim.SUN, t) / D;
      for (let k = 0, e0 = E(jd); k < 900; k++) {
        const e1 = E(jd + st);
        if (e0 < m.el !== e1 < m.el && (m.rano === undefined || e1 > e0 === !!m.rano)) {
          jd += (st * (m.el - e0)) / (e1 - e0);
          break;
        }
        jd += st;
        e0 = e1;
      }
      S.jd = jd;
      sim.updateAll(jd);
      povrch.enter(i, m.lat, m.lon, { fov: m.fov || 68, el: m.skl, quiet: false });
      S.wake();
    }, m);
    /* sestup po přistání (desc) musí doběhnout, jinak se obraz mezi snímky pohybuje i se zastavenými hodinami */
    await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans && !window.S200.S.surf.desc, null, {
      timeout: 90000,
    });
    await page.waitForTimeout(900);
    await page.evaluate((m) => {
      const { S, sim, chuze } = window.S200,
        D = Math.PI / 180,
        br = S.krajina.breh && S.krajina.breh();
      S.surf.track = -1;
      S.surf.az = m.azb !== undefined && br ? br.az + m.azb * D : S.surfDir(sim.SUN).az + m.daz * D;
      S.surf.el = m.skl * D;
      if (m.kvode && br) chuze.skoc(Math.sin(br.az) * m.kvode, -Math.cos(br.az) * m.kvode);
      if (m.kde) chuze.skoc(m.kde[0], m.kde[1]);
      if (m.fov) S.surf.fov = m.fov;
      S.wake();
    }, m);
    await page.waitForTimeout(2600);
  };
  /* obraz se čte ze snímku stránky: plátno WebGL je po vykreslení smazané a čtení z něj vracelo prázdno (25. 12. 2026) */
  const snimek = async (zmena) => {
    await page.evaluate(async (z) => {
      const { S } = window.S200;
      window.__stuj(true);
      for (const k of Object.keys(S.efekty)) S.efekty[k] = k === z ? 0 : 1;
      await new Promise((ok) => setTimeout(ok, 60)); /* poslední snímek volné smyčky */
      for (let k = 0; k < 2; k++) {
        S.wake();
        window.__krok();
      }
    }, zmena);
    return sharp(await page.screenshot({ type: 'png', timeout: 180000 }))
      .removeAlpha()
      .raw()
      .toBuffer();
  };
  return {
    page,
    chyby,
    pristan,
    snimek,
    pust: () => page.evaluate(() => window.__stuj(false)),
    konec: async () => {
      await browser.close();
      srv.close();
    },
  };
}
