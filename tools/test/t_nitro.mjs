// Zkouška panelu Nitro Slunce (3.1, F-SLU-11): klávesy po vrstvách (Esc: mikroskop → sklenice → ven → panel; šipky a PgUp/PgDn
// mění hloubku), údaje proti Modelu S, věty o litru bez špatných jednotek a 5× otevřít a zavřít bez úniku (prvky stránky,
// geometrie, textury, posluchači). node tools/test/t_nitro.mjs <složka>
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const out = process.argv[2] || '/tmp/nitro';
fs.mkdirSync(out, { recursive: true });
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
    const u = q.url.split('?')[0],
      f = path.join('dist', decodeURIComponent(u === '/' ? '/index.html' : u));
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
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const p = await b.newPage({ viewport: { width: 1100, height: 640 } });
const er = [];
p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message));
p.on('console', (m) => m.type() === 'error' && er.push(m.text().slice(0, 300)));
/* počítadlo posluchačů na window a document: přírůstek po zavření panelu = únik */
await p.addInitScript(() => {
  window.__posl = 0;
  for (const c of [window, document]) {
    const a = c.addEventListener.bind(c),
      r = c.removeEventListener.bind(c);
    c.addEventListener = (...x) => (window.__posl++, a(...x));
    c.removeEventListener = (...x) => (window.__posl--, r(...x));
  }
});
await p.goto(`http://localhost:${srv.address().port}/`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.evaluate(() => document.querySelector('#sp-go').click());
await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
const stav = () =>
  p.evaluate(() => Object.assign({}, window.S200.nitro.stav(), { cil: window.S200.S.nitro.stav().cil }));
const text = () => p.evaluate(() => document.querySelector('#nb .po-zn').textContent);
const cekej = (f, ms = 60000) => p.waitForFunction(f, null, { timeout: ms });
const pocty = () =>
  p.evaluate(() => {
    const r = (window.S200.S.renderer || window.S200.S.gl || {}).info;
    return {
      prvky: document.querySelectorAll('*').length,
      posl: window.__posl,
      geo: r ? r.memory.geometries : 0,
      tex: r ? r.memory.textures : 0,
    };
  });
const otevri = async () => {
  await p.evaluate(() => window.S200.nitro.otevri());
  await cekej(() => window.S200.S.focus === 0 && !window.S200.S.flying());
};

await otevri();
ok((await stav()).on, 'panel otevřený');
await p.keyboard.press('Escape');
ok(!(await stav()).on, 'Esc zavře panel');
await otevri();
await p.evaluate(() => document.querySelector('#nb [data-n="dovnitr"]').click());
await cekej(() => window.S200.nitro.stav().uvnitr);
ok(await p.evaluate(() => document.body.classList.contains('nb-uvnitr')), 'uvnitř Slunce zmizí zbytek rozhraní');
let a = (await stav()).cil;
await p.keyboard.press('ArrowDown');
let c = (await stav()).cil;
ok(Math.abs(a - c - 0.03) < 1e-6, `šipka dolů: cíl ${a.toFixed(3)} → ${c.toFixed(3)} R`);
await p.keyboard.press('PageDown');
a = (await stav()).cil;
ok(Math.abs(c - a - 0.1) < 1e-6, `PgDn: cíl ${a.toFixed(3)} R`);
await p.keyboard.press('ArrowUp');
c = (await stav()).cil;
ok(Math.abs(c - a - 0.03) < 1e-6, `šipka nahoru: cíl ${c.toFixed(3)} R`);
const drahy = await p.evaluate(() => window.S200.S.orbMode);
await p.keyboard.press('o');
await p.keyboard.press('d');
ok(drahy === (await p.evaluate(() => window.S200.S.orbMode)), 'zkratky aplikace uvnitř Slunce nic nemění');
/* střed, sklenice, mikroskop a věty u nich */
await p.evaluate(() => window.S200.S.nitro.ponor(0, 400));
await cekej(() => window.S200.S.nitro.stav().r < 0.004, 90000);
await p.waitForTimeout(400);
const ud = await p.evaluate(() => [...document.querySelectorAll('#nb .ud b')].map((x) => x.textContent));
ok(/^15[,.]?\d*\s?mil/.test(ud[0].replace(/\u00a0/g, ' ')), 'teplota ve středu: ' + ud[0]);
ok(/695|696/.test(ud[1]), 'hloubka ve středu: ' + ud[1]);
await p.screenshot({ path: out + '/stred.jpg', type: 'jpeg', quality: 80 });
await p.evaluate(() => document.querySelector('#nb [data-n="skl"]').click());
await cekej(() => window.S200.nitro.stav().skl);
let t = await text();
ok(/15\d\s?kg/.test(t) && /výkonem 0,2\d\s?W/.test(t) && !/vteřinu.*W/.test(t), 'litr ze středu: „' + t + '“');
await p.waitForTimeout(3500);
await p.screenshot({ path: out + '/sklenice.jpg', type: 'jpeg', quality: 80 });
await p.evaluate(() => document.querySelector('#nb [data-n="mik"]').click());
await cekej(() => window.S200.nitro.stav().mik);
t = await text();
ok(!(await stav()).skl && /miliard/.test(t), 'mikroskop: „' + t + '“');
await p.waitForTimeout(1200);
await p.screenshot({ path: out + '/mikroskop.jpg', type: 'jpeg', quality: 80 });
await p.keyboard.press('Escape');
let s = await stav();
ok(!s.mik && s.uvnitr && s.on, 'Esc 1: mikroskop pryč, pořád uvnitř');
await p.evaluate(() => document.querySelector('#nb [data-n="skl"]').click());
await cekej(() => window.S200.nitro.stav().skl);
await p.keyboard.press('Escape');
s = await stav();
ok(!s.skl && s.uvnitr && s.on, 'Esc 2: sklenice pryč, pořád uvnitř');
/* litr z míst, kde teplo nevzniká */
for (const [r, re] of [
  [0.3, /skoro nevzniká|výkonem/],
  [0.9, /nevzniká, jen jím prochází/],
]) {
  await p.evaluate((r) => window.S200.S.nitro.ponor(r, 300), r);
  await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('#nb [data-n="skl"]').click());
  await cekej(() => window.S200.nitro.stav().skl);
  t = await text();
  ok(re.test(t), `litr z ${r} R: „${t}“`);
  await p.keyboard.press('Escape');
}
await p.keyboard.press('Escape');
await cekej(() => !window.S200.nitro.stav().uvnitr);
s = await stav();
ok(s.on && !s.uvnitr, 'Esc 3: ven ze Slunce, panel zůstal');
await p.keyboard.press('Escape');
ok(!(await stav()).on, 'Esc 4: panel zavřený');
await p.waitForTimeout(3000);
/* 5 cyklů */
const pred = await pocty();
for (let i = 0; i < 5; i++) {
  await otevri();
  await p.evaluate(() => document.querySelector('#nb [data-n="rez"]').click());
  await p.waitForTimeout(250);
  await p.evaluate(() => document.querySelector('#nb [data-n="dovnitr"]').click());
  await cekej(() => window.S200.nitro.stav().uvnitr);
  await p.evaluate(() => document.querySelector('#nb [data-n="skl"]').click());
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#nb [data-n="mik"]').click());
  await p.waitForTimeout(300);
  await p.evaluate(() => window.S200.nitro.zavri());
  await cekej(() => !window.S200.nitro.stav().uvnitr);
  await p.waitForTimeout(300);
}
await p.waitForTimeout(3000);
const po = await pocty();
ok(po.prvky - pred.prvky <= 2, `po 5 cyklech prvků stránky ${pred.prvky} → ${po.prvky}`);
ok(po.posl <= pred.posl, `posluchačů na window a document ${pred.posl} → ${po.posl}`);
ok(
  po.geo <= pred.geo + 1 && po.tex <= pred.tex + 1,
  `geometrie ${pred.geo} → ${po.geo}, textury ${pred.tex} → ${po.tex}`
);
ok(
  await p.evaluate(
    () => !/nb-/.test(document.body.className) && !window.S200.S.nitro.uvnitr() && !window.S200.S.nitro.rezStav().cil
  ),
  'po zavření žádná třída panelu, řez zavřený'
);
ok(!er.length, er.length ? er.slice(0, 4).join(' | ') : 'konzole bez chyb');
console.log(`${n} kontrol, ${bad} chyb`);
await b.close();
srv.close();
process.exit(bad ? 1 : 0);
