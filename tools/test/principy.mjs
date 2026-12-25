// Dvanáct grafických principů × tělesa (3.3): na každém místě vykreslí snímek se vším a potom bez jednoho principu po druhém a změří,
// kolik obrazu se změní (podíl bodů s rozdílem nad 2 % jasu a průměrný rozdíl těch bodů). Nula = princip na tom místě nic nedělá.
// Použití: node tools/test/principy.mjs <složka> [id,id,…]    výstup: principy.json, principy.md a snímek každého místa
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const OUT = process.argv[2] || '/tmp/principy',
  JEN = process.argv[3] ? process.argv[3].split(',') : null,
  DIST = process.env.DIST || 'dist',
  MIME = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.webp': 'image/webp',
    '.json': 'application/json',
    '.png': 'image/png',
  };
/* el = výška Slunce °, daz = odklon pohledu od Slunce °, azb = od směru k vodě °, skl = sklon pohledu ° */
const MISTA = [
  { jm: 'Země – pláž', id: 'earth', lat: 43.27, lon: 17.0, adj: 1, el: 40, azb: 25, skl: -14, kvode: 5 },
  { jm: 'Země – les ráno', id: 'earth', lat: 49.05, lon: 13.55, el: 7, daz: 20, skl: 0, rano: 1 },
  { jm: 'Země – město večer', id: 'earth', lat: 50.08, lon: 14.42, el: -5, daz: 120, skl: 3 },
  { jm: 'Merkur', id: 'mercury', lat: 30, lon: 40, el: 14, daz: 110, skl: -7 },
  { jm: 'Venuše', id: 'venus', lat: 0, lon: 0, el: 40, daz: 110, skl: -7 },
  { jm: 'Měsíc', id: 'moon', lat: 26.13, lon: 3.63, el: 14, daz: 60, skl: -7 },
  { jm: 'Mars', id: 'mars', lat: 18.44, lon: 77.45, el: 10, daz: 40, skl: -5 },
  { jm: 'Phobos', id: 'phobos', lat: 1, lon: 311, el: 14, daz: 60, skl: -7 },
  { jm: 'Ceres', id: 'ceres', lat: -10.5, lon: 316, el: 14, daz: 60, skl: -7 },
  { jm: 'Io – pláň', id: 'io', lat: -18.7, lon: 150, el: 14, daz: 60, skl: -7 },
  { jm: 'Io – Loki v noci', id: 'io', lat: 12.6, lon: 51.1, adj: 1, el: -20, azb: 50, skl: -8 },
  { jm: 'Europa', id: 'europa', lat: 10, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Ganymedes', id: 'ganymede', lat: 10, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Kallisto', id: 'callisto', lat: 10, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Titan – Huygens', id: 'titan', lat: -10.573, lon: 167.665, el: 30, daz: 60, skl: -7 },
  { jm: 'Titan – Ligeia', id: 'titan', lat: 79, lon: 112, adj: 1, el: 25, azb: 40, skl: -5, den: '2017-05-24' },
  { jm: 'Enceladus', id: 'enceladus', lat: -60, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Triton', id: 'triton', lat: -10, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Pluto', id: 'pluto', lat: 20, lon: 178, el: 14, daz: 60, skl: -7 },
  { jm: '67P', id: '67p', lat: 0, lon: 0, el: 14, daz: 60, skl: -7 },
].filter((m) => !JEN || JEN.includes(m.id));
const PRINCIPY = [
  ['kresba', 'Procedural Noise'],
  ['normaly', 'Normal Mapping'],
  ['drsnost', 'Roughness Map'],
  ['kouty', 'Ambient Occlusion'],
  ['stiny', 'Soft Shadows'],
  ['uvnitr', 'Subsurface Scattering'],
  ['odraz', 'Planar Reflection'],
  ['kaustiky', 'Water Caustics'],
  ['okraj', 'Fresnel Rim'],
  ['mlha', 'Volumetric Fog'],
  ['bloom', 'Emissive Bloom'],
  ['aces', 'ACES Tone Mapping'],
];
fs.mkdirSync(OUT, { recursive: true });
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
  page = await browser.newPage({ viewport: { width: 640, height: 360 } }),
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
  window.__stuj = (v) => (stoji = v ? p0() : null);
  performance.now = () => (stoji === null ? p0() : stoji);
});
const vysl = [];
for (const m of MISTA) {
  const t0 = Date.now();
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
    povrch.enter(i, m.lat, m.lon, { fov: 68, el: m.skl, quiet: false });
    S.wake();
  }, m);
  await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 90000 });
  await page.waitForTimeout(900);
  await page.evaluate((m) => {
    const { S, sim, chuze } = window.S200,
      D = Math.PI / 180,
      br = S.krajina.breh && S.krajina.breh();
    S.surf.track = -1;
    S.surf.az = m.azb !== undefined && br ? br.az + m.azb * D : S.surfDir(sim.SUN).az + m.daz * D;
    S.surf.el = m.skl * D;
    if (m.kvode && br) chuze.skoc(Math.sin(br.az) * m.kvode, -Math.cos(br.az) * m.kvode);
    S.wake();
  }, m);
  await page.waitForTimeout(2600);
  const r = await page.evaluate(
    async (KL) => {
      const { S } = window.S200,
        gl = S.renderer.domElement,
        c = document.createElement('canvas'),
        g = c.getContext('2d', { willReadFrequently: true });
      window.__stuj(true);
      const kr = async () => {
        for (let k = 0; k < 3; k++) {
          S.wake();
          await new Promise((ok) => requestAnimationFrame(ok));
        }
        c.width = gl.width;
        c.height = gl.height;
        g.drawImage(gl, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const zaklad = await kr(),
        znovu = await kr(),
        rozdil = (a, b) => {
          let n = 0,
            s = 0;
          for (let k = 0; k < a.length; k += 4) {
            const d = Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]);
            if (d > 15) (n++, (s += d / 3));
          }
          return [+((400 * n) / a.length).toFixed(2), n ? +(s / n / 2.55).toFixed(1) : 0];
        },
        out = { klid: rozdil(zaklad, znovu) };
      for (const k of KL) {
        S.efekty[k] = 0;
        out[k] = rozdil(zaklad, await kr());
        S.efekty[k] = 1;
      }
      window.__stuj(false);
      return out;
    },
    PRINCIPY.map((p) => p[0])
  );
  await page.screenshot({ path: path.join(OUT, vysl.length + '_' + m.id + '.jpg'), type: 'jpeg', quality: 88 });
  vysl.push({ jm: m.jm, ...r });
  console.log(m.jm.padEnd(20), ((Date.now() - t0) / 1000).toFixed(0) + ' s', JSON.stringify(r));
}
fs.writeFileSync(path.join(OUT, 'principy.json'), JSON.stringify(vysl, null, 1));
fs.writeFileSync(
  path.join(OUT, 'principy.md'),
  `| Místo | ${PRINCIPY.map((p) => p[1]).join(' | ')} |\n|${'---|'.repeat(PRINCIPY.length + 1)}\n` +
    vysl
      .map(
        (v) =>
          `| ${v.jm} | ${PRINCIPY.map(([k]) => (v[k][0] < 0.05 ? '–' : v[k][0].toLocaleString('cs-CZ') + ' %')).join(' | ')} |`
      )
      .join('\n') +
    '\n'
);
console.log(chyby.length ? 'CHYBY ' + [...new Set(chyby)].slice(0, 5).join(' | ') : 'bez chyb');
await browser.close();
srv.close();
