// Zkouška příběhu v prohlížeči (3.1): pustí příběh, u každé repliky udělá snímek a na kontrolních bodech ověří, že je vidět
// jen to, co příběh povoluje; na konci musí být aplikace ve stejném stavu jako před ním.
// node tools/test/t_pribeh.mjs <složka> [p01] · KAP=0,3 jen vybrané kapitoly · RYCHLE=1 věty zkrátit na 0,9 s · BEZ=1 bez snímků
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const out = process.argv[2] || '/tmp/pb',
  id = process.argv[3] || 'p01',
  KAP = process.env.KAP ? process.env.KAP.split(',').map(Number) : null;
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
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const [W, H] = (process.env.OKNO || '1280x720').split('x').map(Number);
const p = await b.newPage({ viewport: { width: W, height: H } });
const er = [];
p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message + (e.stack || '').split('\n').slice(1, 3).join(' ')));
p.on(
  'console',
  (m) =>
    (m.type() === 'error' ||
      (m.type() === 'warning' && /výprava|THREE/.test(m.text()) && !/parallel_shader|PCFSoft/.test(m.text()))) &&
    er.push(m.text().slice(0, 900))
);
await p.goto(`http://localhost:${srv.address().port}/${process.env.Q || ''}`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.evaluate(() => document.querySelector('#sp-go').click());
await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await p.waitForTimeout(800);
const stavPred = () =>
  p.evaluate(() => {
    const S = window.S200.S;
    return {
      jd: S.jd,
      focus: S.focus,
      alt: Math.round(S.cam.alt),
      surf: !!S.surf,
      orb: S.orbMode,
      lab: S.labMode,
      con: S.conMode,
      gam: S.gamma,
      paused: S.paused,
      rate: S.rateIdx,
      tr: document.body.className
        .split(/\s+/)
        .filter((x) => !/^(odkl|tl)/.test(x))
        .sort()
        .join(' '),
    };
  });
await p.evaluate(() => {
  const S = window.S200.S;
  S.jump(5);
  S.paused = true;
  if (S.cam) S.cam.alt = S.cam.altT;
});
await p.waitForTimeout(600);
const pred = await stavPred();
if (process.env.RYCHLE)
  await p.evaluate(() => {
    const H = window.S200.vyprava.H,
      f = H.info;
    H.info = (t, s) => Object.assign({}, f(t, s), { ms: 900 });
  });
/* co je vidět: prvky přímo v <body>, které nejsou v seznamu povoleného */
const navic = () =>
  p.evaluate(() =>
    [...document.body.children]
      .filter(
        (e) =>
          !/^(SCRIPT|STYLE)$/.test(e.tagName) &&
          !['gl', 'ov', 'skyair', 'toast'].includes(e.id) &&
          !e.classList.contains('vy-ui') &&
          !e.classList.contains('pb')
      )
      .filter((e) => {
        const c = getComputedStyle(e),
          r = e.getBoundingClientRect();
        return (
          c.visibility !== 'hidden' &&
          c.display !== 'none' &&
          +c.opacity > 0.02 &&
          r.width > 2 &&
          r.height > 2 &&
          !document.body.classList.contains('pb-ui')
        );
      })
      .map((e) => '#' + e.id + '.' + e.className)
  );
const st = () => p.evaluate(() => window.S200.vyprava.stav());
const pocet = await p.evaluate((id) => window.S200.vyprava.delky(id), id);
let snimky = [];
for (const k of KAP || [0]) {
  await p.evaluate(([id, k]) => window.S200.vyprava.spust(id, k, 0), [id, k]);
  await p.waitForFunction(() => document.querySelector('#vy-titul.on'), null, { timeout: 20000 });
  if (!process.env.BEZ && k === (KAP || [0])[0])
    await p.screenshot({ path: `${out}/titul.jpg`, type: 'jpeg', quality: 84 });
  await p.waitForFunction(() => !document.querySelector('#vy-titul.on'), null, { timeout: 60000 });
  let min = '';
  for (;;) {
    const s = await st();
    if (s.stav === 'nic' || (KAP && s.bi !== k)) break;
    const kl = s.bi + '.' + s.ri;
    if (kl !== min) {
      min = kl;
      const d = pocet[s.bi][s.ri];
      await p.waitForTimeout(process.env.RYCHLE ? 300 : Math.max(500, d * 0.72));
      if (!process.env.BEZ) {
        const f = `${out}/${String(s.bi).padStart(2, '0')}_${String(s.ri).padStart(2, '0')}.jpg`;
        await p.screenshot({ path: f, type: 'jpeg', quality: 84, timeout: 120000 });
        snimky.push(f);
      }
      const x = await navic();
      /* příběh mohl mezitím skončit (pomalý snímek poslední věty) – pak je rozhraní aplikace zase vidět správně */
      if (x.length && (await st()).stav !== 'nic') ok(false, `replika ${kl}: navíc je vidět ${x.join(', ')}`);
      const c = await p.evaluate(() => window.S200.vyprava.pribeh.ceka());
      if (c) {
        /* tip nebo hra: odpovědět jako člověk */
        await p.waitForTimeout(700);
        const co = await p.evaluate(() => {
          const s = document.querySelector('#pb-stari.on button[data-k="2"]'),
            w = document.querySelector('#pb-watt.on.hra button');
          if (s) return (s.click(), 'stáří');
          if (w) return (w.click(), 'watty');
          return 'hra';
        });
        if (co === 'hra') {
          for (let i = 0; i < 9; i++) {
            await p.mouse.click(W * (0.3 + 0.05 * i), H * 0.3);
            await p.waitForTimeout(500);
            if (i === 5 && !process.env.BEZ)
              await p.screenshot({
                path: `${out}/${String(s.bi).padStart(2, '0')}_${String(s.ri).padStart(2, '0')}b.jpg`,
                type: 'jpeg',
                quality: 84,
              });
          }
        }
        console.log('  ' + kl + ' odpověď: ' + co);
      }
    }
    await p.waitForTimeout(150);
  }
  if (KAP) await p.evaluate(() => window.S200.vyprava.konec());
  await p.waitForTimeout(400);
}
if (!KAP) {
  ok(await p.evaluate(() => !!document.querySelector('#vy-konec.on')), 'závěrečné okno s nástroji');
  await p.evaluate(() => document.querySelector('#vy-konec button[data-v="x"]').click());
}
await p.waitForTimeout(900);
const po = await stavPred();
for (const k of Object.keys(pred))
  if (k !== 'tr')
    ok(
      String(pred[k]) === String(po[k]) || (k === 'alt' && Math.abs(pred[k] - po[k]) < 2 + pred[k] * 0.02),
      `po konci stejné ${k}: ${pred[k]} → ${po[k]}`
    );
ok(!/pribeh|pb-|cine|vy-klid/.test(po.tr), 'po konci žádné třídy příběhu: ' + po.tr);
const zb = await p.evaluate(() => ({
  pb: [...document.querySelectorAll('.pb.on')].map((e) => e.id),
  uv: window.S200.S.nitro.uvnitr(),
  rez: window.S200.S.nitro.rezStav().o,
}));
ok(!zb.pb.length && !zb.uv && !zb.rez, 'přístroje příběhu sklizené, řez zavřený ' + JSON.stringify(zb));
console.log([...new Set(er)].slice(0, 12).join('\n') || 'konzole bez chyb');
ok(!er.length, 'žádná chyba v konzoli');
console.log(`${n} kontrol, ${bad} chyb`);
fs.writeFileSync(out + '/snimky.json', JSON.stringify(snimky));
await b.close();
srv.close();
process.exit(bad ? 1 : 0);
