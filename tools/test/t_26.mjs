// Zkouška verze 2.6: zvětšení kotoučů „jako okno“ (Měsíc z Prahy ×4,3 při poli 68°, ×1 při 18° a „skutečné“), návrat na
// skutečnou velikost u zatmění Slunce (2. 8. 2027, Luxor), přistání a vzlet za čas T_DOWN a T_UP z prechod.js, plynulý nárůst zvětšení při přistání.
// Použití: node tools/test/t_26.mjs [složka pro snímky]
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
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
const out = process.argv[2] || '/tmp/t_26';
fs.mkdirSync(out, { recursive: true });
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) bad++;
  console.log(`  ${c ? 'ok  ' : 'FAIL'} ${m}`);
};
/* snímek bez hlášky a jen výřez kolem středu (tam je sledované těleso) */
const snap = async (jm) => {
  await page.evaluate(() => {
    const t = document.getElementById('toast');
    if (t) t.style.visibility = 'hidden';
  });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(out, jm),
    type: 'jpeg',
    quality: 85,
    clip: { x: 350, y: 170, width: 300, height: 300 },
  });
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

console.log('== Měsíc z Prahy (úplněk 2026-12-24, noc)');
/* přímé přistání do Prahy s pohledem na Měsíc */
await page.evaluate(() => {
  const { S, sim, povrch } = window.S200;
  S.paused = true;
  S.jd = 2461399.45; /* 2026-12-24 22:48 UT */
  sim.updateAll(S.jd);
  const e = sim.idx.get('earth');
  S.flyTo(e);
});
await page.waitForFunction(() => !window.S200.S.flying(), null, { timeout: 60000 });
await page.evaluate(() => {
  const { S, sim, povrch } = window.S200;
  povrch.enter(sim.idx.get('earth'), 50.09, 14.42, { track: sim.idx.get('moon') });
});
await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 60000 });
await page.waitForTimeout(2500);
const m = await page.evaluate(() => {
  const { S, sim } = window.S200,
    j = sim.idx.get('moon'),
    r = S.R[j];
  return { k: S.disk.k, K: S.disk.K, g: S.disk.g, w: S.disk.w, dm: r.dm, pr: r.pr, fov: S.fov(), el: S.surfDir(j).el };
});
console.log('   ', JSON.stringify(m));
ok(m.el > 0.3, `Měsíc nad obzorem (${((m.el * 180) / Math.PI).toFixed(0)}°)`);
ok(
  Math.abs(m.K - Math.tan((m.fov * Math.PI) / 360) / Math.tan((9 * Math.PI) / 180)) < 0.01,
  `K = tan(fov/2)/tan 9° (${m.K.toFixed(2)} při ${m.fov.toFixed(0)}°)`
);
ok(m.k > 4 && m.k < 4.6 && Math.abs(m.dm - m.k) < 0.15, `Měsíc zvětšený ×${m.dm.toFixed(2)} (k ${m.k.toFixed(2)})`);
await snap('mesic_zvetseny.jpg');
await page.evaluate(() => {
  window.S200.S.realDisc = true;
  window.S200.S.wake();
});
await page.waitForTimeout(800);
const m2 = await page.evaluate(() => ({
  k: window.S200.S.disk.k,
  dm: window.S200.S.R[window.S200.sim.idx.get('moon')].dm,
}));
ok(m2.k === 1 && m2.dm === 1, 'klik „skutečná velikost“ → ×1');
await snap('mesic_skutecny.jpg');
await page.evaluate(() => {
  window.S200.S.realDisc = false;
  window.S200.S.zoom(18 / window.S200.S.fov());
});
/* zorné pole dojíždí plynule: počkat, až dojede, ne pevný čas (na zatíženém stroji byl po 1,5 s teprve na 22°) */
await page.waitForFunction(() => window.S200.S.fov() < 19.2, null, { timeout: 30000 }).catch(() => {});
await page.waitForTimeout(300);
const m3 = await page.evaluate(() => ({ k: window.S200.S.disk.k, fov: window.S200.S.fov() }));
ok(m3.k < 1.15, `přiblížení na ${m3.fov.toFixed(0)}° → ×${m3.k.toFixed(2)} (dalekohled = skutečnost)`);

console.log('== zatmění Slunce 2. 8. 2027, Luxor: kotouče skutečné');
await page.evaluate(() => {
  const { S, sim, povrch } = window.S200;
  S.jd = 2461619.9175; /* 2027-08-02 10:01 UT, maximum v Luxoru */
  sim.updateAll(S.jd);
  povrch.exit({ now: true });
});
await page.waitForTimeout(500);
await page.evaluate(() => {
  const { sim, povrch } = window.S200;
  povrch.enter(sim.idx.get('earth'), 25.7, 32.65, { track: sim.idx.get('sun') });
});
await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 60000 });
await page.evaluate(() => window.S200.S.zoom(68 / window.S200.S.fov()));
await page.waitForFunction(() => Math.abs(window.S200.S.fov() - 68) < 1, null, { timeout: 30000 }).catch(() => {});
await page.waitForTimeout(1500);
const z = await page.evaluate(() => ({ k: window.S200.S.disk.k, g: window.S200.S.disk.g, K: window.S200.S.disk.K }));
ok(z.g < 0.01 && z.k < 1.01, `při zatmění ×${z.k.toFixed(2)} (K by bylo ${z.K.toFixed(2)}, útlum ${z.g.toFixed(3)})`);
await snap('zatmeni_luxor.jpg');
/* o 8 h později je Měsíc ~4° od Slunce → zvětšení se vrací */
await page.evaluate(() => {
  const { S, sim } = window.S200;
  S.jd += 8 / 24;
  sim.updateAll(S.jd);
  S.wake();
});
await page.waitForTimeout(1200);
const z2 = await page.evaluate(() => ({ k: window.S200.S.disk.k, g: window.S200.S.disk.g }));
await snap('po_zatmeni_8h.jpg');
ok(z2.k > 1.5, `8 h po zatmění se zvětšení vrací (×${z2.k.toFixed(2)}, útlum ${z2.g.toFixed(2)})`);

/* čas přechodu je v prechod.js (od 3.0 trvá přistání 4 s); skutečný čas se protáhne nejvýš o pár nejpomalejších snímků */
const PRECHOD = fs.readFileSync(new URL('../../src/ui/prechod.js', import.meta.url), 'utf8'),
  T_DOWN = +PRECHOD.match(/T_DOWN = ([\d.]+)/)[1],
  T_UP = +PRECHOD.match(/T_UP = ([\d.]+)/)[1];
console.log(`== přistání ${T_DOWN} s a vzlet ${T_UP} s, zvětšení roste plynule`);
await page.evaluate(() => {
  const { S, sim, povrch } = window.S200;
  povrch.exit({ now: true });
  S.jd = 2461399.45;
  sim.updateAll(S.jd);
  const i = sim.idx.get('moon');
  S.krajina.prep(i);
  S.flyTo(i);
});
await page.waitForFunction(() => !window.S200.S.surf && !window.S200.S.flying(), null, { timeout: 60000 });
await page.evaluate(() => window.S200.povrch.pick(window.S200.sim.idx.get('moon')));
await page.waitForFunction(() => (window.S200.povrch.pickState() || {}).phase === 'vyber', null, { timeout: 30000 });
await page.evaluate(() => {
  const { S, povrch } = window.S200;
  window.__k = [];
  window.__t0 = performance.now();
  const f = () => {
    window.__k.push([performance.now() - window.__t0, S.disk.k, S.trans ? 1 : 0, S.surf ? 1 : 0]);
    if (performance.now() - window.__t0 < 9000) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  povrch.land();
});
await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 30000 });
const tl = await page.evaluate((T) => {
  const k = window.__k,
    t1 = k.find((x) => x[3] && !x[2]);
  let skok = 0,
    snimek = 0,
    mono = true;
  for (let i = 1; i < k.length; i++) {
    /* nárůst se měří proti uplynulému času: křivka diskRamp má největší strmost 1,67 celého nárůstu za dobu přistání, takže dlouhý snímek
       smí udělat větší krok. skok = kolikrát byl krok větší, než dovolí křivka (1 = přesně po ní) */
    const smi = (k[k.length - 1][1] - 1) * 1.67 * Math.min(1, (k[i][0] - k[i - 1][0]) / 1000 / T) + 0.1;
    skok = Math.max(skok, (k[i][1] - k[i - 1][1]) / smi);
    snimek = Math.max(snimek, (k[i][0] - k[i - 1][0]) / 1000);
    if (k[i][1] < k[i - 1][1] - 1e-6) mono = false;
  }
  return {
    trvani: (t1 ? t1[0] : 0) / 1000,
    skok,
    snimek,
    mono,
    kKonec: k[k.length - 1][1],
    n: k.length,
    rada: k.slice(0, 40).map((x) => [Math.round(x[0]), +x[1].toFixed(2), x[2], x[3]]),
  };
}, T_DOWN);
ok(
  tl.trvani > T_DOWN * 0.9 && tl.trvani < T_DOWN * 1.05 + 3 * tl.snimek,
  `přistání ${tl.trvani.toFixed(1)} s (cíl ${T_DOWN} s, nejpomalejší snímek ${tl.snimek.toFixed(2)} s)`
);
ok(
  tl.mono && tl.skok < 1.5,
  `zvětšení roste plynule a jen nahoru (největší krok ${tl.skok.toFixed(2)}× proti křivce přechodu, konec ×${tl.kKonec.toFixed(2)})`
);
await page.evaluate(() => {
  const { S, povrch } = window.S200;
  window.__t0 = performance.now();
  povrch.exit();
});
await page.waitForFunction(() => !window.S200.S.surf && !window.S200.S.trans, null, { timeout: 30000 });
const tu = await page.evaluate(() => (performance.now() - window.__t0) / 1000);
const kv = await page.evaluate(() => window.S200.S.disk.k);
ok(tu > T_UP * 0.85 && tu < T_UP * 1.05 + 3 * tl.snimek, `vzlet ${tu.toFixed(1)} s (cíl ${T_UP} s)`);
ok(kv < 1.01, `ve vesmíru bez zvětšení (×${kv.toFixed(2)})`);

ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
await browser.close();
srv.close();
console.log(`\n${n - bad}/${n} v pořádku`);
process.exit(bad ? 1 : 0);
