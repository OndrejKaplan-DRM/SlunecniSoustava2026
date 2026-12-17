// Sonda vzhledu nitra Slunce a příběhů (3.1): node tools/test/sonda_nitro.mjs <složka> '<JSON [[jméno, kód, čekání ms], …]>' [šířka] [výška]
// Start bez ukázky, čisté plátno (kino), u každého kroku vyhodnotí kód a po čekání uloží snímek; na konci vypíše chyby a snímky/s.
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
};
const srv = http
  .createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]),
      f = path.join('dist', u === '/' ? '/index.html' : u);
    fs.readFile(f, (e, d) => {
      r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
      r.end(e ? '' : d);
    });
  })
  .listen(0);
const out = process.argv[2] || '/tmp/nitro',
  kroky = JSON.parse(
    process.argv[3] && fs.existsSync(process.argv[3])
      ? fs.readFileSync(process.argv[3], 'utf8')
      : process.argv[3] || '[]'
  ),
  W = +process.argv[4] || 1280,
  H = +process.argv[5] || 720;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errs = [];
page.on(
  'console',
  (m) =>
    (m.type() === 'error' || m.type() === 'warning') &&
    !/GPU stall|parallel_shader/.test(m.text()) &&
    errs.push(m.text().slice(0, 900))
);
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
await page.goto(`http://localhost:${srv.address().port}/${process.env.Q || '?trida=usporna'}`);
await page.waitForFunction(() => window.S200, null, { timeout: 60000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
for (const [jm, kod, cek] of kroky) {
  const t0 = Date.now();
  try {
    const v = await page.evaluate(kod);
    if (v !== undefined && v !== null && typeof v !== 'function') console.log(jm, JSON.stringify(v).slice(0, 300));
  } catch (e) {
    errs.push(jm + ': ' + e.message.slice(0, 300));
  }
  await page.waitForTimeout(cek || 1200);
  if (!jm.startsWith('-'))
    await page.screenshot({ path: `${out}/${jm}.jpg`, type: 'jpeg', quality: 88, timeout: 120000 });
  if (process.env.CAS) console.log(jm, Date.now() - t0, 'ms');
}
console.log('snímků/s', await page.evaluate(() => window.S200.S.fps.toFixed(1)));
console.log([...new Set(errs)].slice(0, 10).join('\n') || 'bez chyb');
await browser.close();
srv.close();
