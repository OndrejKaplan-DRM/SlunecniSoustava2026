// Obálka příběhu do Průvodce (3.1): pustí příběh, pozastaví ho, provede zadané akce, schová rozhraní a uloží obraz
// 720 × 405 jako dist/pribehy/<id>.webp. node tools/pribehy/obalka.mjs <příběh> '<akce>' [čekání ms] [posun x px]
// VIDET='#sl-sc' = prvky příběhu, které na obálce zůstanou (jinak se schová vše s třídou .pb).
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const sharp = createRequire(path.resolve('package.json'))('sharp');
const [id = 'p02', akce = '', cek = '2500', dx = '0'] = process.argv.slice(2);
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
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
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const p = await b.newPage({ viewport: { width: 1440, height: 810 } });
await p.goto(`http://localhost:${srv.address().port}/`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.evaluate(() => document.querySelector('#sp-go').click());
await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await p.evaluate((id) => window.S200.vyprava.spust(id, 0, 0), id);
await p.waitForFunction(() => document.querySelector('#vy-titul.on'), null, { timeout: 20000 });
await p.waitForFunction(() => !document.querySelector('#vy-titul.on'), null, { timeout: 60000 });
await p.evaluate(() => window.S200.vyprava.pauza());
await p.evaluate((a) => window.S200.vyprava.akce.proved(a, true), akce);
await p.addStyleTag({
  content:
    '.vy-ui, .pb, .ne-st, #vy-tit { visibility: hidden !important; } body::before, body::after { height: 0 !important; }' +
    (process.env.VIDET ? `${process.env.VIDET} { visibility: visible !important; }` : ''),
});
await p.waitForTimeout(+cek);
const png = await p.screenshot({ type: 'png', timeout: 180000 });
const out = `dist/pribehy/${id}.webp`;
await sharp(png)
  .extract({ left: Math.max(0, Math.min(1440 - 1440, +dx)), top: 0, width: 1440, height: 810 })
  .resize(720, 405)
  .webp({ quality: 80 })
  .toFile(out);
console.log(out, fs.statSync(out).size, 'B');
await b.close();
srv.close();
