// Sonda vzhledu příběhu (3.1): spustí příběh, hned ho pozastaví a pak provádí zadané akce (rychle nebo plynule) se snímkem
// po každém kroku. Rychlejší než celý průchod t_pribeh – na ladění scén a přístrojů.
// node tools/test/sonda_pribeh.mjs <složka> <příběh> '<JSON kroků>'   krok = ["jméno", "akce|akce", čekání ms, rychle (1/0)]
// Akce „cisto“ uklidí scénu příběhu, krok „js:kód“ provede kód ve stránce. OKNO=1280x720 velikost okna,
// MOB=1 telefon (dotyk, OKNO=390x844).
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const [out = '/tmp/sonda_pb', id = 'p02', krokyJ = '[]'] = process.argv.slice(2);
const kroky = JSON.parse(krokyJ);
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
  process.env.MOB
    ? { viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: W, height: H } }
);
const er = [];
p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message + (e.stack || '').split('\n').slice(1, 3).join(' ')));
p.on('console', (m) => (m.type() === 'error' || /výprava|THREE/.test(m.text())) && er.push(m.text().slice(0, 600)));
await p.goto(`http://localhost:${srv.address().port}/`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.evaluate(() => document.querySelector('#sp-go').click());
await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await p.waitForTimeout(800);
await p.evaluate((id) => window.S200.vyprava.spust(id, 0, 0), id);
await p.waitForFunction(() => document.querySelector('#vy-titul.on'), null, { timeout: 20000 });
await p.waitForFunction(() => !document.querySelector('#vy-titul.on'), null, { timeout: 60000 });
await p.evaluate(() => window.S200.vyprava.pauza());
for (const [jm, akce, cekej = 1200, rychle = 1] of kroky) {
  const t0 = Date.now();
  /* bez čekání na slib akce: tip čeká na odpověď až 22 s a po vypršení se zavře dřív, než vznikne snímek */
  await p.evaluate(
    ([a, r]) => {
      /* krok „js:kód“ provede kód ve stránce (klik na tlačítko, nastavení stavu) místo akce příběhu */
      if (a.startsWith('js:')) (0, eval)(a.slice(3));
      else window.S200.vyprava.akce.proved(a, !!r);
    },
    [akce, rychle]
  );
  await p.waitForTimeout(cekej);
  await p.screenshot({ path: `${out}/${jm}.jpg`, type: 'jpeg', quality: 82, timeout: 180000 });
  const st = await p.evaluate(() => {
    const S = window.S200.S;
    return {
      surf: S.surf ? [+S.surf.az.toFixed(2), +S.surf.el.toFixed(2)] : null,
      pb: [...document.querySelectorAll('.pb.on')].map((e) => e.id || e.className),
      /* krok „js:“ může vrátit ladicí údaj přes window.__sonda */
      ...(window.__sonda !== undefined ? { sonda: window.__sonda } : {}),
    };
  });
  console.log(`${jm} (${((Date.now() - t0) / 1000).toFixed(1)} s): ${JSON.stringify(st)}`);
}
console.log([...new Set(er)].slice(0, 12).join('\n') || 'konzole bez chyb');
await b.close();
srv.close();
