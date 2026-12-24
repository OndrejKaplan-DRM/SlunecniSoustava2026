// Kontrola shody dat, textů a výpočtů (verze 1.2). Hlídá chyby, které našlo nezávislé review:
// hustota obrů, rozměry měsíců Pluta, výstřednost v textu × v dráze, průlet Apophisu 2029.
// Spuštění: npm run test:fakta
import { B, idx, par, period, SUN, MOON, local, EARTH, AU, updateAll, P, basis, objem } from '../../src/core/sim.js';
import { factsOf } from '../../src/data/facts.js';
import { zajimavosti, skok, DETI } from '../../src/data/zajimavosti.js';
import { slozeniOf } from '../../src/data/slozeni.js';
import { kde } from '../../src/data/cesky.js';
import { dlazdice } from '../../src/ui/karta_deti.js';
import { velikostVeta } from '../../src/data/velikosti.js';
import { solarDay, obliquity } from '../../src/core/misto.js';
import { prstenceGeo, prstencePas } from '../../src/render/prstence.js';
import UKAZY from '../../src/data/udalosti.json';
import { skyDir, psiKlic, PSI } from '../../src/render/atmo.js';
import { ATM } from '../../src/data/krajiny.js';
import OBLOHA from '../krajina/obloha/reference.json';
import OBJEKTY from '../../src/data/obloha.json';
import { readFileSync, readdirSync } from 'node:fs';
let bad = 0;
const ok = (c, m) => (c ? console.log('  ok  ', m) : (bad++, console.log('  CHYBA', m)));
const b = (id) => B[idx.get(id)];
const rho = (id) => {
  const t = factsOf(b(id), { moons: 0, sunAU: 5 }).find((x) => /hustota/.test(x));
  return t ? parseFloat(t.match(/hustota ([\d,]+)/)[1].replace(',', '.')) : NaN;
};
for (const [id, v] of [
  ['saturn', 0.69],
  ['jupiter', 1.33],
  ['uranus', 1.27],
  ['neptune', 1.64],
])
  ok(Math.abs(rho(id) - v) < 0.015, `hustota ${id} ${rho(id)} (má být ${v})`);
for (const [id, max] of [
  ['nix', 25],
  ['hydra', 26],
  ['kerberos', 10],
  ['styx', 9],
])
  ok(b(id).R < max && b(id).abc, `${id}: střední poloměr ${b(id).R} km, poloosy ${b(id).abc}`);
for (const x of B.filter((x) => x.orbit.kind === 'kep' && x.orbit.e > 1.05)) {
  const m = (x.adult || '').match(/Výstřednost dráhy ([\d,]+)/);
  if (m)
    ok(
      Math.abs(parseFloat(m[1].replace(',', '.')) - x.orbit.e) < 0.006,
      `${x.id}: výstřednost v textu ${m[1]} × v dráze ${x.orbit.e}`
    );
}
ok(B.filter((x) => x.type === 'interstellar').length === 3, 'mezihvězdná tělesa: 3');
const JD0 = 2462240.40694,
  ia = idx.get('apophis');
let best = [1e99, 0];
for (let t = -0.2; t <= 0.2; t += 0.0005) {
  updateAll(JD0 + t);
  const d = Math.hypot(P[ia * 3] - P[EARTH * 3], P[ia * 3 + 1] - P[EARTH * 3 + 1], P[ia * 3 + 2] - P[EARTH * 3 + 2]);
  if (d < best[0]) best = [d, t];
}
ok(
  Math.abs(best[0] - 38012) < 1500 && Math.abs(best[1]) < 0.01,
  `Apophis 13. 4. 2029: nejblíž ${best[0].toFixed(0)} km od středu Země, ${(best[1] * 1440).toFixed(1)} min od 21:46 UT`
);
/* 3.2: zajímavosti po přistání. Texty všech těles pro dospělé i děti bez kostrbatých tvarů a chyb, které v nich bývaly. */
{
  const spatne =
      /undefined|NaN|na tělese (?!ʻOumuamua)|jsou teď (?:[5-9]|\d\d)|\d,0(?!\d)|[₂₃₄]|Na nejvíc|null|\(\)| {2}/,
    vady = [];
  let n = 0;
  for (const x of B) {
    if (x.id === 'sun') continue;
    if (/[()]/.test(kde(x))) vady.push(`${x.id}: ${kde(x)}`);
    for (const kid of [false, true])
      for (const lat of [0, 50, -80]) {
        const z = zajimavosti({
          id: x.id,
          cs: x.cs,
          kde: kde(x),
          kid,
          R: x.R,
          g: x.g || 0,
          vesc: x.vesc || 0,
          atm: slozeniOf(x).atm,
          vzduch: false,
          sunDeg: 0.533 / 5.2,
          sunE: 1 / 27,
          sunRange: [45.7, 55.5],
          sunEl: 30,
          opaque: false,
          podil: 0,
          lat,
          relH: 0,
          parent: { cs: 'Jupiter', deg: 12.3, el: 20, sync: true },
          moons: Array.from({ length: Math.round(Math.abs(lat) / 10) }, (_, i) => ({ cs: 'Io', deg: 0.2, el: 10 + i })),
        });
        for (const t of [z.nadpis, z.sun, ...z.top, ...z.udaje.map((u) => u.join(' '))]) {
          n++;
          if (spatne.test(t)) vady.push(`${x.id}${kid ? ' (děti)' : ''}: ${t}`);
        }
      }
  }
  ok(
    !vady.length,
    `zajímavosti po přistání: ${n} vět bez chyb${vady.length ? ' – ' + vady.slice(0, 6).join(' | ') : ''}`
  );
  /* 3.2: prstence na obloze Saturnu – výšky oblouku proti přímému výpočtu na kouli a texty pro všechny případy */
  {
    const R = b('saturn').R,
      D = Math.PI / 180,
      vyska = (km, fi) => {
        const r = km / R,
          y = r * Math.cos(fi) - 1;
        return Math.atan2(y, Math.sqrt((r - Math.cos(fi)) ** 2 + Math.sin(fi) ** 2 - y * y)) / D;
      },
      geo = (lat, B0) =>
        prstenceGeo(
          'saturn',
          R,
          [0, 0, 1],
          [0, Math.cos(lat * D), Math.sin(lat * D)],
          [0, Math.cos((90 + lat - B0) * D), Math.sin((90 + lat - B0) * D)]
        );
    for (const lat of [-20, 35]) {
      const p = prstencePas(geo(lat, -8)),
        lo = vyska(74510 + 1200, Math.abs(lat) * D),
        hi = vyska(136800, Math.abs(lat) * D);
      ok(
        Math.abs(p.od - lo) < 3.5 && Math.abs(p.do - hi) < 1,
        `prstence na obloze Saturnu ve šířce ${lat}°: ${p.od}–${p.do}° (výpočet na kouli ${lo.toFixed(1)}–${hi.toFixed(1)}°)`
      );
    }
    ok(prstencePas(geo(-70, -8)) === null, 'prstence jsou za 70. stupněm šířky pod obzorem');
    ok(
      geo(-20, -8).lic === 1 && geo(20, -8).lic === 0,
      'osvětlenou stranu prstenců vidí jen polokoule, na které je léto'
    );
    const zle = [];
    for (const lat of [-70, -20, 0.5, 20])
      for (const sunEl of [40, -30])
        for (const kid of [false, true])
          for (const slunce of [1, 0.04]) {
            const g = geo(lat, -8),
              x = b('saturn'),
              z = zajimavosti({
                id: 'saturn',
                cs: x.cs,
                kde: kde(x),
                kid,
                R: x.R,
                g: x.g,
                vesc: x.vesc,
                atm: slozeniOf(x).atm,
                vzduch: true,
                sunDeg: 0.056,
                sunE: 1 / 91,
                sunRange: [12, 18],
                sunEl,
                podil: 0,
                lat,
                relH: 0,
                moons: [],
                prst: { pas: prstencePas(g), lic: g.lic, B: g.B, uplnku: 93.4, slunce },
              });
            const t = z.top.join(' ');
            if (!/prstenc/i.test(t) || spatne.test(t)) zle.push(`${lat}/${sunEl}: ${t}`);
          }
    ok(
      !zle.length,
      `věty o prstencích Saturnu ve všech případech${zle.length ? ': ' + zle.slice(0, 3).join(' | ') : ''}`
    );
  }
  const cisla = (t) => (t || '').replace(/\s/g, '').match(/[−+]?\d+(?:,\d+)?/g) || [];
  const cizi = Object.entries(DETI).filter(([id, d]) =>
    cisla(d.t).some((c) => !cisla(slozeniOf(b(id)).atm.teplota).includes(c))
  );
  ok(
    !cizi.length,
    `teploty pro děti souhlasí se složením (${Object.keys(DETI).length} těles)${cizi.map((c) => ' ' + c[0]).join('')}`
  );
  /* skok: vzorec proti výpočtu po krocích (Měsíc, Ceres, Phobos) */
  for (const id of ['moon', 'ceres', 'phobos']) {
    const R = b(id).R * 1000,
      g = b(id).g,
      s = skok(g, R);
    let r = R,
      v = Math.sqrt(9.80665),
      t = 0,
      h = 0;
    const dt = 1e-3;
    do {
      const a0 = (-g * R * R) / (r * r);
      r += v * dt + (a0 * dt * dt) / 2;
      v += ((a0 - (g * R * R) / (r * r)) * dt) / 2;
      t += dt;
      h = Math.max(h, r - R);
    } while (r > R);
    ok(
      Math.abs(s.h / h - 1) < 0.002 && Math.abs(s.t / t - 1) < 0.002,
      `skok ${id}: ${s.h.toFixed(1)} m a ${s.t.toFixed(1)} s (po krocích ${h.toFixed(1)} m a ${t.toFixed(1)} s)`
    );
  }
}
/* 3.2: dlaždice dětské karty všech těles z různých vzdáleností: počty se správným slovem a žádná nesmyslná čísla */
{
  const vady = [],
    cislo = (t) => +t.replace(/\s/g, '').replace(',', '.');
  let n = 0;
  for (const x of B)
    for (const au of [0.0026, 0.4, 5, 82]) {
      const i = idx.get(x.id),
        slz = slozeniOf(x);
      const d = dlazdice({
        id: x.id,
        g: x.g,
        vesc: x.vesc,
        R: x.R,
        rok: par[i] === SUN && isFinite(period[i]) ? period[i] / 365.25 : null,
        km: au * AU,
        prumer: '1 km',
        den: i === SUN ? null : solarDay(i),
        sklon: obliquity(i, 2461398),
        vzduch: slz.atm.kid,
        nitro: slz.nitro && slz.nitro.kid,
        prstence: false,
      });
      for (const [, t] of [...d, ['', velikostVeta(x.R * 2)]]) {
        n++;
        if (/undefined|NaN|null|\d,0(?!\d)|Infinity/.test(t)) vady.push(`${x.id}: ${t}`);
        for (const m of t.matchAll(
          /(\d[\d\s]*(?:,\d+)?)\u00a0(hodinu|hodiny|hodin|den|dny|dní|dne|rok|roky|let|roku|minutu|minuty|minut|sekundu|sekundy|sekund|pozemsk[a-zýéáíúů]+ [a-z]+)(?![a-zěščřžýáíé])/g
        )) {
          const v = cislo(m[1]),
            slovo = m[2].split(' ').pop(),
            tvary = !Number.isInteger(v)
              ? ['hodiny', 'dne', 'roku', 'minuty', 'sekundy']
              : v === 1
                ? ['hodinu', 'den', 'rok', 'minutu', 'sekundu']
                : v > 1 && v < 5
                  ? ['hodiny', 'dny', 'roky', 'minuty', 'sekundy']
                  : ['hodin', 'dní', 'let', 'minut', 'sekund'];
          if (!tvary.includes(slovo)) vady.push(`${x.id}: ${m[0]}`);
        }
      }
    }
  ok(!vady.length, `dětské karty: ${n} vět bez chyb${vady.length ? ' – ' + vady.slice(0, 6).join(' | ') : ''}`);
}
const ids = new Set();
for (const x of B) if (ids.has(x.id) || !ids.add(x.id) || !x.cs || !(x.R > 0)) ok(false, `katalog: ${x.id}`);
/* karty úkazů (3.2): čísla po česku, čas vždy s hodinou, nic „právě teď“; a co karta o zatmění Slunce tvrdí, to dnešní model
   opravdu dává (do 3.2 karty psaly, že je pás modelu posunutý o 100 km – to platilo jen do verze 2.0) */
{
  const vada = UKAZY.filter((u) =>
    ['cas', 'text', 'perlicka', 'deti', 'shoda'].some((k) => /\d\.\d|(^|\s):\d|právě teď/.test(u[k] || ''))
  );
  ok(!vada.length, `karty úkazů: ${UKAZY.length} textů bez desetinné tečky a času bez hodiny ${vada.map((u) => u.id)}`);
  const m9 = new Array(9),
    RE = 6378.14,
    uhel = (a, b) =>
      Math.acos(Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...a) / Math.hypot(...b))),
    faze = (u, jd) => {
      updateAll(jd);
      basis(EARTH, jd, m9);
      const c = Math.cos((u.lat * Math.PI) / 180),
        l = (u.lon * Math.PI) / 180,
        v = [c * Math.cos(l), c * Math.sin(l), Math.sin((u.lat * Math.PI) / 180)],
        od = (i) =>
          [0, 1, 2].map(
            (k) => P[i * 3 + k] - P[EARTH * 3 + k] - RE * (v[0] * m9[k] + v[1] * m9[3 + k] + v[2] * m9[6 + k])
          ),
        s = od(SUN),
        mo = od(MOON),
        rs = Math.asin(696000 / Math.hypot(...s)),
        rm = Math.asin(1737.4 / Math.hypot(...mo));
      return (rs + rm - uhel(s, mo)) / (2 * rs);
    };
  for (const u of UKAZY.filter((u) => u.typ === 'slunce')) {
    let nej = 0;
    for (let k = -180; k <= 180; k++) nej = Math.max(nej, faze(u, u.jd + k / 2880));
    const uplne = /úplné od/.test(u.cas),
      proc = u.id === 's1999' ? 0.945 : 0.968;
    ok(
      uplne ? nej > 1 : Math.abs(nej - proc) < 0.004,
      `${u.id} ${u.misto}: model zakryje ${(nej * 100).toFixed(1)} % průměru, karta ${uplne ? 'úplné' : (proc * 100).toFixed(1) + ' %'}`
    );
  }
}
/* ikony v textech: co není ve vlastním písmu (tools/ikony/znaky.txt), nakreslí každý systém jinak nebo jako prázdný čtvereček;
   planetární značky, hvězdičky a nota jsou obyčejné znaky textu */
{
  const mame = new Set([...readFileSync('tools/ikony/znaky.txt', 'utf8').trim(), ...'✦★♪☉☽☿♀♂♃♄♆']),
    chybi = new Set();
  for (const slozka of ['src/data', 'src/data/pribehy', 'src/data/vypravy', 'src/ui', 'src/ui/pribehy'])
    for (const f of readdirSync(slozka).filter((f) => /\.js$/.test(f)))
      for (const m of readFileSync(`${slozka}/${f}`, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '')
        .matchAll(/[\u2300-\u23ff\u2600-\u27bf\u2b00-\u2bff\u{1f000}-\u{1faff}]/gu))
        if (!mame.has(m[0])) chybi.add(`${m[0]} (${f})`);
  ok(!chybi.size, `ikony v textech jsou ve vlastním písmu ${[...chybi].join(', ')}`);
}
/* obloha Země (3.2): barvy a jas proti spektrálnímu výpočtu (npm run obloha:spektrum); tabulka Ψ patří k dnešním parametrům */
{
  const a = ATM.earth,
    D = Math.PI / 180,
    lum = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  ok(
    psiKlic('earth') === JSON.stringify([a.bR, a.hR, a.bM, a.aM, a.hM, a.oz, a.top, PSI.NH, PSI.NE]),
    'obloha Země: psi.json je spočítaná z dnešních parametrů (jinak npm run obloha)'
  );
  let e = 0,
    n = 0,
    nej = [0, ''];
  OBLOHA.vysky.forEach((se, i) =>
    OBLOHA.smery.forEach(([az, el], j) => {
      const ref = OBLOHA.rgb[i * OBLOHA.smery.length + j],
        d = [Math.sin(az * D) * Math.cos(el * D), Math.cos(az * D) * Math.cos(el * D), Math.sin(el * D)],
        v = skyDir(a, 6371, 0.002, d, [0, Math.cos(se * D), Math.sin(se * D)]).L,
        m = 0.06 * lum(ref);
      for (let k = 0; k < 3; k++) {
        const q = Math.log((Math.max(0, v[k]) + m) / (Math.max(0, ref[k]) + m));
        e += q * q;
        n++;
        if (Math.abs(q) > nej[0]) nej = [Math.abs(q), `Slunce ${se}°, azimut ${az}°, výška ${el}°, kanál ${'RGB'[k]}`];
      }
    })
  );
  e = Math.sqrt(e / n);
  ok(
    e < 0.08,
    `obloha Země: ${n} hodnot proti spektrálnímu výpočtu, odchylka ${(e * 100).toFixed(1)} % (nejvíc ${(nej[0] * 100).toFixed(0)} %: ${nej[1]})`
  );
  /* stín Země a modrá hodina: místo proti zapadlému Slunci není černé a nadhlavník je modrý, ne růžový */
  const s = [0, Math.cos(3 * D), -Math.sin(3 * D)],
    stin = skyDir(a, 6371, 0.002, [0, -Math.cos(3 * D), Math.sin(3 * D)], s).L.slice(),
    z = skyDir(a, 6371, 0.002, [0, 0, 1], s).L;
  ok(
    lum(stin) > 0.4 * lum(z) && stin[2] > stin[0] * 1.5,
    `stín Země 3° po západu: ${(lum(stin) / lum(z)).toFixed(2)}× jas nadhlavníku, modrý`
  );
  ok(
    z[2] > 1.7 * z[1] && z[0] < 0.9 * z[1],
    `modrá hodina: nadhlavník R:G:B ${(z[0] / z[1]).toFixed(2)} : 1 : ${(z[2] / z[1]).toFixed(2)}`
  );
}
/* objemy proti NASA Planetary Fact Sheet (kolikrát víc než Země); samotný poloměr³ dělal u Saturnu 844 */
for (const [id, v] of [
  ['jupiter', 1321.3],
  ['saturn', 763.59],
  ['uranus', 63.08],
  ['neptune', 57.74],
  ['mars', 0.151],
  ['moon', 0.0203],
]) {
  const x = objem(idx.get(id)) / objem(EARTH);
  ok(Math.abs(x / v - 1) < 0.01, `objem ${id}: ${x.toPrecision(4)}× Země (NASA ${v})`);
}
/* soupis zdrojů objektů na obloze drží krok s daty (24. 12. v něm chybělo sedm změněných vzdáleností) */
{
  const md = readFileSync('zdroje/OBLOHA.md', 'utf8').split('\n'),
    chybi = OBJEKTY.objekty.filter((o) => {
      const r = md.find((l) => l.startsWith(`- **${o.cs}** (`)) || '';
      return !o.src.every((x) => r.includes(x.u) && r.includes(x.t));
    });
  ok(
    !chybi.length,
    `zdroje/OBLOHA.md má prameny všech ${OBJEKTY.objekty.length} objektů ${chybi.map((o) => o.cs).join(', ')}`
  );
}
console.log(bad ? `\n${bad} chyb` : `\nbez chyb (${B.length} těles)`);
process.exit(bad ? 1 : 0);
