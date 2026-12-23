// Kontrola shody dat, textů a výpočtů (verze 1.2). Hlídá chyby, které našlo nezávislé review:
// hustota obrů, rozměry měsíců Pluta, výstřednost v textu × v dráze, průlet Apophisu 2029.
// Spuštění: npm run test:fakta
import { B, idx, par, period, SUN, local, EARTH, AU, updateAll, P } from '../../src/core/sim.js';
import { factsOf } from '../../src/data/facts.js';
import { zajimavosti, skok, DETI } from '../../src/data/zajimavosti.js';
import { slozeniOf } from '../../src/data/slozeni.js';
import { kde } from '../../src/data/cesky.js';
import { dlazdice } from '../../src/ui/karta_deti.js';
import { velikostVeta } from '../../src/data/velikosti.js';
import { solarDay, obliquity } from '../../src/core/misto.js';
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
console.log(bad ? `\n${bad} chyb` : `\nbez chyb (${B.length} těles)`);
process.exit(bad ? 1 : 0);
