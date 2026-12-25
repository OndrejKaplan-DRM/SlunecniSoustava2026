// Zkouška vody (3.3): přistání podle skutečného pobřeží, dno a brodění, průměr kaustik, kdy se kreslí zrcadlo krajiny, led, moře Titanu,
// láva na Io a úklid po odletu. Použití: node tools/test/t_voda.mjs <složka na snímky>
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
const OUT = process.argv[2] || '/tmp/t_voda',
  DIST = process.env.DIST || 'dist',
  MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json' };
fs.mkdirSync(OUT, { recursive: true });
let spatne = 0,
  n = 0;
const ok = (c, t, x = '') => {
  n++;
  if (!c) spatne++;
  console.log((c ? '✓ ' : '✗ ') + t + (x === '' ? '' : ' – ' + x));
};
const srv = http
  .createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    fs.readFile(path.join(DIST, u === '/' ? '/index.html' : u), (e, d) => {
      r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(u)] || 'text/html' });
      r.end(e ? undefined : d);
    });
  })
  .listen(0);
const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  }),
  page = await browser.newPage({ viewport: { width: 800, height: 450 } }),
  chyby = [];
page.on('pageerror', (e) => chyby.push(e.message));
page.on('console', (m) => m.type() === 'error' && chyby.push(m.text().slice(0, 300)));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200 && window.S200.S, null, { timeout: 60000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await page.evaluate(() => {
  const { S } = window.S200;
  S.paused = true;
  window.__kv = 2;
  Object.defineProperty(S, 'quality', { get: () => window.__kv, set() {} });
});
const jd = (d) => Date.parse(d + 'T10:00:00Z') / 86400000 + 2440587.5,
  adj = (id, lat, lon, den = '2026-06-10') =>
    page.evaluate(
      async ([id, lat, lon, t]) => {
        const { S, sim } = window.S200,
          i = sim.idx.get(id);
        S.jd = t;
        sim.updateAll(t);
        await S.krajina.prep(i);
        return S.krajina.adjust(i, lat, lon);
      },
      [id, lat, lon, jd(den)]
    ),
  pristan = async (id, lat, lon, den, k = {}) => {
    await page.evaluate(
      async ([id, lat, lon, t, k]) => {
        const { S, sim, povrch } = window.S200,
          i = sim.idx.get(id);
        if (S.surf) povrch.exit({ now: true });
        S.jd = t;
        sim.updateAll(t);
        await S.krajina.prep(i);
        const a = S.krajina.adjust(i, lat, lon) || { lat, lon };
        povrch.enter(i, a.lat, a.lon, { fov: 68, el: k.skl ?? -8, quiet: false });
        S.wake();
      },
      [id, lat, lon, den.includes('T') ? Date.parse(den) / 86400000 + 2440587.5 : jd(den), k]
    );
    await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 90000 });
    await page.waitForTimeout(1200);
    await page.evaluate((k) => {
      const { S } = window.S200,
        b = S.krajina.breh();
      S.surf.track = -1;
      if (b) S.surf.az = b.az + ((k.azb || 0) * Math.PI) / 180;
      S.surf.el = ((k.skl ?? -8) * Math.PI) / 180;
      S.wake();
    }, k);
    await page.waitForTimeout(1500);
  };
/* 1. kam se dosedne */
let a = await adj('earth', 43.27, 17.0);
ok(
  a && a.breh && a.lat > 43.27 && a.lat < 43.32 && /břehu moře/.test(a.msg),
  'Makarská: z moře na nejbližší pláž',
  a && a.lat.toFixed(3)
);
a = await adj('earth', 48.7, 14.05);
ok(a && a.breh && /jezera/.test(a.msg), 'Lipno: břeh jezera');
a = await adj('earth', 30, -40);
ok(a && a.ostrov && a.lat === 30, 'širý Atlantik: skalisko na místě');
ok((await adj('earth', 50.08, 14.42)) === null, 'Praha: beze změny');
ok((await adj('earth', 52.0, 106.2, '2026-07-20')).breh === 1, 'Bajkal v červenci: břeh');
ok((await adj('earth', 52.2, 106.0, '2026-02-20')) === null, 'Bajkal v únoru: stojí se na ledu');
ok((await adj('earth', 90, 0)) === null, 'severní pól: led');
a = await adj('titan', 79, 112);
ok(a && /Ligeia Mare/.test(a.msg), 'Titan: břeh moře Ligeia Mare');
a = await adj('io', 12.6, 51.1);
ok(a && /Loki Patera/.test(a.msg), 'Io: okraj jezera Loki Patera');
ok((await adj('moon', 26.13, 3.63)) === null, 'Měsíc: žádná voda');
/* 2. pláž, dno, brodění, kaustiky, zrcadlo */
await pristan('earth', 43.27, 17.0, '2026-06-10', { azb: 20 });
let v = await page.evaluate(() => {
  const { S } = window.S200,
    K = S.krajina,
    b = K.breh(),
    h = (d) => K.hloubka(Math.sin(b.az) * d, -Math.cos(b.az) * d),
    w = (d) => K.water(Math.sin(b.az) * d, -Math.cos(b.az) * d);
  let kam = 0;
  while (kam < 120 && !w(kam)) kam += 0.5;
  const rt = K.voda.cile().kaustiky,
    px = new Uint16Array(rt.width * rt.height * 4),
    f = (x) => (x & 31744 ? (1 + (x & 1023) / 1024) * 2 ** (((x >> 10) & 31) - 15) : ((x & 1023) / 1024) * 2 ** -14);
  S.renderer.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, px);
  let s = 0,
    m = 0;
  for (let k = 0; k < px.length; k += 4) ((s += f(px[k])), (m = Math.max(m, f(px[k]))));
  return { h4: h(4), h10: h(10), h20: h(20), kam, prum: s / (px.length / 4), max: m, zrc: K.state().zrc };
});
ok(
  v.h4 === 0 && v.h10 > 0.05 && v.h20 > v.h10,
  'dno se od břehu svažuje',
  `${v.h10.toFixed(2)} m v 10 m, ${v.h20.toFixed(2)} m ve 20 m`
);
ok(v.kam > 9 && v.kam < 60, 'brodit se jde po pás', v.kam + ' m od místa přistání');
ok(
  Math.abs(v.prum - 1) < 0.04 && v.max > 2,
  'kaustiky: průměr světla 1',
  `${v.prum.toFixed(3)}, nejvíc ${v.max.toFixed(1)}×`
);
ok(v.zrc === 1, 'zrcadlo krajiny v kvalitě 2');
await page.screenshot({ path: path.join(OUT, 'plaz.jpg'), type: 'jpeg', quality: 88 });
const zrc = async (f) => {
  await page.evaluate(f);
  await page.waitForTimeout(900);
  return page.evaluate(() => window.S200.S.krajina.state().zrc);
};
ok((await zrc(() => ((window.S200.S.efekty.odraz = 0), window.S200.S.wake()))) === 0, 'vypínač odrazu');
await page.evaluate(() => (window.S200.S.efekty.odraz = 1));
ok((await zrc(() => ((window.__kv = 1), window.S200.S.wake()))) === 0, 'kvalita 1: bez zrcadla');
await page.evaluate(() => (window.__kv = 2));
/* dno nesmí prosvítat hladinou pod obzorem (tmavé čárky, 25. 12. 2026): dalekohledem do dálky, ve řádcích těsně pod obzorem nesmí být
   body mnohem tmavší, než je obvyklé v téže řádce (změřeno: před opravou 116 bodů, po ní 0) */
await page.evaluate(() => {
  const { S } = window.S200;
  S.surf.fov = 2.2;
  S.surf.az = S.krajina.breh().az + (52 * Math.PI) / 180;
  S.surf.el = (-0.15 * Math.PI) / 180;
  S.wake();
});
await page.waitForTimeout(1500);
const fo = path.join(OUT, 'obzor.png');
await page.screenshot({ path: fo, type: 'png' });
{
  const { data, info } = await sharp(fo).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    W = info.width,
    jas = (x, y) => data[(y * W + x) * 3] * 0.3 + data[(y * W + x) * 3 + 1] * 0.59 + data[(y * W + x) * 3 + 2] * 0.11;
  let tm = 0;
  for (let y = Math.round(info.height * 0.505); y < info.height * 0.59; y++) {
    const r = Array.from({ length: W }, (_, x) => jas(x, y)),
      med = [...r].sort((p, q) => p - q)[W >> 1];
    for (const j of r) if (j < 0.62 * med) tm++;
  }
  ok(tm < 20, 'dno neprosvítá hladinou pod obzorem', tm + ' tmavých bodů');
}
/* odraz zastíněného útesu ve vlnách: žádné ostré tmavé čárky (25. 12. 2026 večer, plošky odvrácené od oka). Čárka = bod o čtvrtinu tmavší než
   hladina tři body nad ním i pod ním; měří se jen voda vpravo od čáry břehu (změřeno: dřív 330 bodů, teď 54) */
await pristan('earth', 43.27, 17.0, '2026-06-10T05:20:00Z', { azb: -75, skl: -1.5 });
await page.evaluate(() => {
  window.S200.S.surf.fov = 14;
  document.body.classList.add('cine'); /* okna přes hladinu by se počítala taky */
  window.S200.S.wake();
});
await page.waitForTimeout(2500);
const fu = path.join(OUT, 'utes.png');
await page.screenshot({ path: fu, type: 'png' });
{
  const { data, info } = await sharp(fu).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    W = info.width,
    H = info.height,
    jas = (x, y) => data[(y * W + x) * 3] * 0.3 + data[(y * W + x) * 3 + 1] * 0.59 + data[(y * W + x) * 3 + 2] * 0.11;
  let c = 0;
  for (let y = Math.round(H * 0.52); y < H * 0.8; y++)
    for (let x = Math.round(W * 0.66); x < W; x++) if (jas(x, y) < 0.75 * Math.min(jas(x, y - 3), jas(x, y + 3))) c++;
  ok(c < 110, 'odraz útesu bez ostrých čárek', c + ' bodů');
  await page.evaluate(() => document.body.classList.remove('cine'));
}
/* 3. úklid po odletu */
v = await page.evaluate(async () => {
  const { S, povrch } = window.S200;
  povrch.exit({ now: true });
  await new Promise((r) => setTimeout(r, 1500));
  S.wake();
  return {
    surf: !!S.surf,
    w: S.krajina.uni.uVo.value.w,
    c: Object.values(S.krajina.voda.cile()).filter(Boolean).length,
  };
});
ok(!v.surf && v.w === 0 && v.c === 0, 'po odletu nezůstane žádný cíl vody', JSON.stringify(v));
/* 4. láva svítí v noci oranžově */
await pristan('io', 12.6, 51.1, '2026-06-08T00:22:00Z', { azb: 50, skl: -12 });
const f = path.join(OUT, 'loki.jpg');
await page.screenshot({ path: f, type: 'jpeg', quality: 90 });
const p = await sharp(f).raw().toBuffer();
let o = 0;
for (let k = 0; k < p.length; k += 3) if (p[k] > 130 && p[k] > 1.8 * p[k + 2] && p[k] > p[k + 1] * 1.2) o++;
ok(o > 600, 'láva u Loki je oranžová', o + ' bodů');
ok(chyby.length === 0, 'bez chyb v konzoli', [...new Set(chyby)].slice(0, 3).join(' | '));
console.log(spatne ? `CHYBY: ${spatne} z ${n}` : `bez chyb, ${n} kontrol`);
await browser.close();
srv.close();
process.exit(spatne ? 1 : 0);
