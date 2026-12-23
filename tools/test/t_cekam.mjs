// Zkouška F-PRU-01 „Počkám na tebe“ (3.1, bible série oddíl 9): tah nebo kolečko ve scéně příběh pozastaví, hlas se ztiší,
// scéna je volná; po 12 s bez činnosti (nebo po ▶) se kamera vrátí a věta zazní znovu od začátku. Během čekání na odpověď
// posluchače a v ilustraci s vlastní kamerou se nezkouší. Kolečko v příběhu nepřistává ani nevzlétá.
// node tools/test/t_cekam.mjs <složka>   (JEN=1 jen první dvě části)
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const out = process.argv[2] || '/tmp/cekam';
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
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const er = [];
p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message));
p.on('console', (m) => m.type() === 'error' && er.push(m.text().slice(0, 300)));
await p.goto(`http://localhost:${srv.address().port}/`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.evaluate(() => document.querySelector('#sp-go').click());
await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await p.waitForTimeout(800);
await p.evaluate(() => {
  const H = window.S200.vyprava.H,
    f = H.rekni;
  window.__hl = [];
  H.rekni = (t, s, on) => {
    const o = f(t, s, on);
    window.__hl.push({ t, t0: performance.now() });
    return o;
  };
});
/* hlídač zkoušení ve stránce (pomalý stroj zpracuje tah i o vteřiny později, proto se měří ve stránce, ne v Node):
   každé zkoušení = { a: začátek, last: poslední zásah, end: kdy čekání skončilo, auto } */
await p.evaluate(() => {
  window.__zs = [];
  let cur = null;
  setInterval(() => {
    const z = window.S200.vyprava.zkousi();
    if (z.zk) {
      if (!cur) window.__zs.push((cur = { a: performance.now(), auto: z.auto }));
      cur.last = z.last;
    } else if (cur) {
      cur.end = performance.now();
      cur = null;
    }
  }, 50);
});
const st = () => p.evaluate(() => window.S200.vyprava.stav());
const zk = () => p.evaluate(() => window.S200.vyprava.zkousi());
/* 3.2: okna příběhů jsou panoramata s vlastním rozhlížením, volná scéna je až let ke Slunci – měří se směr a výška kamery */
const pohled = () =>
  p.evaluate(() => {
    const { S } = window.S200,
      v = S.camVec().fwd;
    return { f: [v.x, v.y, v.z], alt: S.cam.altT, foc: S.focus };
  });
const odklon = (a, b) => Math.acos(Math.min(1, a.f[0] * b.f[0] + a.f[1] * b.f[1] + a.f[2] * b.f[2]));
const pill = () => p.evaluate(() => document.querySelector('#vy-pill').textContent);
const ceka = (fn, arg, ms = 30000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 200 });
async function tahni(x = 640, y = 300, kroku = 6) {
  await p.mouse.move(x, y);
  await p.mouse.down();
  for (let i = 1; i <= kroku; i++) await p.mouse.move(x + i * 28, y - i * 7);
  await p.mouse.up();
}
/* klik s kontrolou zásahu (page.click při pár snímcích za sekundu vyprší) */
const klik = (sel) =>
  p.evaluate((sel) => {
    const e = document.querySelector(sel);
    if (!e) return 'chybí ' + sel;
    const r = e.getBoundingClientRect(),
      h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (!h || (h !== e && !e.contains(h))) return 'překryto: ' + (h ? h.className || h.id || h.tagName : 'nic');
    e.click();
    return '';
  }, sel);

/* 1) P01, třetí kapitola ve vesmíru: tah pozastaví příběh a otočí pohled */
await p.evaluate(() => window.S200.vyprava.spust('p01', 2, 0));
await ceka(() => {
  const s = window.S200.vyprava.stav();
  return s.stav === 'hraje' && window.__hl.length > 0 && window.S200.vyprava.zkousi().muze;
});
await p.waitForTimeout(1500);
const muze = await zk();
ok(muze.muze && !muze.zk, `na začátku příběhu lze zkoušet (${JSON.stringify(muze)})`);
const s0 = await pohled(),
  ri0 = (await st()).ri,
  text0 = await p.evaluate(() => window.__hl[window.__hl.length - 1].t);
await tahni();
await ceka(() => window.S200.vyprava.stav().stav === 'pauza', null, 15000).catch(() => {});
let z = await zk();
ok(z.zk && z.auto, `tah ve scéně: příběh čeká na posluchače (${JSON.stringify(z)})`);
ok(/Zkoušíš si/.test(await pill()), 'ovládání ukazuje „Zkoušíš si – počkám“');
const s1 = await pohled();
ok(odklon(s0, s1) > 0.02, `pohled se otočil (o ${odklon(s0, s1).toFixed(3)} rad)`);
await p.mouse.move(640, 360);
await p.mouse.wheel(0, -300);
await p.waitForTimeout(600);
const s2 = await pohled();
ok(s2.alt < s1.alt * 0.98, `kolečko přiblíží (výška ${Math.round(s1.alt)} → ${Math.round(s2.alt)} km)`);
for (let i = 0; i < 6; i++) await p.mouse.wheel(0, 400);
await p.waitForTimeout(800);
{
  const s = await pohled();
  ok(s.foc === s0.foc && (await st()).stav === 'pauza', 'kolečko ven v příběhu neodletí jinam a příběh dál čeká');
}
const shot1 = `${out}/1_zkousi.jpg`;
await p.screenshot({ path: shot1, type: 'jpeg', quality: 84, timeout: 120000 });
/* 2) po 12 s nečinnosti sám pokračuje, kamera se vrátí, věta zazní znovu */
await ceka(() => window.S200.vyprava.stav().stav === 'hraje', null, 45000).catch(() => {});
const z1 = await p.evaluate(() => window.__zs[0] || null),
  dt = z1 && z1.end ? (z1.end - z1.last) / 1000 : NaN;
/* dolní mez hlídá, že příběh nepokračuje dřív než po 12 s; horní je volná, protože pomalý stroj zdrží časovače o vteřiny */
const fps = await p.evaluate(
  () =>
    new Promise((res) => {
      let n = 0;
      const t0 = performance.now(),
        f = () => (performance.now() - t0 < 3000 ? (n++, requestAnimationFrame(f)) : res(n / 3));
      requestAnimationFrame(f);
    })
);
ok(
  z1 && z1.auto && dt > 11.8 && dt < 25,
  `po nečinnosti pokračuje sám za ${dt.toFixed(1)} s od posledního zásahu (čeká 12 s; stroj ${fps.toFixed(1)} snímku/s)`
);
await p.waitForTimeout(400);
const s3 = await pohled();
/* kamera se při vyprávění pomalu otáčí (asi 2° za vteřinu), proto volnější mez */
ok(
  odklon(s0, s3) < 0.3 && Math.abs(s3.alt / s0.alt - 1) < 0.1,
  `kamera se vrátila (odklon ${odklon(s0, s3).toFixed(3)} rad, výška ${Math.round(s3.alt)} / ${Math.round(s0.alt)} km)`
);
if (process.env.JEN) process.exit(bad ? 1 : 0);
const po = await p.evaluate((t0) => window.__hl.filter((h) => h.t === t0).length, text0);
const ri1 = (await st()).ri;
ok(po >= 2 && ri1 === ri0, `přerušená věta zazněla znovu od začátku (${po}×, replika ${ri0} → ${ri1})`);
/* 3) ▶ hned: návrat bez čekání */
await tahni(500, 320);
await ceka(() => window.S200.vyprava.stav().stav === 'pauza', null, 15000).catch(() => {});
const k1 = await klik('#vy-pill button[data-v="dal"]');
ok(!k1, `▶ Pokračovat jde stisknout ${k1}`);
const t1 = Date.now();
await ceka(() => window.S200.vyprava.stav().stav === 'hraje', null, 15000).catch(() => {});
ok(Date.now() - t1 < 8000, `▶ vrátí příběh hned (${((Date.now() - t1) / 1000).toFixed(1)} s s návratem kamery)`);
/* 4) nastavení čekání: 12 s → 30 s → až klepneš; pamatuje se; „až klepneš“ samo nepokračuje */
await p.waitForTimeout(800);
await tahni(600, 280);
await ceka(() => window.S200.vyprava.stav().stav === 'pauza', null, 15000).catch(() => {});
await klik('#vy-pill button[data-v="cekej"]');
await klik('#vy-pill button[data-v="cekej"]');
const ul = await p.evaluate(() => localStorage.getItem('s200cekej'));
ok(/až klepneš/.test(await pill()) && ul === '0', `⏱ přepne na „až klepneš“ a pamatuje si to (${ul})`);
await p.waitForTimeout(15000);
ok((await st()).stav === 'pauza', 'v režimu „až klepneš“ příběh sám nepokračuje ani po 15 s');
await klik('#vy-pill button[data-v="cekej"]');
ok((await p.evaluate(() => localStorage.getItem('s200cekej'))) === '12', '⏱ zpátky na 12 s');
await p.keyboard.press('Space');
await ceka(() => window.S200.vyprava.stav().stav === 'hraje', null, 15000).catch(() => {});
ok((await st()).stav === 'hraje', 'mezerník pokračuje');
/* 5) P02 u okna, čekání na odpověď posluchače (hledej): tah je odpověď, příběh se nepozastaví */
await p.evaluate(() => window.S200.vyprava.konec());
await p.waitForTimeout(1200);
await p.evaluate(() => window.S200.vyprava.spust('p02', 0, 0));
await ceka(() => document.querySelector('#vy-titul.on'), null, 20000);
await ceka(() => !document.querySelector('#vy-titul.on'), null, 60000);
await ceka(() => window.S200.vyprava.stav().stav === 'hraje', null, 30000);
for (let i = 0; i < 6 && (await st()).ri < 2; i++) {
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(700);
}
await ceka(() => window.S200.vyprava.zkousi().cekam, null, 60000).catch(() => {});
z = await zk();
ok(z.cekam && !z.muze, `během čekání na rozhlížení se nezkouší (${JSON.stringify(z)})`);
/* tah poslaný najednou ve stránce: na pomalém stroji by skutečná myš dorazila až po konci čekání */
const tz = await p.evaluate(() => {
  const V = window.S200.vyprava;
  if (!V.zkousi().cekam) return 'čekání skončilo dřív, než přišel tah';
  const c = document.querySelector('#gl'),
    ev = (t, x, y) =>
      c.dispatchEvent(
        new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1, buttons: t === 'pointerup' ? 0 : 1 })
      );
  ev('pointerdown', 520, 330);
  for (let i = 1; i <= 10; i++) ev('pointermove', 520 + i * 28, 330 - i * 7);
  ev('pointerup', 800, 260);
  return '';
});
ok(!tz, 'tah dorazil během čekání ' + tz);
await p.waitForTimeout(900);
{
  const [a, c] = [await st(), await zk()];
  ok(
    a.stav === 'hraje' && !c.zk,
    `tah během čekání je odpověď (příběh běží dál: ${JSON.stringify(a)} ${JSON.stringify(c)})`
  );
}
/* 6) ilustrace s vlastní kamerou (nitro nádrže): nezkouší se */
await p.evaluate(() => window.S200.vyprava.kapitola(3));
await ceka(() => window.S200.S.zakryto && window.S200.S.zakryto(), null, 30000).catch(() => {});
await p.waitForTimeout(1200);
ok(!(await zk()).muze, 'v ilustraci s vlastní kamerou se nezkouší');
await tahni();
await p.waitForTimeout(900);
ok((await st()).stav === 'hraje', 'tah v ilustraci příběh nepozastaví');
await p.evaluate(() => window.S200.vyprava.konec());
await p.waitForTimeout(1500);
/* 7) P01, jiná kapitola: totéž, pak konec uprostřed zkoušení */
await p.evaluate(() => window.S200.vyprava.spust('p01', 4, 0));
await ceka(() => document.querySelector('#vy-titul.on'), null, 20000);
await ceka(() => !document.querySelector('#vy-titul.on') && window.S200.vyprava.zkousi().muze, null, 60000);
await p.waitForTimeout(1500);
await tahni();
await ceka(() => window.S200.vyprava.stav().stav === 'pauza', null, 15000).catch(() => {});
ok((await zk()).zk, 'P01, pátá kapitola: tah ve scéně příběh pozastaví');
await p.evaluate(() => window.S200.vyprava.konec());
await p.waitForTimeout(1500);
z = await zk();
ok((await st()).stav === 'nic' && !z.zk, 'konec uprostřed zkoušení uklidí stav');
await p.waitForTimeout(13000);
ok((await st()).stav === 'nic', 'po konci se příběh sám nerozběhne');
ok(!er.length, `bez chyb stránky ${er.slice(0, 3).join(' | ')}`);
console.log(`\n${n - bad}/${n} kontrol v pořádku`);
await b.close();
srv.close();
process.exit(bad ? 1 : 0);
