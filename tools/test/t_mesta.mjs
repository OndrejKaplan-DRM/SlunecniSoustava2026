// 3.2: města, vesnice a písečná moře. Nejdřív bez prohlížeče (půdorys pro 120 náhodných měst: náměstí a ulice volné, přílet nad
// střechami, náraz do zdi), pak v aplikaci (Praha, Touggourt, Rub al-Chálí, štěrková poušť). node tools/test/t_mesta.mjs [složka]
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { buildBudovy, mestoKruh, mestoDc } from '../../src/render/budovy.js';
import { ergV } from '../../src/render/duny.js';
import { nastavVecer } from '../../src/render/fasady.js';
import { obdobi, stromyPatch } from '../../src/render/stromy.js';
import { buildMobiliar } from '../../src/render/mobiliar.js';
import { VOZY } from '../../src/data/vozy.js';
import AUTA from '../../src/data/auta.js';
let n = 0,
  bad = 0;
const ok = (c, t) => {
  n++;
  if (!c) bad++;
  console.log(`  ${c ? 'ok   ' : 'CHYBA'} ${t}`);
};
console.log('== půdorys (bez prohlížeče)');
const ter = { gridY: () => 0, yAt: () => 0, kindAt: () => 2 },
  rnd = (
    (s) => () =>
      (s = (s * 16807) % 2147483647) / 2147483647
  )(4711),
  S01 = (k) => k * k * (3 - 2 * k);
let nam = 0,
  uli = 0,
  let_ = 0,
  zdi = 0,
  zeb = 0,
  mx = 0,
  mxl = 0,
  pokusu = 0,
  bezFasady = 0,
  /* 3.2: auta, stromořadí a vybavení náměstí */
  aut = 0,
  spatne = 0,
  vlevo = 0,
  tesne = 0,
  silStrom = 0,
  stromu = 0,
  kasny = 0,
  kasnaBlizko = 0,
  bezStromu = 0;
const MIST = [
  [50.09, 14.42, 15],
  [40.75, -73.98, 14],
  [30.05, 31.25, 4],
  [35.68, 139.77, 14],
];
for (let k = 0; k < 120; k++) {
  const [lat, lon, kg] = MIST[k % 4],
    seed = Math.floor(rnd() * 1e6),
    urb = 0.31 + 0.69 * rnd(),
    a = rnd() * 6.283,
    d = 420 * (k % 5 ? 1 : 0),
    stan = [Math.sin(a) * d, -Math.cos(a) * d],
    lite = k % 3 === 0,
    M = mestoKruh(seed, urb, stan),
    b = buildBudovy({ seed, lat, lon, kg, urb, lite, mesto: M, stan }, ter),
    c = Math.cos(M.ax),
    s = Math.sin(M.ax),
    ven = (u, v) => [M.cx + c * u - s * v, M.cz + s * u + c * v];
  if (lite) mxl = Math.max(mxl, b.kusy.zed);
  else mx = Math.max(mx, b.kusy.zed);
  /* náměstí volné do 8 m, dál jen kašna (nejvýš jedna) a lavičky; fasáda aspoň na třech stranách do 52 m */
  for (let q = 0; q < 24; q++)
    for (const r of [3, 8]) if (b.zed(stan[0] + r * Math.cos(q), stan[1] + r * Math.sin(q), 0)) nam++;
  const sit = (x, z) => [c * (x - M.cx) + s * (z - M.cz), c * (z - M.cz) - s * (x - M.cx)],
    odOsy = (v) => Math.abs(((((v + 35) % 70) + 70) % 70) - 35 - 0) /* od středu bloku */,
    V = b.veci;
  kasny += V.kasna.length;
  for (const [x, , z] of V.kasna) if (Math.hypot(x - stan[0], z - stan[1]) < 12) kasnaBlizko++;
  if (b.aleje.filter(([x, z]) => Math.hypot(x - stan[0], z - stan[1]) < 27).length < 8) bezStromu++;
  for (const [x, z] of b.aleje) {
    const [u, v] = sit(x, z),
      m = 35 - Math.max(odOsy(u), odOsy(v)); /* vzdálenost od osy nejbližší ulice */
    stromu++;
    if (m < 6.8) silStrom++;
  }
  const mesto = V.auto.filter(([x, , z]) => mestoDc(M, x, z) < 0.9);
  for (const [x, , z, rot] of mesto) {
    const [u, v] = sit(x, z),
      su = 35 - odOsy(u),
      sv = 35 - odOsy(v),
      m = Math.min(su, sv),
      p = Math.max(su, sv);
    aut++;
    /* u obrubníku (3,9 m od osy) a mimo přechody a křižovatky (12 m od středu křižovatky) */
    if (m < 3.6 || m > 4.4 || p < 12) spatne++;
    /* předkem ve směru jízdy: obrubník je po pravé ruce */
    const hx = Math.cos(rot),
      hz = -Math.sin(rot),
      dalku = b.zed(x - hz * 1.4, z + hx * 1.4, 0); /* bod těsně vpravo od auta: tam už je chodník, ne jízdní pruh */
    const [u2, v2] = sit(x - hz * 3, z + hx * 3),
      m2 = 35 - Math.max(odOsy(u2), odOsy(v2));
    if (m2 < m || dalku) vlevo++;
  }
  for (let i = 0; i < mesto.length; i++)
    for (let j = i + 1; j < Math.min(mesto.length, i + 12); j++) {
      const [x1, , z1, r1, , , d1] = mesto[i],
        [x2, , z2, r2, , , d2] = mesto[j];
      if (Math.abs(r1 - r2) < 0.01 && Math.hypot(x1 - x2, z1 - z2) < (VOZY[d1].L + VOZY[d2].L) / 2 + 0.05) tesne++;
    }
  let f = 0;
  for (let q = 0; q < 4; q++)
    for (let r = 25; r < 52; r += 1) {
      const [x, z] = ven(M.ni * 70 + Math.cos((q * Math.PI) / 2) * r, M.nj * 70 + Math.sin((q * Math.PI) / 2) * r);
      if (b.zed(x, z, 0)) {
        f++;
        break;
      }
    }
  if (f < 3) bezFasady++;
  /* osy ulic volné do 300 m */
  for (let i = -4; i < 4; i++)
    for (let t = -300; t <= 300; t += 7) {
      /* mezi zaparkovanými auty zbývá průjezd 4,8 m */
      if (b.zed(...ven(M.ni * 70 + 35 + 70 * i, M.nj * 70 + t), 2.4)) uli++;
      if (b.zed(...ven(M.ni * 70 + t, M.nj * 70 + 35 + 70 * i), 2.4)) uli++;
    }
  /* přílet: kamera letí od místa přistání k místu dosednutí ve výšce 44 m, posledních 60 m klesá; nic jí nestojí v cestě */
  if (d)
    for (const m of b.meshes) {
      const jm = m.material.userData.budova;
      if (jm === 'lampa') continue;
      const e = m.instanceMatrix.array,
        g = m.geometry.attributes.aBud.array;
      for (let j = 0; j < m.count; j++) {
        const x = e[j * 16 + 12],
          z = e[j * 16 + 14],
          t = (x * stan[0] + z * stan[1]) / (d * d),
          odb = Math.hypot(x - stan[0] * t, z - stan[1] * t),
          r = 0.5 * Math.min(g[j * 4 + 1], g[j * 4 + 3]);
        if (t < 0.35 || t > 1.02 || odb > r) continue;
        if (e[j * 16 + 13] + g[j * 4 + 2] > 44 * S01(Math.min(1, ((1 - t) * d) / 60)) + 1.7) let_++;
      }
    }
  /* náraz: bod uvnitř domu se vystrčí ven, vždy aspoň na okraj zvětšeného půdorysu */
  for (let q = 0; q < 200; q++) {
    const x = stan[0] + (rnd() - 0.5) * 300,
      z = stan[1] + (rnd() - 0.5) * 300,
      o = b.zed(x, z, 0.45);
    if (!o) continue;
    pokusu++;
    if (Math.hypot(o[2], o[3]) < 0.999 || Math.hypot(o[0] - x, o[1] - z) > 26) zdi++;
    if (mestoDc(M, x, z) > 1.3) zeb++;
  }
}
ok(!nam, `náměstí je volné (${nam} zásahů do 8 m od chodce ve 120 městech)`);
ok(
  kasny > 60 && kasny <= 120 && !kasnaBlizko,
  `kašna stojí na náměstí stranou chodce (${kasny} kašen, blíž než 12 m: ${kasnaBlizko})`
);
ok(aut > 20000 && !spatne, `auta stojí u obrubníků a mimo přechody (${aut} aut, špatně ${spatne})`);
ok(!vlevo, `auta stojí předkem ve směru jízdy (proti směru ${vlevo})`);
ok(!tesne, `auta se nepřekrývají (${tesne})`);
ok(
  stromu > 5000 && !silStrom && bezStromu <= 12,
  `stromořadí roste na chodníku, ne ve vozovce (${stromu} stromů, ve vozovce ${silStrom}, náměstí bez stromů ${bezStromu})`
);
{
  /* podzim v Praze říjen, holé stromy listopad až duben (do 24. 12. 2026 byly holé už od 17. října) */
  const o = (den, lat = 50.09) => obdobi(lat, Date.parse(den) / 864e5 + 2440587.5);
  ok(
    o('2026-10-20') === 1 &&
      o('2026-11-15') === 2 &&
      o('2026-04-20') === 2 &&
      o('2026-05-05') === 0 &&
      o('2026-11-10', 40.8) === 1,
    'listí v Praze žloutne v říjnu, padá v listopadu a raší koncem dubna; v New Yorku je podzim ještě 10. listopadu'
  );
}
/* chyby z 24. 12. 2026: svislý řez v korunách, prosvítání štítu ve stínu, černý klín na dveřích hrubého auta */
{
  const m = { userData: { strom: {} } },
    sh = { uniforms: {}, vertexShader: '#include <logdepthbuf_vertex>', fragmentShader: '' };
  stromyPatch(m);
  m.onBeforeCompile(sh);
  ok(
    /vFragDepth = 1\.0 - \(viewMatrix \* vec4\(sO\.x/.test(sh.vertexShader),
    'hloubka obrázku stromu se bere podle kmene (koruny se neprotínají)'
  );
  const b = buildBudovy(
      { seed: 5, lat: 50.09, lon: 14.42, kg: 15, urb: 0.8, mesto: mestoKruh(5, 0.8, [0, 0]), stan: [0, 0] },
      ter
    ),
    st = b.meshes.find((q) => q.material.userData.budova === 'strecha');
  ok(st && st.material.shadowSide === 2, 'střecha stíní oběma stranami (štít pod krytinou neprosvítá)');
  const B = fs.readFileSync('dist/krajina/auta.bin'),
    A = B.buffer.slice(B.byteOffset, B.byteOffset + B.length);
  /* plocha černého plastu nad 0,45 m (nárazníky a lišty): v hrubé síti nesmí být větší než v podrobné */
  const cerna = ([o, nv, ni]) => {
    const P = new Int16Array(A, o, nv * 3),
      L = new Uint8Array(A, o + nv * 9, nv),
      I = new Uint16Array(A, o + nv * 10, ni);
    let s = 0;
    for (let t = 0; t < ni; t += 3) {
      if (L[I[t]] !== 2) continue;
      const [a, b, c] = [I[t], I[t + 1], I[t + 2]].map((i) => [0, 1, 2].map((d) => P[i * 3 + d] / 1e4)),
        u = b.map((v, d) => v - a[d]),
        w = c.map((v, d) => v - a[d]);
      if ((a[1] + b[1] + c[1]) / 3 > 0.45)
        s += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
    }
    return s;
  };
  const k0 = Object.keys(AUTA).map((k) => [k, cerna(AUTA[k].lod[0]), cerna(AUTA[k].lod[1]), AUTA[k].lod[1][2] / 3]);
  ok(
    k0.every(([, a, b, n]) => b < a + 0.03 && n <= 1000),
    `hrubé auto nemá na laku černý klín (${k0.map(([k, a, b]) => `${k} ${a.toFixed(2)} → ${b.toFixed(2)} m²`).join(', ')})`
  );
  /* sítě věcí se postaví i bez prohlížeče a obrys auta v dálce je lehký */
  globalThis.fetch = () => Promise.reject(new Error('bez sítě'));
  const mob = buildMobiliar(b.veci, false, () => {}),
    s0 = mob.stav();
  ok(
    s0.aut === b.veci.auto.length && s0.podle[2] === s0.aut,
    `než se načtou sítě, stojí všechna auta obrysem (${s0.aut})`
  );
}
ok(bezFasady <= 4, `náměstí má domy kolem sebe (méně než tři strany: ${bezFasady} ze 120)`);
ok(!uli, `ulice jsou volné (${uli} zásahů na osách ulic)`);
ok(!let_, `přílet nad střechami nic neprorazí (${let_} staveb v cestě)`);
ok(!zdi && pokusu > 2000, `náraz do zdi vrací bod venku a jednotkovou normálu (${zdi} chyb z ${pokusu})`);
ok(!zeb, 'domy města nestojí daleko za jeho okrajem');
ok(mx <= 6200 && mxl <= 1900, `počet zdí: počítač nejvýš ${mx} (mez 6200), telefon ${mxl} (mez 1900)`);
ok(
  ergV(20.5, 50, 4, null) > 1.5 &&
    ergV(-24.73, 15.35, 4, null) > 2.5 &&
    ergV(28.3, 2.5, 4, [196, 156, 122]) === 0 &&
    ergV(50, 14, 15, [240, 200, 150]) === 0,
  'písečná moře: Rub al-Chálí a Namib ano, štěrkový Tademaït a Praha ne'
);
ok(
  nastavVecer(5) === 0 &&
    nastavVecer(-1) === 0 &&
    nastavVecer(-3.5) > 0.4 &&
    nastavVecer(-3.5) < 0.6 &&
    nastavVecer(-6) === 1,
  'světla města: ve dne ne, při Slunci −3,5° napůl, na konci občanského soumraku (−6°) všechna'
);

/* --- v aplikaci --- */
const out = process.argv[2] || '/tmp/t_mesta';
fs.mkdirSync(out, { recursive: true });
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
const page = await browser.newPage({ viewport: { width: 960, height: 540 } }),
  errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
page.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200 && window.S200.S, null, { timeout: 60000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForTimeout(1500);
/* přistání se sestupem; Slunce ve výšce el, pohled o odklon od něj */
async function na(jm, lat, lon, den, el, odklon, skl = 2) {
  await page.evaluate(
    async ([lat, lon, den, el, odklon, skl]) => {
      const { S, sim, povrch } = window.S200,
        i = sim.idx.get('earth'),
        D = Math.PI / 180;
      if (S.surf) povrch.exit({ now: true });
      S.paused = true;
      document.body.classList.add('cine');
      await S.krajina.prep(i);
      const j0 = new Date(den + 'T00:00:00Z').getTime() / 864e5 + 2440587.5;
      let n = null;
      for (let k = 0; k < 288; k++) {
        const e = window.S200.misto.elevAt(i, lat, lon, 0, j0 + k / 288) / D;
        if (!n || Math.abs(e - el) < Math.abs(n[1] - el)) n = [j0 + k / 288, e];
      }
      S.jd = n[0];
      sim.updateAll(S.jd);
      povrch.enter(i, lat, lon, { track: -1, landed: true, el: skl });
    },
    [lat, lon, den, el, odklon, skl]
  );
  await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 90000 });
  await page.evaluate(
    ([odklon, skl]) => {
      const { S } = window.S200;
      S.surf.track = -1;
      S.surf.az = S.surfDir(0).az + (odklon * Math.PI) / 180;
      S.surf.el = (skl * Math.PI) / 180;
      S.wake();
    },
    [odklon, skl]
  );
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${jm}.jpg`, type: 'jpeg', quality: 86 });
  return page.evaluate(() => {
    const { S, chuze } = window.S200,
      s = S.krajina.state(),
      w = chuze.state(),
      D = 180 / Math.PI,
      d = S.surfDir(0);
    return {
      bud: s.budovy,
      erg: s.erg,
      glare: s.glare,
      w,
      el: d.el * D,
      obz: S.krajina.horizonEl(d.az) * D,
      vDome: !!S.krajina.zed(w.x, w.z, 0.3),
    };
  });
}
console.log('== v aplikaci');
let q = await na('praha', 50.09, 14.42, '2026-06-21', 9, 0);
/* podrobná auta a skutečné sítě stromů kolem chodce (v sandboxu smí kvalita klesnout na úspornou, potom zůstávají obrázky) */
{
  await page
    .waitForFunction(
      () =>
        !window.S200.S.krajina.state().auta ||
        window.S200.S.krajina.state().auta.podle[1] > 0 ||
        window.S200.S.quality < 1,
      null,
      { timeout: 60000 }
    )
    .catch(() => {});
  const s = await page.evaluate(() => ({
    a: window.S200.S.krajina.state().auta,
    b: window.S200.S.krajina.state().blizke,
    k: window.S200.S.quality,
  }));
  ok(s.a && s.a.aut > 300 && s.a.podle[1] > 5, `auta v ulicích: ${JSON.stringify(s.a)}`);
  if (s.k >= 1 && s.b) ok(s.b.siti >= 6, `stromy u chodce jsou sítě (${JSON.stringify(s.b)})`);
  else console.log('  přeskočeno: sítě stromů (úsporná kvalita v sandboxu)');
}
ok(q.bud && q.bud.kusy.zed > 1500 && q.bud.kusy.lampa > 100, `Praha je město (${JSON.stringify(q.bud && q.bud.kusy)})`);
ok(!q.vDome, 'chodec po příletu nestojí v domě');
/* za domem Slunce neoslňuje, nad ulicí ano: hledá se výška Slunce podle skutečného obrysu */
ok(q.obz > 3, `obrys domů je v obzoru (${q.obz.toFixed(1)}° ve směru Slunce ${q.el.toFixed(1)}°)`);
ok(q.obz > q.el + 0.6 ? q.glare[0] < 0.03 : q.glare[0] > 0.03, `oslnění odpovídá obrysu (síla ${q.glare[0]})`);
/* vyhlídka: sledované těleso za domy → oči nad střechami a je vidět; chůze vrátí chodce na zem, i když se dál sleduje */
const vez = await page.evaluate(async () => {
  const { S, chuze } = window.S200,
    q = S.surf,
    cekej = async (f, ms) => {
      const t = performance.now();
      while (!f() && performance.now() - t < ms) await new Promise((r) => setTimeout(r, 100));
      return f();
    },
    za = () => {
      const d = S.surfDir(0);
      return d.el < S.krajina.domyEl(d.az);
    },
    pred = za();
  q.track = 0;
  await cekej(() => q.vezC > 0 && Math.abs(q.vez - q.vezC) < 0.5 && !za(), 60000);
  const nahore = { vez: q.vez, za: za() };
  chuze.key('KeyW', true);
  await cekej(() => q.vezDolu, 30000);
  chuze.key('KeyW', false);
  await cekej(() => q.vez < 0.2, 240000);
  await new Promise((r) => setTimeout(r, 1200));
  const dole = { vez: q.vez, c: q.vezC };
  q.track = -1;
  return { pred, nahore, dole };
});
ok(
  vez.pred && vez.nahore.vez > 10 && !vez.nahore.za && vez.dole.vez < 0.2 && !vez.dole.c,
  `sledované Slunce za domy: oči ${vez.nahore.vez.toFixed(0)} m vysoko a je vidět, chůze vrátí na zem (${vez.dole.vez.toFixed(1)} m)`
);
/* chůze do zdi: postavit 1,5 m před fasádu a jít proti ní */
const zed = await page.evaluate(async () => {
  const { S, chuze } = window.S200,
    w = chuze.state();
  let m = null;
  for (let k = 0; k < 360 && !m; k += 3)
    for (let r = 20; r < 60; r += 0.5) {
      const x = w.x + r * Math.sin((k * Math.PI) / 180),
        z = w.z - r * Math.cos((k * Math.PI) / 180),
        o = S.krajina.zed(x, z, 0);
      if (o) {
        m = o;
        break;
      }
    }
  /* bod venku 1,5 m od zdi a pohled proti ní */
  chuze.skoc(m[0] + m[2] * 1.5, m[1] + m[3] * 1.5);
  S.surf.az = Math.atan2(-m[2], m[3]);
  /* jde, dokud se neopře o zeď (poloha se osm snímků nezmění), ne pevnou dobu: krok na snímek je nejvýš 0,1 s a na pomalém stroji
     by za 9 s ke zdi ani nedošel */
  chuze.key('KeyW', true);
  const t0 = performance.now(),
    ujde = () => Math.hypot(chuze.state().x - m[0], chuze.state().z - m[1]);
  for (let stoji = 0, d = ujde(); stoji < 8 && performance.now() - t0 < 120000; ) {
    S.wake();
    await new Promise((r) => requestAnimationFrame(r));
    const e = ujde();
    stoji = Math.abs(e - d) < 0.004 && performance.now() - t0 > 3000 ? stoji + 1 : 0;
    d = e;
  }
  chuze.key('KeyW', false);
  const v = chuze.state();
  return { vz: (v.x - m[0]) * m[2] + (v.z - m[1]) * m[3], dom: !!S.krajina.zed(v.x, v.z, 0.4) };
});
ok(zed.vz > 0.3 && zed.vz < 0.9 && !zed.dom, `do zdi se nedá vejít: chodec stojí ${zed.vz.toFixed(2)} m od ní`);
/* modrá hodina: okna, lampy a kostel svítí teple proti modré obloze (do 24. 12. 2026 bylo město tmavé až do −8°) */
await na('praha_modra', 50.09, 14.42, '2026-12-24', -5.5, 40);
const { data: obr } = await sharp(`${out}/praha_modra.jpg`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
let sviti = 0;
for (let k = 0; k < obr.length; k += 3) if (obr[k] > 140 && obr[k] > obr[k + 2] + 35) sviti++;
ok(sviti > 400, `v modré hodině svítí okna a lampy (${sviti} teplých bodů z ${obr.length / 3})`);
q = await na('praha_noc', 50.09, 14.42, '2026-06-21', -14, 40);
ok(q.glare[0] < 0.02, 'v noci bez oslnění');
q = await na('touggourt', 33.1, 6.06, '2026-03-21', 30, 120);
ok(q.bud && q.bud.n > 100, `Touggourt stojí na písku, ne na ledu, a má domy (${q.bud && q.bud.n})`);
q = await na('rub_al_chali', 20.5, 50, '2026-03-21', 14, 40, -5);
const r = await page.evaluate(() => {
  const { S, chuze } = window.S200,
    w = chuze.state(),
    g = (r, a) => S.krajina.ground(w.x + r * Math.sin(a), w.z - r * Math.cos(a));
  let lo = 1e9,
    hi = -1e9,
    pr = 0;
  for (let k = 0; k < 36; k++)
    for (let d = 20; d <= 600; d += 20) {
      const h = g(d, (k * Math.PI) / 18);
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
    }
  /* výhled dopředu ve směru, kterým kamera přiletěla */
  const a = Math.atan2(w.x, -w.z);
  for (const d of [40, 90, 160, 260, 400]) pr += g(d, a) / 5;
  return { roz: hi - lo, vyh: g(0, 0) - pr };
});
ok(q.erg > 1.5, `Rub al-Chálí je písečné moře (mohutnost ${q.erg})`);
ok(r.roz > 25 && r.roz < 260, `duny do 600 m mají převýšení ${r.roz.toFixed(0)} m`);
ok(r.vyh > 4, `chodec dosedl na hřeben: ${r.vyh.toFixed(1)} m nad terénem před sebou`);
q = await na('tademait', 28.3, 2.5, '2026-03-21', 20, 90, -5);
ok(q.erg === 0, 'štěrková plošina Tademaït je bez dun');
ok(!errs.length, errs.length ? [...new Set(errs)].slice(0, 4).join(' | ') : 'konzole bez chyb');
console.log(`${n} kontrol, ${bad} chyb`);
await browser.close();
srv.close();
process.exit(bad ? 1 : 0);
