// Rychlá náhledovna 2D ilustrací příběhů (3.2): vykreslí scénu bez aplikace a bez WebGL, čas je řízený – jeden snímek za zlomek
// sekundy místo minuty. node tools/test/scena2d.mjs <složka> '<JSON kroků>'
// krok = [jméno, scéna, [[fáze, po kolika s další], …], "ŠÍŘKAxVÝŠKA"?]; scéna = rady | folie | namesti | cukr | dotek | ruka | stin | rod | kuze | pocatek | strom | okno | rok | pec | pole | hvezda | mracno | kolobeh | stari
// Příklad: ["zlato","namesti",[["zlato",4]]]; fáze „klik:x,y“ klepne do scény (podíl šířky a výšky okna).
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import { build } from 'esbuild';
import http from 'http';
import fs from 'fs';
import path from 'path';
const [out = '/tmp/scena2d', kj = '[]'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const vstup = `
import { kit } from './src/render/pribehy/bunka_kresba.js';
import { createRady } from './src/render/pribehy/atom_mikro.js';
import { createFolie } from './src/render/pribehy/atom_folie.js';
import { createNamesti } from './src/render/pribehy/atom_namesti.js';
import { createCukr, createDotek } from './src/render/pribehy/atom_dotek.js';
import { createRuka } from './src/render/pribehy/atom_ruka.js';
import { createStinohra } from './src/ui/pribehy/stinohra.js';
import { obrStav } from './src/render/pribehy/obrazky.js';
import { createCesta } from './src/render/pribehy/bunka_cesta.js';
import { createKuze } from './src/render/pribehy/kuze_scena.js';
import { createPocatek } from './src/render/pribehy/pocatek_scena.js';
import { createStrom } from './src/render/pribehy/strom_zivota.js';
import { createOkno } from './src/render/pribehy/slza_okno.js';
import { createRok } from './src/render/pribehy/slza_rok.js';
import { createPec } from './src/render/pribehy/slza_pec.js';
import { createPole } from './src/render/pribehy/slza_pole.js';
import { createHvezda } from './src/render/pribehy/slza_hvezda.js';
import { createMracno } from './src/render/pribehy/slza_mracno.js';
import { createKolobeh } from './src/render/pribehy/slza_kolobeh.js';
import { createStari } from './src/render/pribehy/slza_stari.js';
import { createOknoNoc } from './src/render/pribehy/neu_okno.js';
import { createZemeRez } from './src/render/pribehy/neu_zeme.js';
import { createNadrz } from './src/render/pribehy/neu_nadrz.js';
import { createSnimekScena } from './src/render/pribehy/neu_snimek.js';
import { createDeska } from './src/render/pribehy/neu_deska.js';
import { createKoule } from './src/render/pribehy/neu_koule.js';
import { createJaro } from './src/render/pribehy/jaro_scena.js';
import { createSvit } from './src/render/pribehy/svit_okno.js';
import { createOknoAtom } from './src/render/pribehy/atom_okno.js';
window.Q = { kit, obrStav, createStinohra, S: { rady: createRady, folie: createFolie, namesti: createNamesti, cukr: createCukr, dotek: createDotek, ruka: createRuka, rod: createCesta, kuze: createKuze, pocatek: createPocatek, strom: createStrom, okno: createOkno, rok: createRok, pec: createPec, pole: createPole, hvezda: createHvezda, mracno: createMracno, kolobeh: createKolobeh, stari: createStari, noc: createOknoNoc, zemer: createZemeRez, nadrz: createNadrz, snimek: createSnimekScena, deska: createDeska, koule: createKoule, jaro: createJaro, svit: createSvit, oknoa: createOknoAtom } };
`;
const r = await build({
  stdin: { contents: vstup, resolveDir: process.cwd() },
  bundle: true,
  write: false,
  format: 'iife',
  loader: { '.json': 'json' },
  logLevel: 'error',
});
const js = r.outputFiles[0].text;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#000;overflow:hidden;font-family:system-ui}@font-face{font-family:"S200 Titul";font-weight:300 500;src:url(/fonts/fraunces-420.woff2)}@font-face{font-family:"S200 Titul";font-weight:600 800;src:url(/fonts/fraunces-650.woff2)}@font-face{font-family:"S200 Titul";font-style:italic;font-weight:300 500;src:url(/fonts/fraunces-420i.woff2)}@font-face{font-family:"S200 Ikony";src:url(/fonts/ikony.woff2);unicode-range:U+2600-27FF,U+E000-E0FF,U+1F000-1FFFF}#c{position:fixed;inset:0;width:100vw;height:100vh}.kino{position:fixed;left:0;right:0;height:9vh;background:#000;z-index:90}</style><canvas id="c"></canvas><div class="kino" style="top:0"></div><div class="kino" style="bottom:0"></div><script>const PN=performance.now.bind(performance);let T=100000;performance.now=()=>T;window.cas=(v)=>{T+=v};</script><script src="/b.js"></script>`;
const srv = http
  .createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/') return (s.writeHead(200, { 'content-type': 'text/html' }), s.end(html));
    if (u === '/b.js') return (s.writeHead(200, { 'content-type': 'text/javascript' }), s.end(js));
    fs.readFile(path.join('dist', u), (e, d) =>
      e
        ? (s.writeHead(404), s.end())
        : (s.writeHead(200, { 'content-type': u.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }),
          s.end(d))
    );
  })
  .listen(0);
const b = await chromium.launch({
  args: process.env.GL
    ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    : ['--disable-gpu'],
});
const p = await b.newPage();
const er = [];
p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message + (e.stack || '').split('\n').slice(1, 3).join(' ')));
p.on('console', (m) => m.type() === 'error' && er.push(m.text().slice(0, 300)));
for (const [jm, sc, faze, okno = '1280x720'] of JSON.parse(kj)) {
  const [w, h] = okno.split('x').map(Number);
  await p.setViewportSize({ width: w, height: h });
  await p.goto(`http://localhost:${srv.address().port}/`);
  await p.waitForFunction(() => window.Q);
  await p.evaluate(() =>
    Promise.all(
      ['650 20px "S200 Titul"', '420 20px "S200 Titul"', 'italic 420 20px "S200 Titul"'].map((f) =>
        document.fonts.load(f, 'Příběh')
      )
    )
  );
  const chybi = await p.evaluate(
    async ([sc, faze, w, h]) => {
      const c = document.querySelector('#c'),
        g = c.getContext('2d'),
        spi = (ms) => new Promise((ok) => setTimeout(ok, ms));
      c.width = w;
      c.height = h;
      const pockej = async () => {
        for (let i = 0; i < 200 && Q.obrStav().some((o) => !o.ok && !o.chyba); i++) await spi(25);
      };
      if (sc === 'stin') {
        const gr = g.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.6);
        [
          [0, '#ffe9a8'],
          [0.4, '#ffc552'],
          [1, '#e8791f'],
        ].forEach(([u, b]) => gr.addColorStop(u, b));
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        const raf = window.requestAnimationFrame;
        let fce = null;
        window.requestAnimationFrame = (f) => ((fce = f), 1);
        const O = Q.createStinohra();
        O.prvek.style.transition = 'none';
        O.nacti();
        await pockej();
        O.ukaz(faze[0][0], false);
        cas(faze[0][1] * 1000);
        for (let i = 0; i < 2; i++) (cas(60), fce && fce(performance.now()));
        window.requestAnimationFrame = raf;
      } else {
        const R = { W: w, H: h },
          K = Q.kit(g, R),
          s = Q.S[sc](K);
        await pockej();
        const t0 = performance.now();
        let tf = t0,
          f = '';
        const kresli = () => {
          g.save();
          g.globalAlpha = 1;
          sc === 'ruka'
            ? ((g.fillStyle = '#10141f'),
              g.fillRect(0, 0, w, h),
              s.kresli(g, performance.now(), w * 0.3, h * 0.68, Math.min(w, h) * 0.32))
            : s.draw((performance.now() - t0) / 1000, f, (performance.now() - tf) / 1000);
          g.restore();
        };
        for (const [x, dt] of faze) {
          if (x.startsWith('klik:')) {
            const [a, b] = x.slice(5).split(',').map(Number);
            s.klik({ clientX: a * w, clientY: b * h });
          } else if (sc === 'ruka') (s.zapni(true), s.hvezdy(x === 'hvezdy'));
          else ((f = x), (tf = performance.now()), s.faze && s.faze(x, false));
          for (let i = 0; i < dt * 30; i++) {
            cas(1000 / 30);
            if (i > dt * 30 - 40 || i % 6 === 0) kresli();
          }
          await pockej();
          kresli();
          await spi(120); /* dekódování právě načtených obrázků */
          kresli();
        }
      }
      return Q.obrStav()
        .filter((o) => !o.ok)
        .map((o) => o.jm);
    },
    [sc, faze, w, h]
  );
  await p.screenshot({ path: `${out}/${jm}.jpg`, type: 'jpeg', quality: 90 });
  console.log(jm, chybi.length ? 'CHYBÍ OBRÁZKY ' + chybi.join(' ') : 'ok');
}
console.log(er.length ? er.join('\n') : 'konzole čistá');
await b.close();
srv.close();
