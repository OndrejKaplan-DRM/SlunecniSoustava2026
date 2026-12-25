// Zkouška krajiny a oblohy z povrchu (verze 2.2): režimy oblohy podle tělesa, stavba terénu, výškové mapy (Hadley Delta, Mount Sharp),
// přistání mimo moře, barvy oblohy z obrazu (den, západ, Mars, Měsíc), barva Slunce u obzoru, mizení hvězd ve dne a oslnění krajinou.
// Použití: node tools/test/t_krajina.mjs [složka pro snímky]
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json' };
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
const out = process.argv[2] || '/tmp/t_krajina';
fs.mkdirSync(out, { recursive: true });
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) bad++;
  console.log(`  ${c ? 'ok  ' : 'FAIL'} ${m}`);
};
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1000, height: 640 } });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200, null, { timeout: 30000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 60000 });
await page.addStyleTag({
  content:
    'body.refsnap .panel, body.refsnap #top, body.refsnap #tools, body.refsnap #dockwrap, body.refsnap #mini, body.refsnap #toast, body.refsnap #hud, body.refsnap #cardtab, body.refsnap #sunchip, body.refsnap #guide, body.refsnap #mission, body.refsnap #more, body.refsnap #surf, body.refsnap #ov { display: none !important; }',
});
/* postavit se na místo v čase, kdy je Slunce v zadané výšce (při západu klesá), a dívat se zadaným směrem */
async function go(id, lat, lon, sunEl, az, el, fov = 70, setting = false, opt = {}) {
  opt.jd0 = opt.jd0 || 2461192.5;
  await page.evaluate(
    async ([id, lat, lon, sunEl, az, el, fov, setting, opt]) => {
      const { S, sim, povrch, misto } = window.S200,
        i = sim.idx.get(id),
        SUN = sim.SUN,
        D = Math.PI / 180;
      document.body.classList.add('refsnap');
      if (S.surf) povrch.exit({ now: true });
      S.paused = true;
      let jd = opt.jd0;
      const sd = Math.abs(misto.solarDay(i) || 1),
        step = Math.min(sd / 96, 2);
      let e0 = misto.elevAt(i, lat, lon, SUN, jd) / D;
      for (let k = 0; k < 600; k++) {
        const t = jd + step,
          e1 = misto.elevAt(i, lat, lon, SUN, t) / D,
          hit = setting || sunEl < 0 ? e0 >= sunEl && e1 < sunEl : e0 < sunEl && e1 >= sunEl;
        if (hit) {
          let a = jd,
            b = t;
          for (let j = 0; j < 30; j++) {
            const m = (a + b) / 2,
              em = misto.elevAt(i, lat, lon, SUN, m) / D;
            if (em >= sunEl === e0 >= sunEl) a = m;
            else b = m;
          }
          jd = (a + b) / 2;
          break;
        }
        jd = t;
        e0 = e1;
      }
      S.jd = jd;
      sim.updateAll(jd);
      await S.krajina.prep(i);
      await new Promise((r) => setTimeout(r, 300));
      povrch.enter(i, lat, lon, { fov, el, air: opt.air });
      const q = S.surf;
      q.az = az === 'sun' ? S.surfDir(SUN).az : az * D;
      q.track = -1;
      q.el = el * D;
      S.wake();
    },
    [id, lat, lon, sunEl, az, el, fov, setting, opt]
  );
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.S200.S.wake());
  await page.waitForTimeout(1500);
}
const st = () =>
  page.evaluate(() => ({
    ...window.S200.S.krajina.state(),
    dim: window.S200.S.skyDim,
    sunEl2: window.S200.S.surfDir(window.S200.sim.SUN).el,
  }));
/* průměrná barva obdélníku (podíly šířky a výšky obrazu) */
async function color(name, x0, y0, x1, y1) {
  const png = await page.screenshot({ path: `${out}/${name}.png` }),
    { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let r = 0,
    g = 0,
    b = 0,
    c = 0;
  for (let y = Math.floor(y0 * info.height); y < y1 * info.height; y++)
    for (let x = Math.floor(x0 * info.width); x < x1 * info.width; x++) {
      const k = (y * info.width + x) * 3;
      r += data[k];
      g += data[k + 1];
      b += data[k + 2];
      c++;
    }
  return [r / c, g / c, b / c].map((v) => Math.round(v));
}
/* barvy malých čtverců podél svislice nad Sluncem (3.2, Mars): odchylky od Slunce ve stupních nahoru; Slunce je ve sloupci x = 0,5 */
async function svisle(name, el, fov, slunce, st) {
  const v = [];
  for (const d of st) {
    const y = 0.5 - Math.tan(((slunce + d - el) * Math.PI) / 180) / (2 * Math.tan((fov * Math.PI) / 360));
    v.push(y > 0.02 && y < 0.98 ? await color(name, 0.46, y - 0.012, 0.485, y + 0.012) : null);
  }
  return v;
}
/* rozptyl jasu v obdélníku (hladká plocha × povrch s reliéfem) */
async function kresba(name, x0, y0, x1, y1) {
  const png = await page.screenshot({ path: `${out}/${name}.png` }),
    { data, info } = await sharp(png).greyscale().raw().toBuffer({ resolveWithObject: true });
  let a = 0,
    q = 0,
    c = 0;
  for (let y = Math.floor(y0 * info.height); y < y1 * info.height; y++)
    for (let x = Math.floor(x0 * info.width); x < x1 * info.width; x++) {
      const v = data[y * info.width * info.channels + x * info.channels];
      a += v;
      q += v * v;
      c++;
    }
  a /= c;
  return { jas: a, roz: Math.sqrt(Math.max(0, q / c - a * a)) / Math.max(1, a) };
}
console.log('== režimy oblohy a stavba krajiny');
const modes = [
  ['earth', 50.09, 14.42, 'jasno', 'zeme'],
  ['moon', 0.674, 23.473, 'bez', 'regolit'],
  ['mars', -4.59, 137.442, 'jasno', 'mars'],
  ['venus', -7.5, 303, 'zatazeno', 'venuse'],
  ['titan', -10.3, 192.3, 'zatazeno', 'titan'],
  ['jupiter', 20, 0, 'jasno', 'mraky'],
  ['io', 12.6, 51.1, 'bez', 'sira'],
  ['ceres', 0, 0, 'bez', 'regolit'],
];
for (const [id, la, lo, md, typ] of modes) {
  await go(id, la, lo, 30, 'sun', 10);
  const s = await st(),
    y = await page.evaluate(() => {
      const K = window.S200.S.krajina,
        v = [];
      for (const r of [3, 30, 300, 3000, 30000])
        for (const a of [0, 2, 4]) v.push(K.yAt(r * Math.sin(a), -r * Math.cos(a)));
      return v;
    });
  ok(s.mode === md && s.typ === typ, `${id}: obloha „${s.mode}“, krajina „${s.typ}“ (čekáno ${md}, ${typ})`);
  ok(
    y.every((v) => Number.isFinite(v)) && s.ms < 4000,
    `${id}: terén postavený za ${s.ms} ms, výšky konečné (${y.slice(0, 4).map((v) => v.toFixed(1))} … m)`
  );
}
/* Venuše nad oblaky */
await go('venus', -7.5, 303, 30, 'sun', 10, 70, false, { air: false });
ok((await st()).mode === 'nad', 'Venuše: tlačítko „Nad oblaka“ přepne na pohled nad oblačností');
/* 3.2: po sestupu při stojícím čase zůstávalo světlo oblohy spočítané ve 12 km (stíny černé). Tabulky CIBSE pro jasný den:
   rozptýlené světlo dělá na vodorovné zemi 14 % při Slunci 62°, 21 % při 34°, 28 % při 21° */
console.log('== světlo oblohy po sestupu (stíny)');
for (const [vys, od, po] of [
  [60, 0.08, 0.2],
  [28, 0.17, 0.36],
]) {
  const r = await page.evaluate(async (vys) => {
    const { S, sim, povrch, misto } = window.S200,
      E = sim.idx.get('earth'),
      SUN = sim.SUN;
    if (S.surf) povrch.exit({ now: true });
    S.paused = true;
    let jd = 2461212.5; /* 21. 6. 2026 */
    for (let k = 0; k < 288; k++, jd += 1 / 288) if (misto.elevAt(E, 30, -40, SUN, jd) * 57.29578 >= vys) break;
    S.jd = jd;
    sim.updateAll(jd);
    await S.krajina.prep(E);
    povrch.enter(E, 30, -40, { landed: true });
    const t0 = performance.now();
    while (performance.now() - t0 < 15000) {
      S.wake();
      await new Promise((f) => setTimeout(f, 250));
      if (performance.now() - t0 > 5000 && !(S.surf.hOff > 1)) break;
    }
    return { podil: S.krajina.state().rozptyl, el: S.krajina.state().sunEl };
  }, vys);
  ok(
    r.podil > od && r.podil < po,
    `Slunce ${r.el.toFixed(1)}°: obloha dává na zem ${(r.podil * 100).toFixed(1)} % světla (čekáno ${od * 100}–${po * 100} %)`
  );
}
console.log('== výškové mapy');
await go('moon', 26.132, 3.634, 25, 170, 4);
let s = await st();
const hd = await page.evaluate(() => {
  /* Hadley Delta: hora asi 3,5 km vysoká, 5–15 km jižně od Apolla 15 */
  const K = window.S200.S.krajina;
  let m = -1e9;
  for (let r = 3000; r <= 20000; r += 500)
    m = Math.max(m, K.yAt(r * Math.sin(Math.PI * 0.95), -r * Math.cos(Math.PI * 0.95)));
  return m;
});
ok(s.dem > 1500 && s.dem < 2500, `Měsíc u Apolla 15: výšková mapa LOLA, ${s.dem} m na bod (výřez 16 bodů na stupeň)`);
ok(hd > 2000, `Hadley Delta na jihu se zvedá ${Math.round(hd)} m nad místo přistání (skutečně asi 3,5 km)`);
await go('mars', -4.59, 137.442, 35, 140, 4);
s = await st();
const ms = await page.evaluate(() => {
  /* Mount Sharp (Aeolis Mons): vrchol asi 5,5 km nad dnem kráteru Gale, 30–45 km jihovýchodně od Curiosity */
  const K = window.S200.S.krajina,
    a = (140 * Math.PI) / 180;
  let m = -1e9;
  for (let r = 10000; r <= 60000; r += 1000) m = Math.max(m, K.yAt(r * Math.sin(a), -r * Math.cos(a)));
  return m;
});
ok(s.dem > 3000 && s.dem < 4500, `Mars u Curiosity: výšková mapa MOLA, ${s.dem} m na bod`);
ok(ms > 2500, `Mount Sharp na jihovýchodě se zvedá ${Math.round(ms)} m nad dno kráteru Gale`);
console.log('== Země: přistání mimo moře');
const adj = await page.evaluate(async () => {
  const { S, sim } = window.S200,
    i = sim.idx.get('earth');
  await S.krajina.prep(i);
  return {
    more: S.krajina.adjust(i, 30, -40),
    praha: S.krajina.adjust(i, 50.09, 14.42),
    pacifik: S.krajina.adjust(i, 0, -150),
  };
});
ok(
  !!adj.more && adj.more.ostrov === 1 && adj.more.lat === 30 && /moře/.test(adj.more.msg),
  `3.0b: střed Atlantiku → zůstane na moři, skalisko (${adj.more && adj.more.msg.replace(/^.*asi /, 'pevnina asi ')})`
);
ok(adj.praha === null, 'Praha zůstane, kde je');
ok(
  !!adj.pacifik && /moře/.test(adj.pacifik.msg),
  `rovník v Tichém oceánu → zpráva o moři (${adj.pacifik && adj.pacifik.msg.replace(/^.*asi /, 'asi ')})`
);
console.log('== barvy oblohy a světlo');
await go('earth', 50.09, 14.42, 40, 'sun', 25, 70);
let c = await color('zeme_den', 0.1, 0.05, 0.9, 0.2);
s = await st();
ok(c[2] > c[0] + 25 && c[2] > 120, `Země ve dne: obloha modrá (${c})`);
ok(s.dim > 0.9, `ve dne hvězdy zmizí (ztlumení ${s.dim.toFixed(2)})`);
/* 3.0b: v Praze jsou domy a u Rakovníka les (oba zakryjí obzor) – západ se měří uprostřed Atlantiku ze skaliska nad hladinou */
await go('earth', 30, -40, 1.5, 'sun', 4, 50, true);
c = await color('zeme_zapad', 0.3, 0.38, 0.7, 0.46);
s = await st();
ok(c[0] > c[2] + 40, `západ Slunce: u obzoru ke Slunci oranžovo (${c})`);
ok(
  s.Tsun[0] > s.Tsun[1] && s.Tsun[1] > s.Tsun[2] && s.Tsun[2] < 0.1,
  `Slunce u obzoru je červené: propustnost ${s.Tsun.map((v) => v.toFixed(3))}`
);
await go('earth', 50.09, 14.42, -16.3, 180, 30, 70);
s = await st();
ok(s.dim < 0.05, `v noci hvězdy svítí (ztlumení ${s.dim.toFixed(3)})`);
await go('mars', -4.59, 137.442, 45, 'sun', 8, 70);
c = await color('mars_den', 0.1, 0.05, 0.9, 0.25);
ok(c[0] > c[2] + 25, `Mars ve dne: obloha žlutohnědá (${c})`);
/* 3.2: kolem Slunce žádné duhové kruhy (dřív tyrkysový a limetkový): zelená nikdy nepřevýší červenou i modrou zároveň */
let zl = await svisle('mars_den_zare', 30, 70, 45, [-30, -24, -18, -13, -9, 9, 14]);
ok(
  zl.every((k) => !k || k[1] <= Math.max(k[0], k[2]) + 4),
  `Mars ve dne: záře kolem Slunce bez zeleného kruhu (${zl.map((k) => (k ? k.join('/') : '–')).join('  ')})`
);
await go('mars', -4.59, 137.442, 2, 'sun', 10, 60, true);
zl = await svisle('mars_zapad', 10, 60, 2, [3, 5, 9, 14, 20, 28]);
ok(
  zl[0][2] >= zl[0][0] + 6 && zl[4][0] > zl[4][2] + 6 && zl.every((k) => k[1] <= Math.max(k[0], k[2]) + 4),
  `Mars při západu: u Slunce modravo, dál hnědavo, žádný zelený kruh (${zl.map((k) => k.join('/')).join('  ')})`
);
await go('moon', 0.674, 23.473, 20, 'sun', 2, 70);
c = await color('mesic_den', 0.1, 0.02, 0.9, 0.12);
s = await st();
ok(Math.max(...c) < 20, `Měsíc ve dne: obloha černá (${c})`);
ok(s.dim > 0.5, `Měsíc: osvětlená krajina v záběru oslní a hvězdy ztlumí (${s.dim.toFixed(2)})`);
/* 3.2: drobné kráterky a hrudky: při nízkém Slunci je půda kontrastní, ne hladká jako sádra (dřív rozptyl kolem 0,05) */
await go('moon', 0.674, 23.473, 9, 100, -8, 60);
const kr = await kresba('mesic_pudy', 0.2, 0.62, 0.8, 0.92);
s = await st();
ok(s.reg > 0.5 && kr.roz > 0.14, `Měsíc zblízka: kresba půdy (rozptyl jasu ${kr.roz.toFixed(2)}, reliéf ${s.reg})`);
await go('moon', 0.674, 23.473, 20, 'sun', 85, 40);
s = await st();
ok(s.dim < 0.2, `Měsíc: pohled do nadhlavníku bez krajiny – hvězdy jsou vidět (${s.dim.toFixed(2)})`);
await go('venus', -7.5, 303, 40, 'sun', 20, 70);
c = await color('venuse', 0.1, 0.05, 0.9, 0.25);
ok(c[0] > c[2] + 40 && c[0] > 120, `Venuše pod oblaky: obloha oranžová a zatažená (${c})`);
/* 3.2: ledovec bez kamenů, sníh světlý, ale ne přepálený */
await go('earth', 72, -40, 9, 200, -8, 60);
s = await st();
c = await color('gronsko', 0.2, 0.6, 0.8, 0.95);
ok(!s.rocks && Math.min(...c) > 140 && Math.max(...c) < 246, `Grónsko: sníh bez kamenů (${s.rocks}), barva ${c}`);

console.log('== tlačítka přistání a vzletu (karta, ☰, kolečko)');
await page.evaluate(() => {
  const { S, povrch, sim } = window.S200;
  document.body.classList.remove('refsnap');
  if (S.surf) povrch.exit({ now: true });
  S.paused = true;
  S.setGamma(0.2);
  document.querySelector('#gam').value = 0.2;
  S.flyTo(sim.idx.get('mars'));
});
await page.waitForFunction(() => !window.S200.S.flying(), null, { timeout: 60000 });
await page.waitForTimeout(800);
const btn = () =>
  page.evaluate(() => {
    const b = document.querySelector('#card [data-a="surf"]'),
      m = document.querySelector('#more [data-a="surf"]');
    return {
      card: b ? b.textContent.trim() : null,
      cls: b ? b.className : '',
      menu: m ? m.textContent.trim() : null,
      bar: (document.querySelector('#b-surf') || {}).textContent || '',
      surf: !!window.S200.S.surf,
      pick: window.S200.povrch.pickState(),
    };
  });
let b = await btn();
ok(
  /🛬 Přistát/.test(b.card) && /landb/.test(b.cls) && /Přistát/.test(b.menu),
  `na oběžné dráze: „${b.card}“, v ☰ „${b.menu}“`
);
await page.evaluate(() => document.querySelector('#card [data-a="surf"]').click());
await page.waitForFunction(() => (window.S200.povrch.pickState() || {}).phase === 'vyber', null, { timeout: 30000 });
await page.waitForTimeout(400);
b = await btn();
ok(
  /Přistát sem/.test(b.card) && /aim/.test(b.cls) && /křížkem/.test(b.menu) && /Přistát sem/.test(b.bar),
  `míření: „${b.card}“, v ☰ „${b.menu}“, na liště „${b.bar.trim()}“`
);
/* sestup: tlačítka ukazují „Přistávám…“, karta je neaktivní a další klik (karta i lišta) nic nezmění */
const bd = await page.evaluate(() => {
  document.querySelector('#card [data-a="surf"]').click();
  const b = document.querySelector('#card [data-a="surf"]'),
    t = document.querySelector('#b-surf'),
    m = document.querySelector('#more [data-a="surf"]'),
    r = {
      card: b ? b.textContent.trim() : null,
      dis: b ? b.disabled : null,
      bar: t ? t.textContent.trim() : null,
      menu: m ? m.textContent.trim() : null,
      ph: (window.S200.povrch.pickState() || {}).phase,
    };
  if (t) t.click();
  r.ph2 = (window.S200.povrch.pickState() || {}).phase;
  return r;
});
ok(
  bd.ph === 'sestup' &&
    /Přistávám/.test(bd.card) &&
    bd.dis &&
    /Přistávám/.test(bd.bar) &&
    /Přistávám/.test(bd.menu) &&
    bd.ph2 === 'sestup',
  `sestup: karta „${bd.card}“ (neaktivní), lišta „${bd.bar}“, ☰ „${bd.menu}“; klik na liště sestup nepřeruší`
);
await page.waitForFunction(() => !!window.S200.S.surf, null, { timeout: 30000 });
await page.waitForTimeout(600);
b = await btn();
const g1 = await page.evaluate(() => {
  window.S200.S.setGamma(0.8);
  return window.S200.S.gamma;
});
ok(
  b.surf && /Vzlétnout/.test(b.menu) && /Vzlétnout/.test(b.bar),
  `po přistání: v ☰ „${b.menu}“, na liště „${b.bar.trim()}“ (karta je schovaná)`
);
/* vzlet kolečkem ven při nejširším poli – 2.4: dávka, která na okraj dojela, nevzlétá; až nová dávka po pauze (4 kroky) */
await page.waitForFunction(() => !window.S200.S.trans, null, { timeout: 30000 });
const zo = await page.evaluate(async () => {
  const S = window.S200.S,
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
  S.surf.fov = 60;
  for (let k = 0; k < 6; k++) S.zoom(1.7);
  await wait(450);
  const still = !!S.surf && !S.trans;
  for (let k = 0; k < 4; k++) S.zoom(1.2);
  return { still, trans: S.trans };
});
ok(
  zo.still && zo.trans,
  `kolečko ven: první dávka jen na nejširší pole, nová dávka spustí vzlet (${JSON.stringify(zo)})`
);
await page.waitForFunction(() => !window.S200.S.surf && !window.S200.S.trans, null, { timeout: 60000 });
b = await btn();
const g2 = await page.evaluate(() => [
  window.S200.S.gamma,
  +document.querySelector('#gam').value,
  window.S200.S.skyDim,
]);
ok(
  !b.surf && /🛬 Přistát/.test(b.card) && /Přistát/.test(b.menu),
  `vzlet kolečkem: tlačítko hned nabízí „${b.card}“, v ☰ „${b.menu}“`
);
ok(
  Math.abs(g2[0] - 0.2) < 1e-9 && Math.abs(g2[1] - 0.2) < 1e-9 && g2[2] === 0,
  `po vzletu je přisvětlení zpět na 0,2 (na povrchu ${g1}), hvězdy bez ztlumení`
);
/* 2.3: kolečkem blíž u povrchu → rovnou přistání pod kurzorem (dřív nejdřív křížek) */
await page.waitForFunction(() => !window.S200.S.flying(), null, { timeout: 60000 });
const zin = await page.evaluate(async () => {
  const S = window.S200.S,
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
  /* blíž až na nejmenší výšku (jedna dávka – ta sama nepřistane), pauza, pak nová dávka 4 kroků = přistání */
  for (let k = 0; k < 80; k++) S.zoom(0.6);
  await wait(450);
  const a0 = window.S200.povrch.pickState();
  for (let k = 0; k < 4; k++) S.zoom(0.8);
  await wait(200);
  return { a0, a: window.S200.povrch.pickState() };
});
ok(
  !zin.a0 && zin.a && zin.a.phase === 'sestup',
  `kolečkem blíž: první dávka jen na nejmenší výšku, nová dávka = přistání pod kurzorem (${JSON.stringify(zin)})`
);
await page.waitForFunction(() => !!window.S200.S.surf, null, { timeout: 30000 }).catch(() => {});
ok(await page.evaluate(() => !!window.S200.S.surf), 'a přistane');
await page.waitForFunction(() => !window.S200.S.trans, null, { timeout: 30000 }).catch(() => {});
await page.evaluate(() => window.S200.povrch.exit());
await page.waitForFunction(() => !window.S200.S.surf && !window.S200.S.trans, null, { timeout: 60000 }).catch(() => {});
b = await btn();
ok(!b.surf && /🛬 Přistát/.test(b.card), `🚀 Vzlétnout / Esc: tlačítko zpět „${b.card}“`);
console.log('== noc a přisvětlení');
await go('earth', 72, -40, -20, 180, 3, 70, false, { jd0: 2461375.5 });
await page.evaluate(() => window.S200.S.setGamma(0));
await page.waitForTimeout(1500);
let cs = await color('gronsko_noc', 0.1, 0.62, 0.9, 0.9),
  cz = await color('gronsko_noc', 0.1, 0.1, 0.9, 0.35);
s = await st();
ok(s.night > 0.9, `Grónsko v noci (Slunce −20°): noční vidění zapnuté (${s.night.toFixed(2)})`);
ok(cs[0] + cs[1] + cs[2] > 3 * 45 && cs[2] >= cs[0], `sníh je vidět, namodralý (${cs})`);
ok(
  cs[0] + cs[1] + cs[2] > cz[0] + cz[1] + cz[2] + 30,
  `obzor je vidět: sníh světlejší než noční obloha (${cs} × ${cz})`
);
ok(s.dim < 0.1, `hvězdy v noci svítí (ztlumení ${s.dim.toFixed(2)})`);
await page.evaluate(() => window.S200.S.setGamma(0.8));
await page.waitForTimeout(1500);
const cg = await color('gronsko_noc_prisvetleni', 0.1, 0.62, 0.9, 0.9);
ok(cg[0] + cg[1] + cg[2] > (cs[0] + cs[1] + cs[2]) * 1.4, `přisvětlení ☀ zjasní noční krajinu (${cs} → ${cg})`);
await page.evaluate(() => window.S200.S.setGamma(0));
await go('pluto', 20, 180, 25, 'sun', 6, 70);
s = await st();
const cp = await color('pluto_poledne', 0.1, 0.6, 0.9, 0.95);
ok(
  s.bright < 0.06 && (cp[0] + cp[1] + cp[2]) / 3 < 150,
  `Pluto v poledne: šero (jas ${((s.bright / 0.25) * 100).toFixed(0)} % poledne, půda ${cp})`
);
console.log(errs.length ? errs.join('\n') : 'bez chyb stránky');
console.log(bad ? `CHYBY: ${bad} z ${n} kontrol` : `bez chyb (${n} kontrol)`);
await browser.close();
srv.close();
process.exit(bad || errs.length ? 1 : 0);
