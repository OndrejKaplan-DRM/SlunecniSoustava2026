// Prohlídka rozhraní (3.2): otevře okna a stavy aplikace a každý vyfotí – na kontrolu ikon, textů a rozložení zrakem.
// node tools/test/prohlidka_ui.mjs <složka> [jméno,…]   · OKNO=1280x720 velikost · MOB=1 dotykový telefon · DETI=1 dětské rozhraní
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const out = process.argv[2] || '/tmp/ui',
  jen = process.argv[3] ? process.argv[3].split(',') : null;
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
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const [W, H] = (process.env.OKNO || '1280x720').split('x').map(Number);
const p = await b.newPage(
  Object.assign(
    { viewport: { width: W, height: H } },
    process.env.MOB ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}
  )
);
const er = [];
p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message));
p.on('console', (m) => m.type() === 'error' && er.push(m.text().slice(0, 300)));
await p.goto(`http://localhost:${srv.address().port}/${process.env.Q || ''}`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.waitForTimeout(1500);
/* [jméno, kód ve stránce, čekání ms] – před každým krokem se zavřou okna; „+“ na začátku jména = okna nechat */
const U = 'window.S200.ui',
  let_ = (id, alt) =>
    `(() => { const s = window.S200, i = s.sim.idx.get('${id}'); ${U}.closePops(); s.S.jump(i${alt ? `, ${alt}` : ''}); s.S.sel = i; ${U}.refresh && ${U}.refresh(); })()`,
  okno = (q) => `${U}.closePops(); ${U}.toggle('${q}', true)`,
  akce = (n) => `${U}.closePops(); ${U}.act('${n}')`;
const KROKY = [
  ['uvod', '0', 600],
  [
    'start',
    `(() => { if (${!!process.env.DETI}) document.querySelector('#sp-kid').click(); document.querySelector('#sp-go').click(); })()`,
    7000,
  ],
  ['zeme', let_('earth'), 3500],
  ['mars', let_('mars'), 3000],
  ['saturn', let_('saturn'), 3000],
  ['slunce', let_('sun'), 3000],
  ['nabidka', okno('#more'), 900],
  ['seznam', akce('list'), 1200],
  ['napoveda', okno('#help'), 900],
  ['denik', akce('game'), 1200],
  ['album', akce('album'), 1500],
  ['ukazy', akce('uk'), 1200],
  ['stroj', akce('tm'), 1200],
  ['porovnani', akce('cmp'), 2000],
  ['pruvodce', akce('vypravy'), 2500],
  /* Průvodce zakrývá vše: nejdřív ho zavřít */
  ['nitro', `document.querySelector('#vy-vyber .x').click(); ${akce('nitro')}`, 5000],
  [
    'superkarta',
    `document.querySelector('#nitro .x, #nitro [data-n="x"]')?.click(); ${U}.closePops(); window.S200.sk.open(window.S200.sim.idx.get('mars'))`,
    2500,
  ],
  ['soustava', `${U}.closePops(); window.S200.S.home()`, 5000],
];
for (const [jm, kod, cekej] of KROKY) {
  if (jen && !jen.includes(jm) && jm !== 'start') continue;
  try {
    await p.evaluate(kod);
  } catch (e) {
    console.log(jm + ': ' + e.message.split('\n')[0]);
    continue;
  }
  await p.waitForTimeout(cekej);
  if (jen && !jen.includes(jm)) continue;
  await p.screenshot({ path: `${out}/${jm}.jpg`, type: 'jpeg', quality: 86, timeout: 180000 });
  console.log(jm);
}
console.log([...new Set(er)].slice(0, 12).join('\n') || 'konzole bez chyb');
await b.close();
srv.close();
