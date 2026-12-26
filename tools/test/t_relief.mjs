// Reliéf krajiny bez prohlížeče (3.3): krátery bez schodů, hřbety bez ostrých hran v místě přistání, jemné vlny jen tam, kde je mřížka udrží,
// a hotová síť bez děr. Použití: node tools/test/t_relief.mjs
import fs from 'fs';
import { craterField, ridged, fbm, fbmK, buildTeren } from '../../src/render/teren.js';
import { createBreh } from '../../src/render/breh.js';
import { mestoKruh, mestoDc } from '../../src/render/budovy.js';
import { KR } from '../../src/data/krajiny.js';
let n = 0,
  bad = 0;
const ok = (c, t) => {
  n++;
  if (!c) bad++;
  console.log(`${c ? '✓' : '✗'} ${t}`);
};
/* 1. schod v reliéfu kráterů: skok výšky na 25 cm (před opravou 25. 12. 2026 to bylo 1,88 m na okraji valu velkého kráteru) */
let mx = 0;
for (let s = 0; s < 12; s++) {
  const h = craterField(KR.regolit, 1000 + s * 77, 800);
  for (const [dx, dy] of [
    [1, 0],
    [0.6, 0.8],
  ])
    for (let k = 0, p = null; k < 9000; k++) {
      const v = h(-1100 + k * 0.25 * dx, 37 * s - 900 + k * 0.25 * dy, 60);
      if (p !== null) mx = Math.max(mx, Math.abs(v - p));
      p = v;
    }
}
ok(mx < 0.35, `krátery bez schodů: největší skok na 25 cm je ${mx.toFixed(2)} m`);
/* 2. zlom svahu přímo v místě přistání (uzel mřížky šumu) */
let zl = 0;
for (let s = 0; s < 60; s++)
  for (let a = 0; a < 8; a++) {
    const c = Math.cos((a * Math.PI) / 8),
      e = Math.sin((a * Math.PI) / 8),
      f = (d) => 1430 * ridged((d * c) / 26000, (d * e) / 26000, s * 13, 5),
      p = (f(6) - f(1)) / 5,
      l = (f(-1) - f(-6)) / 5;
    zl = Math.max(zl, Math.abs(Math.atan(p) - Math.atan(l)) * 57.3);
  }
ok(zl < 12, `hřbet v místě přistání je zaoblený: zlom svahu na 12 m nejvýš ${zl.toFixed(1)}°`);
/* 3. jemné vlny: celé u nohou, žádné tam, kde by na vlnu nezbyly dvě rozteče mřížky */
let r1 = 0,
  r2 = 0;
for (let k = 0; k < 400; k++) {
  const x = k * 0.37,
    y = k * 0.91;
  r1 = Math.max(r1, Math.abs(fbmK(x, y, 5, 4, 100) - fbm(x, y, 5, 4)));
  r2 = Math.max(r2, Math.abs(fbmK(x, y, 5, 4, 2)));
}
ok(r1 < 1e-9 && r2 === 0, 'jemné vlny: hustá mřížka celé, řídká žádné');
/* katalog má u všech planet geometrické albedo podle NASA (NSSDCA Planetary Fact Sheets, staženo 26. 12. 2026); do té doby u Merkuru
   a Venuše Bondovo, a zem Merkuru proto vycházela 4,5× tmavší než měsíční. Podle albeda se počítá jas půdy i jas planet na obloze */
const ALB = {
  mercury: 0.142,
  venus: 0.689,
  earth: 0.434,
  moon: 0.12,
  mars: 0.17,
  jupiter: 0.538,
  saturn: 0.499,
  uranus: 0.488,
};
Object.assign(ALB, { neptune: 0.442, pluto: 0.52 });
const spatne = JSON.parse(fs.readFileSync(new URL('../../src/data/cat.json', import.meta.url), 'utf8')).bodies.filter(
  (b) => ALB[b.id] && Math.abs(b.albedo - ALB[b.id]) > 0.002
);
ok(!spatne.length, 'albedo planet v katalogu podle NASA' + spatne.map((b) => ` ${b.id} ${b.albedo}`).join(','));
/* 4. hotová síť: konečné výšky, sousední prstence bez skoků nad 70° */
for (const [jm, T, R] of [
  ['Měsíc', KR.regolit, 1737.4],
  ['Merkur', KR.merkur, 2439.7],
  ['Pluto', KR.pluto, 1188.3],
  ['Mars', KR.mars, 3389.5],
]) {
  const t = buildTeren({ T, R, seed: 321, map: null, lat: 10, lon: 20, col: [0.5, 0.5, 0.5], id: 'x', eye: 1.7 }),
    p = t.geo.attributes.position.array,
    ix = t.geo.index.array;
  let nan = 0,
    st = 0;
  for (const v of p) if (!Number.isFinite(v)) nan++;
  for (let k = 0; k < ix.length; k += 3) {
    const a = ix[k] * 3,
      b = ix[k + 1] * 3,
      d = Math.hypot(p[a] - p[b], p[a + 2] - p[b + 2]);
    if (d < 3000) st = Math.max(st, Math.atan2(Math.abs(p[a + 1] - p[b + 1]), d) * 57.3);
  }
  ok(
    !nan && st < 70,
    `${jm}: ${(ix.length / 3).toLocaleString('cs-CZ')} trojúhelníků, nejprudší hrana ${st.toFixed(0)}°`
  );
}
/* 5. u členitého břehu: ulice města srovnané, na venkově bloky skal jen u stěny (25. 12. 2026: dlažba v Honolulu stála svisle, až 86°) */
const svah = (d0, clen, seed, urb) => {
  const RZ = 6371000,
    la0 = 0.37,
    lat = (la0 * 180) / Math.PI,
    breh = createBreh({ vzd: (la) => (la - la0) * RZ + d0, smer: [0, 1], clen, lat, lon: 20, seed, kg: 3 }),
    mesto = mestoKruh(seed, urb, [0, 0], breh);
  breh.dovnitr = () => [0, 1];
  const t = buildTeren({
      T: KR.zeme,
      R: 6371,
      seed,
      map: null,
      lat,
      lon: 20,
      col: [0.4, 0.45, 0.3],
      id: 'earth',
      eye: 1.7,
      breh,
      mesto,
    }),
    p = t.geo.attributes.position.array,
    ix = t.geo.index.array;
  let mx = 0;
  for (let k = 0; k < ix.length; k++) {
    const a = ix[k] * 3,
      b = ix[k % 3 === 2 ? k - 2 : k + 1] * 3,
      x = (p[a] + p[b]) / 2,
      z = (p[a + 2] + p[b + 2]) / 2,
      l = Math.hypot(p[a] - p[b], p[a + 2] - p[b + 2]);
    if (Math.hypot(x, z) > 1200 || l < 0.6 || (mesto && mestoDc(mesto, x, z) > 0.93)) continue;
    if (breh.s(x, -z, la0 - z / RZ, 0) > 160) mx = Math.max(mx, Math.atan2(Math.abs(p[a + 1] - p[b + 1]), l) * 57.3);
  }
  return mx;
};
let sm = 0,
  sv = 0;
for (const [d, c, s] of [
  [300, 0.9, 11],
  [900, 0.9, 222],
  [2500, 0.6, 3333],
])
  ((sm = Math.max(sm, svah(d, c, s, 0.65))), (sv = Math.max(sv, svah(d, c, s, 0.2))));
ok(sm < 14, `město u členitého břehu: nejprudší ulice ${sm.toFixed(0)}°`);
ok(sv < 50, `venkov u členitého břehu dál než 160 m od vody: nejprudší svah ${sv.toFixed(0)}°`);
console.log(bad ? `CHYBY: ${bad} z ${n}` : `bez chyb, ${n} kontrol`);
process.exit(bad ? 1 : 0);
