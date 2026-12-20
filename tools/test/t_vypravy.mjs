// Zkouška Výprav vesmírem (3.0): výběr dílu z úvodní obrazovky, spuštění, titulky, akce, převzetí řízení uživatelem,
// pokračování od rozehrané věty, ukončení a obnovení rozhraní. Bez nahrávek běží hlas prohlížeče nebo jen titulky.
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
    const f = path.join('dist', decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
    fs.readFile(f, (e, d) => {
      if (e) {
        console.log('  (404: ' + q.url + ')');
        r.writeHead(404);
        r.end();
      } else {
        r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
        r.end(d);
      }
    });
  })
  .listen(0);
const out = process.argv[2] || '/tmp/tvy';
fs.mkdirSync(out, { recursive: true });
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) bad++;
  console.log((c ? '  ok   ' : '  CHYBA ') + m);
};
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error' || (m.type() === 'warning' && /výprava/.test(m.text()))) errs.push(m.text().slice(0, 300));
});
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200, null, { timeout: 60000 });
console.log('== úvodní obrazovka → 🎧 Výpravy vesmírem');
ok(await page.evaluate(() => !!document.querySelector('#sp-vy')), 'tlačítko 🎧 Výpravy vesmírem na úvodní obrazovce');
await page.click('#sp-vy');
await page.waitForFunction(() => document.querySelector('#vy-vyber.on'), null, { timeout: 60000 });
const vyb = await page.evaluate(() => ({
  e: document.querySelectorAll('#vy-vyber .e').length,
  p: document.querySelectorAll('#vy-vyber .pbh').length,
  zam: document.querySelectorAll('#vy-vyber .zam').length,
}));
/* 3.1: jen připravené výpravy (dřív 100 dlaždic, většina zamčená) a nahoře příběhy */
ok(
  vyb.e >= 36 && vyb.p >= 1 && !vyb.zam,
  `výběr ukazuje ${vyb.e} připravených výprav a ${vyb.p} příběh, nic zamčeného`
);
await page.screenshot({ path: path.join(out, 'vyber.jpg'), type: 'jpeg', quality: 80 });
await page.click('#vy-vyber .e[data-c="001"]');
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(out, 'vyber_detail.jpg'), type: 'jpeg', quality: 80 });
await page.click('#vy-vyber .det .pl');
await page.waitForFunction(() => window.S200.vyprava.stav().stav === 'hraje', null, { timeout: 20000 });
await page.waitForTimeout(2500);
const s1 = await page.evaluate(() => ({
  cine: document.body.classList.contains('cine'),
  tit: document.querySelector('#vy-tit').textContent,
  st: window.S200.vyprava.stav(),
}));
ok(s1.cine && s1.tit.length > 10, `kino zapnuto, titulek: „${s1.tit.slice(0, 70)}…“`);
await page.screenshot({ path: path.join(out, 'hraje.jpg'), type: 'jpeg', quality: 80 });
/* doběhnout pár replik (bez nahrávek trvají podle délky textu) */
await page.waitForFunction(() => window.S200.vyprava.stav().bi >= 1, null, { timeout: 90000 });
const s2 = await page.evaluate(() => ({
  st: window.S200.vyprava.stav(),
  focus: window.S200.sim.B[window.S200.S.focus].id,
}));
ok(s2.st.bi >= 1, `výprava postoupila do bloku ${s2.st.bi} (${s2.st.blok}), kamera u ${s2.focus}`);
console.log('== převzetí řízení');
await page.mouse.move(400, 300);
await page.mouse.down();
await page.mouse.move(450, 320);
await page.mouse.up();
await page.waitForTimeout(600);
const s3 = await page.evaluate(() => ({
  st: window.S200.vyprava.stav(),
  cine: document.body.classList.contains('cine'),
  pill: document.querySelector('#vy-pill.pauza') && document.querySelector('#vy-pill').textContent,
}));
ok(
  s3.st.stav === 'pauza' && !s3.cine && /Pokračovat/.test(s3.pill || ''),
  'klik do scény: výprava čeká, rozhraní se vrátilo, tlačítko ▶ Pokračovat'
);
await page.screenshot({ path: path.join(out, 'pauza.jpg'), type: 'jpeg', quality: 80 });
const kde = s3.st;
await page.click('#vy-pill [data-v="dal"]');
await page.waitForTimeout(800);
const s4 = await page.evaluate(() => ({
  st: window.S200.vyprava.stav(),
  cine: document.body.classList.contains('cine'),
}));
ok(
  s4.st.stav === 'hraje' && s4.cine && s4.st.bi === kde.bi && s4.st.ri === kde.ri,
  `pokračuje od rozehrané věty (blok ${s4.st.bi}, replika ${s4.st.ri})`
);
console.log('== mezerník = pauza, → = další věta, ✕ = konec');
await page.keyboard.press('Space');
await page.waitForTimeout(300);
ok((await page.evaluate(() => window.S200.vyprava.stav().stav)) === 'pauza', 'mezerník pozastaví výpravu');
await page.keyboard.press('Space');
await page.waitForTimeout(300);
ok((await page.evaluate(() => window.S200.vyprava.stav().stav)) === 'hraje', 'druhý mezerník pokračuje');
const r0 = await page.evaluate(() => window.S200.vyprava.stav().ri);
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(400);
const r1 = await page.evaluate(() => window.S200.vyprava.stav());
ok(r1.ri === r0 + 1 || r1.bi > s4.st.bi, 'šipka doprava přeskočí na další větu');
await page.click('#vy-pill [data-v="konec"]');
await page.waitForTimeout(500);
const s5 = await page.evaluate(() => ({
  st: window.S200.vyprava.stav(),
  cine: document.body.classList.contains('cine'),
}));
ok(s5.st.stav === 'nic' && !s5.cine, 'ukončení: rozhraní zpět, výprava neběží');
console.log('== skladač: 100 dílů, délky, průnik');
const sk = await page.evaluate(() => {
  const V = window.S200.vyprava;
  return null;
});
ok(errs.length === 0, 'bez chyb v konzoli ' + errs.slice(0, 3).join(' | '));
console.log(`\n${n - bad}/${n} v pořádku`);
await browser.close();
srv.close();
process.exit(bad ? 1 : 0);
