// Zkouška verze ve složce (2.5, tools/build/build_slozka.mjs): spustí index.html ze souboru (file://, bez serveru) a ověří,
// že data z data/<cesta>.js dojdou fetchem i obrázkem (obrázek nečistí plátno), Země má mapu, na Měsíci se přistane
// (výšková mapa fetchem, mapa půdy obrázkem), hudba a zvuky se načtou, ☰ → 📷 Zapnout Screenshoter udělá snímek
// a vypne se. Uloží snímky pro mřížku.
// Použití: node tools/test/t_slozka.mjs [složka aplikace] [složka pro snímky]
//          CHROME=1 xvfb-run -a node tools/test/t_slozka.mjs …   (skutečný Google Chrome)
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const dir = path.resolve(process.argv[2] || '/tmp/S200_slozka/SlunecniSoustava200_v2_5'),
  out = process.argv[3] || '/tmp/t_slozka';
fs.mkdirSync(out, { recursive: true });
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) bad++;
  console.log(`  ${c ? 'ok  ' : 'FAIL'} ${m}`);
};
/* CHROME=1: skutečný Google Chrome (spouštět pod xvfb-run -a), jinak Chromium bez displeje */
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  ...(process.env.CHROME ? { executablePath: '/usr/bin/google-chrome', headless: false } : {}),
});
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
const errs = [],
  failed = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errs.push(m.text().slice(0, 300));
});
page.on('requestfailed', (r) => failed.push(r.url().slice(-80) + ' ' + (r.failure() || {}).errorText));
const t0 = Date.now();
await page.goto('file://' + path.join(dir, 'index.html'));
await page.waitForFunction(() => window.S200, null, { timeout: 60000 });
const tReady = Date.now() - t0;
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 60000 });
console.log(`== start ze souboru: aplikace připravená za ${(tReady / 1000).toFixed(1)} s`);
ok(
  await page.evaluate(() => location.protocol === 'file:' && !!window.S200_SLOZKA),
  'běží z file:// ve složkové verzi'
);

console.log('== data');
const pr = await page.evaluate(async () => {
  const r = {};
  const mus = Object.keys(window.S200_ASSETS).length; /* Proxy nemá klíče – jen kontrola, že nepadá */
  r.proxy =
    mus === 0 && 'maps/earth.webp' in window.S200_ASSETS && window.S200_ASSETS['maps/earth.webp'] === 'maps/earth.webp';
  const im = new Image();
  await new Promise((ok, no) => {
    im.onload = ok;
    im.onerror = no;
    im.src = 'maps/earth.webp';
  });
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 32;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0, 64, 32);
  try {
    const px = g.getImageData(0, 0, 64, 32).data;
    let s = 0;
    for (let i = 0; i < px.length; i += 4) s += px[i] + px[i + 1] + px[i + 2];
    r.obraz = { w: im.naturalWidth, jas: s / (px.length / 4) / 3, src: im.src.slice(0, 5) };
  } catch (e) {
    r.obraz = { chyba: e.name };
  }
  return r;
});
ok(pr.proxy, 'S200_ASSETS vrátí cestu obaleného souboru');
ok(
  !pr.obraz.chyba && pr.obraz.jas > 10 && pr.obraz.src === 'blob:',
  `obrázek z data/ jde číst na plátně (${JSON.stringify(pr.obraz)})`
);

console.log('== Země zblízka');
await page.evaluate(() => {
  const { S, sim } = window.S200;
  S.paused = true;
  S.jd = 2461380.0; /* 2026-12-06 12:00 UT, den nad Evropou a Afrikou */
  sim.updateAll(S.jd);
  S.flyTo(sim.idx.get('earth'));
});
await page.waitForFunction(() => !window.S200.S.flying(), null, { timeout: 90000 });
await page.waitForTimeout(4000);
await page.screenshot({ path: path.join(out, 'zeme.jpg'), type: 'jpeg', quality: 82 });
const st = await sharp(path.join(out, 'zeme.jpg')).extract({ left: 440, top: 230, width: 400, height: 300 }).stats();
const sd = st.channels.slice(0, 3).reduce((a, c) => a + c.stdev, 0) / 3;
ok(sd > 12, `Země má mapu – obraz není jednolitý (směrodatná odchylka ${sd.toFixed(1)})`);

console.log('== přistání na Měsíci (výšková mapa fetchem, mapa půdy obrázkem)');
await page.evaluate(() => {
  const { S, sim } = window.S200;
  const i = sim.idx.get('moon');
  S.krajina.prep(i);
  S.flyTo(i);
});
await page.waitForFunction(() => !window.S200.S.flying(), null, { timeout: 90000 });
await page.evaluate(() => window.S200.povrch.pick(window.S200.sim.idx.get('moon')));
await page.waitForFunction(() => (window.S200.povrch.pickState() || {}).phase === 'vyber', null, { timeout: 30000 });
await page.evaluate(() => window.S200.povrch.land());
await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 60000 });
await page.waitForTimeout(6000);
await page.screenshot({ path: path.join(out, 'mesic_povrch.jpg'), type: 'jpeg', quality: 82 });
const zdroje = await page.evaluate(() => window.S200_SLOZKA.nacteno());
const typ = (re) => zdroje.filter((u) => re.test(u)).length;
console.log(
  `    načteno z data/ (zavaděč): ${zdroje.length} (mapy ${typ(/^maps\/[^/]+$/)}, výškové ${typ(/^maps\/dem\//)}, velké ${typ(/^maps\/hi\//)}, dlaždice ${typ(/^maps\/l2\//)}, hudba ${typ(/^music\//)}, zvuky ${typ(/^zvuky\//)})`
);
ok(typ(/^maps\/dem\//) > 0, 'výšková mapa Měsíce načtená (fetch)');
ok(typ(/^zvuky\//) > 0, 'zvuky načtené');
ok(
  await page.evaluate(() => !!window.S200.S.surf && window.S200.S.surf.i === window.S200.sim.idx.get('moon')),
  'stojím na Měsíci'
);

console.log('== hudba');
const hudba = fs.readdirSync(path.join(dir, 'data/music'))[0].replace(/\.js$/, '');
const mu2 = await page.evaluate(async (f) => {
  const q = await fetch('music/' + f);
  const b = await q.arrayBuffer(),
    bajtu = b.byteLength; /* decodeAudioData buffer odpojí */
  const a = await new AudioContext().decodeAudioData(b);
  return { bajtu, s: Math.round(a.duration) };
}, hudba);
ok(mu2.bajtu > 100000 && mu2.s > 30, `hudba ${hudba}: ${mu2.bajtu} B, ${mu2.s} s (dekódováno)`);

console.log('== ☰ → 📷 Zapnout Screenshoter (ze souboru: paměť prohlížeče)');
await page.evaluate(() => window.S200.povrch.exit({ now: true }));
await page.waitForTimeout(1500);
await page.click('#tools [data-a="more"]');
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(out, 'menu.jpg'), type: 'jpeg', quality: 82 });
ok(
  await page.evaluate(() => document.querySelector('#more').lastElementChild.textContent === '📷 Zapnout Screenshoter'),
  'poslední položka ☰ „📷 Zapnout Screenshoter“'
);
await page.click('#b-scrsh');
await page.waitForFunction(() =>
  document.getElementById('screenshoter-ui')?.shadowRoot.querySelector('.p [data-a="start"]')
);
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(out, 'panel.jpg'), type: 'jpeg', quality: 82 });
await page.evaluate(() =>
  document.getElementById('screenshoter-ui').shadowRoot.querySelector('.p [data-a="start"]').click()
);
await page.waitForFunction(() => Screenshoter.state().on);
await page.evaluate(() => Screenshoter.panel());
await page.mouse.move(640, 380);
await page.waitForTimeout(200);
await page.keyboard.press('ControlRight');
await page.waitForFunction(() => Screenshoter.state().n === 1, null, { timeout: 60000 });
const sn = await page.evaluate(async () => {
  await Screenshoter.hotovo();
  const f = await Screenshoter.files();
  return f.map((x) => x.name + ' ' + x.blob.size);
});
ok(
  sn.some((s) => /_001_S200_l-p\.png \d{5,}/.test(s)),
  'snímek uložen (' + sn.join(', ') + ')'
);
await page.click('#tools [data-a="more"]');
await page.waitForTimeout(300);
await page.click('#b-scrsh');
await page.waitForFunction(() => !Screenshoter.state().zapnuto, null, { timeout: 20000 });
ok(!(await page.evaluate(() => document.getElementById('screenshoter-ui'))), 'vypnuto: 📷 ani panel nezůstaly');

/* skript s daty se po načtení odstraní (na konci, až doběhne, co se ještě načítá) */
const skr = await page
  .waitForFunction(() => document.querySelectorAll('script[src^="data/"]').length === 0, null, { timeout: 30000 })
  .then(
    () => 0,
    () => page.evaluate(() => document.querySelectorAll('script[src^="data/"]').length)
  );
ok(skr === 0, `obalené skripty se po načtení odstraní (zbývá ${skr})`);
const vlastni = errs.filter((e) => !/GPU stall|GL Driver|KHR_parallel/.test(e));
ok(vlastni.length === 0, 'bez chyb stránky ' + vlastni.join(' | '));
const fd = failed.filter((u) => u.includes('/data/'));
ok(fd.length === 0, 'žádný chybějící soubor v data/ ' + fd.join(' | '));
console.log(
  '    ostatní neúspěšné požadavky:',
  failed
    .filter((u) => !u.includes('/data/'))
    .slice(0, 5)
    .join(' | ') || '—'
);
await browser.close();
console.log(`\n${n - bad}/${n} v pořádku`);
process.exit(bad ? 1 : 0);
