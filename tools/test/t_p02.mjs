// Zkouška funkcí, které příběh P02 nechává v aplikaci (3.1): filtr Slunce „neutrina“ s přepínačem tří druhů (F-NEU-03,
// F-NEU-06) a průhledná Země na kartě Země (F-NEU-02). Klikání jako člověk (kontrola zásahu), snímky do složky.
// node tools/test/t_p02.mjs <složka>
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const out = process.argv[2] || '/tmp/t_p02';
fs.mkdirSync(out, { recursive: true });
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};
const srv = http
  .createServer((q, r) => {
    const f = path.join('dist', decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
    fs.readFile(f, (e, d) =>
      e
        ? (r.writeHead(404), r.end())
        : (r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }), r.end(d))
    );
  })
  .listen(0);
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) bad++;
  console.log((c ? '  ok    ' : '  CHYBA ') + m);
};
const b = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const er = [];
p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message));
p.on('console', (m) => m.type() === 'error' && er.push(m.text().slice(0, 400)));
await p.goto(`http://localhost:${srv.address().port}/`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.evaluate(() => document.querySelector('#sp-go').click());
await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await p.waitForTimeout(800);
/* kliknout na tlačítko karty jako člověk: musí být navrchu */
const klik = (sel) =>
  p.evaluate((sel) => {
    const e = document.querySelector(sel);
    if (!e) return 'chybí ' + sel;
    e.scrollIntoView({
      block: 'center',
    }); /* dolní řada karty (Přiblížit, Oddálit) je přilepená a zakryla by poslední řádky */
    const r = e.getBoundingClientRect(),
      h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!h || (h !== e && !e.contains(h))) return 'překryto: ' + (h ? h.id || h.className : '?');
    e.click();
    return 'ok';
  }, sel);
const cekej = (fn, ms = 60000) => p.waitForFunction(fn, null, { timeout: ms });
const snimek = (jm) => p.screenshot({ path: `${out}/${jm}.jpg`, type: 'jpeg', quality: 82, timeout: 180000 });
/* jas středu obrazu (Slunce nebo Země je v ohnisku uprostřed) */
const jasStred = (jm) =>
  p.evaluate(() => {
    const c = document.querySelector('#gl');
    window.S200.S.wake();
    return new Promise((res) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const g = document.createElement('canvas');
          g.width = 40;
          g.height = 40;
          const x = g.getContext('2d');
          x.drawImage(c, c.width / 2 - 20, c.height / 2 - 20, 40, 40, 0, 0, 40, 40);
          const d = x.getImageData(0, 0, 40, 40).data;
          let r = 0,
            gg = 0,
            bb = 0;
          for (let i = 0; i < d.length; i += 4) ((r += d[i]), (gg += d[i + 1]), (bb += d[i + 2]));
          const k = d.length / 4;
          res([r / k, gg / k, bb / k].map((v) => Math.round(v)));
        })
      )
    );
  });

/* ---- Slunce: filtr neutrina a tři druhy ---- */
await p.evaluate(() => {
  const S = window.S200.S,
    { SUN } = window.S200.sim;
  S.flyTo(SUN);
  S.select(SUN);
});
await cekej(() => !window.S200.S.flying() && document.querySelector('#card [data-a="sunf"]'));
await p.waitForTimeout(1500);
const bile = await jasStred();
for (let k = 0; k < 4; k++) {
  const r = await klik('#card [data-a="sunf"]');
  if (r !== 'ok') ok(false, 'filtr Slunce: ' + r);
  await p.waitForTimeout(400);
}
ok((await p.evaluate(() => window.S200.S.sunMode)) === 4, 'čtyři kliknutí na filtr = neutrina');
ok(
  await p.evaluate(() => /Filtr: neutrina/.test(document.querySelector('#card [data-a="sunf"]').textContent)),
  'tlačítko filtru píše „neutrina“'
);
ok(
  (await p.evaluate(() => document.querySelectorAll('#card [data-a="neudruh"]').length)) === 3,
  'u filtru neutrina jsou tři druhy'
);
await p.waitForTimeout(1500);
const neu3 = await jasStred();
await snimek('01_slunce_neutrina');
let r = await klik('#card [data-a="neudruh"][data-k="1"]');
ok(r === 'ok', 'tlačítko „elektronová“: ' + r);
await p.waitForTimeout(1200);
const neu1 = await jasStred();
await snimek('02_slunce_elektronova');
ok(
  (await p.evaluate(() => window.S200.S.R[window.S200.sim.SUN].U.uNeu.value.y)) === 0.317,
  'jen elektronová: Slunce svítí na 0,317 (SNO)'
);
ok(neu1[2] < neu3[2] - 5, `jen elektronová je střed tmavší: modrá ${neu3[2]} → ${neu1[2]}`);
ok(neu3[2] > neu3[0], `v neutrinech je střed modravý (${neu3.join(', ')}), v bílém světle ${bile.join(', ')}`);
r = await klik('#card [data-a="neudruh"][data-k="3"]');
await p.waitForTimeout(400);
r = await klik('#card [data-a="sunf"]');
ok((await p.evaluate(() => window.S200.S.sunMode)) === 0, 'páté kliknutí vrátí bílé světlo');

/* ---- Země: průhledná Země na kartě ---- */
await p.evaluate(() => {
  const S = window.S200.S,
    { EARTH } = window.S200.sim;
  S.flyTo(EARTH);
  S.select(EARTH);
});
await cekej(() => !window.S200.S.flying() && document.querySelector('#card [data-a="pruhledna"]'));
await p.waitForTimeout(1500);
const zeme0 = await jasStred();
await snimek('03_zeme');
r = await klik('#card [data-a="pruhledna"]');
ok(r === 'ok', 'tlačítko „Průhledná Země“: ' + r);
await p.waitForTimeout(1800);
const st = await p.evaluate(() => {
  const I = window.S200.S.ilustrace;
  return { volna: I && I.volna, druh: I && I.druh, kryje: I && I.kryje(), popisky: I && I.bezPopisku() };
});
ok(st.volna && st.druh === 'zeme', 'průhledná Země zapnutá ' + JSON.stringify(st));
ok(!st.kryje && !st.popisky, 'překrývá jen Zemi: zbytek scény a popisky zůstávají');
const zeme1 = await jasStred();
await snimek('04_zeme_pruhledna');
ok(
  zeme1[0] > zeme0[0] + 20 && zeme1[0] > zeme1[2],
  `střed Země svítí oranžově (jádro): ${zeme0.join(', ')} → ${zeme1.join(', ')}`
);
ok(
  await p.evaluate(() =>
    /Zpět: neprůhledná Země|Zase neprůhledná/.test(document.querySelector('#card [data-a="pruhledna"]').textContent)
  ),
  'tlačítko nabízí návrat'
);
/* otočit Zemí: ilustrace jde s kamerou (nezůstane viset na místě) */
await p.evaluate(() => window.S200.S.rotate(60, 0));
await p.waitForTimeout(900);
await snimek('05_zeme_otocena');
ok((await jasStred())[0] > zeme0[0] + 20, 'po otočení kamery je jádro pořád uprostřed (ilustrace drží s kamerou)');
/* odlet jinam ji vypne */
await p.evaluate(() => window.S200.S.flyTo(window.S200.sim.idx.get('mars')));
await cekej(() => !window.S200.S.flying());
await p.waitForTimeout(1600);
ok(await p.evaluate(() => !window.S200.S.ilustrace.volna), 'po odletu k Marsu se průhledná Země vypnula');
/* návrat a zapnutí, pak příběh: ilustraci převezme příběh */
await p.evaluate(() => {
  const S = window.S200.S,
    { EARTH } = window.S200.sim;
  S.flyTo(EARTH);
  S.select(EARTH);
});
await cekej(() => !window.S200.S.flying() && document.querySelector('#card [data-a="pruhledna"]'));
r = await klik('#card [data-a="pruhledna"]');
await p.waitForTimeout(600);
await p.evaluate(() => window.S200.vyprava.spust('p02', 0, 0));
await cekej(() => document.querySelector('#vy-titul.on'), 20000);
await p.waitForTimeout(1500);
ok(await p.evaluate(() => !window.S200.S.ilustrace.volna), 'začátek příběhu vypne průhlednou Zemi z karty');
await p.evaluate(() => window.S200.vyprava.konec());
await p.waitForTimeout(1500);
console.log([...new Set(er)].slice(0, 10).join('\n') || 'konzole bez chyb');
ok(!er.length, 'žádná chyba v konzoli');
console.log(`${n} kontrol, ${bad} chyb`);
await b.close();
srv.close();
process.exit(bad ? 1 : 0);
