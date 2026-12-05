// Zkouška verze 2.4b a 2.5: nahrávání testu (Screenshoter). Bez ?nahravani se nic neukáže; s ním panel, pravý Ctrl = snímek
// se stavem aplikace (okna, úkaz, čas modelu) a s tím, co je pod kurzorem (pás úplného zatmění v kresbě úkazu),
// složený obraz scény není černý, tajné menu nahrávání zapne. Složka AppScrnShts = soukromý souborový systém prohlížeče.
// 2.5: poslední položka ☰ zapne a vypne Screenshoter, 5 cyklů: pravý Ctrl = právě 1 snímek, posluchače na window se nehromadí,
// po vypnutí pravý Ctrl nic neudělá; #nahravani zapne panel jako ?nahravani.
// Použití: node tools/test/t_nahravani.mjs [složka pro snímky]
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json' };
const srv = http
  .createServer((q, r) => {
    const f = path.join('dist', decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
    fs.readFile(f, (e, d) => {
      if (e) {
        r.writeHead(404);
        r.end();
      } else {
        r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
        r.end(d);
      }
    });
  })
  .listen(0);
const out = process.argv[2] || '/tmp/t_nahravani';
fs.mkdirSync(out, { recursive: true });
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) bad++;
  console.log(`  ${c ? 'ok  ' : 'FAIL'} ${m}`);
};
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const base = `http://localhost:${srv.address().port}/`;
const open = async (q) => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 640 } });
  /* čistý počet posluchačů na window (přidané − odebrané): Screenshoter je smí mít jen, dokud je zapnutý */
  await page.addInitScript(() => {
    const add = EventTarget.prototype.addEventListener,
      rem = EventTarget.prototype.removeEventListener;
    window.__wl = 0;
    EventTarget.prototype.addEventListener = function (t, f, o) {
      if (this === window) window.__wl++;
      return add.call(this, t, f, o);
    };
    EventTarget.prototype.removeEventListener = function (t, f, o) {
      if (this === window) window.__wl--;
      return rem.call(this, t, f, o);
    };
  });
  const errs = [];
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await page.goto(base + q);
  await page.waitForFunction(() => window.S200, null, { timeout: 30000 });
  await page.evaluate(() => document.querySelector('#sp-go').click());
  await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 60000 });
  return { page, errs };
};

console.log('== bez ?nahravani');
{
  const { page, errs } = await open('');
  await page.keyboard.press('ControlRight');
  await page.waitForTimeout(500);
  ok(!(await page.evaluate(() => document.getElementById('screenshoter-ui'))), 'Screenshoter se neukáže');
  ok(!(await page.evaluate(() => window.Screenshoter.state().on)), 'pravý Ctrl nic neudělá');
  console.log('== tajné menu → 📷 Nahrávání testu');
  await page.keyboard.press('Backquote');
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('#dev [data-d="nahr"]').click());
  await page.waitForTimeout(500);
  ok(
    await page.evaluate(() => !!document.getElementById('screenshoter-ui')?.shadowRoot.querySelector('.p')),
    'tajné menu otevře panel Screenshoteru'
  );
  ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
  await page.close();
}

console.log('== 2.5: ☰ → 📷 Zapnout / Vypnout Screenshoter, 5 cyklů');
{
  const { page, errs } = await open('');
  const ui = () => page.evaluate(() => !!document.getElementById('screenshoter-ui'));
  const label = () => page.evaluate(() => document.getElementById('b-scrsh').textContent);
  const menu = async () => {
    await page.click('#tools [data-a="more"]');
    await page.waitForTimeout(250);
    await page.click('#b-scrsh');
  };
  ok(
    await page.evaluate(() => document.querySelector('#more').lastElementChild.id === 'b-scrsh'),
    'položka je v ☰ poslední'
  );
  ok((await label()) === '📷 Zapnout Screenshoter', 'popisek „Zapnout“');
  await page.waitForTimeout(1500);
  const wl0 = await page.evaluate(() => window.__wl);
  let jeden = 0,
    vyp = 0,
    lab = 0,
    nic = 0,
    wlMax = 0;
  for (let k = 0; k < 5; k++) {
    await menu();
    await page.waitForFunction(() => Screenshoter.state().zapnuto && document.getElementById('screenshoter-ui'));
    await page.waitForTimeout(200);
    if ((await label()) === '📷 Vypnout Screenshoter') lab++;
    if (k === 0)
      await page.evaluate(async () => {
        const d = await navigator.storage.getDirectory();
        for await (const [x] of d.entries()) await d.removeEntry(x, { recursive: true });
        await Screenshoter.useFolder(d);
      });
    /* ▶ Začít nahrávat v panelu */
    await page
      .waitForFunction(
        () => document.getElementById('screenshoter-ui')?.shadowRoot.querySelector('.p [data-a="start"]'),
        null,
        { timeout: 10000 }
      )
      .catch(async () =>
        console.log(
          '    panel:',
          await page.evaluate(() => document.getElementById('screenshoter-ui')?.shadowRoot.innerHTML.slice(-900))
        )
      );
    await page.evaluate(() =>
      document.getElementById('screenshoter-ui').shadowRoot.querySelector('[data-a="start"]').click()
    );
    await page.waitForFunction(() => Screenshoter.state().on);
    await page.evaluate(() => Screenshoter.panel()); /* zavřít panel */
    await page.mouse.move(400 + k * 20, 300);
    await page.waitForTimeout(150);
    await page.keyboard.press('ControlRight');
    await page.waitForFunction(() => Screenshoter.state().n >= 1, null, { timeout: 60000 });
    await page.evaluate(() => Screenshoter.hotovo());
    await page.waitForTimeout(400);
    if ((await page.evaluate(() => Screenshoter.state().n)) === 1) jeden++;
    wlMax = Math.max(wlMax, await page.evaluate(() => window.__wl));
    await menu();
    await page.waitForFunction(() => !Screenshoter.state().zapnuto, null, { timeout: 20000 });
    await page.waitForTimeout(300);
    if (!(await ui()) && (await label()) === '📷 Zapnout Screenshoter') vyp++;
    const n0 = await page.evaluate(() => Screenshoter.state().n);
    await page.keyboard.press('ControlRight');
    await page.waitForTimeout(400);
    if ((await page.evaluate(() => Screenshoter.state().n)) === n0 && !(await ui())) nic++;
  }
  const wl1 = await page.evaluate(() => window.__wl);
  ok(lab === 5, `po zapnutí popisek „Vypnout“ (${lab}/5)`);
  ok(jeden === 5, `jeden stisk pravého Ctrl = právě 1 snímek (${jeden}/5)`);
  ok(vyp === 5, `vypnutí odstraní 📷 i panel a vrátí popisek (${vyp}/5)`);
  ok(nic === 5, `vypnutý: pravý Ctrl nic neudělá (${nic}/5)`);
  ok(wl1 === wl0, `posluchače na window se nehromadí (${wl0} → zapnuto ${wlMax} → ${wl1})`);
  const sn = await page.evaluate(async () => (await Screenshoter.files()).length);
  const slozky = await page.evaluate(async () => {
    const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('AppScrnShts');
    let n = 0;
    for await (const [, h] of d.entries()) if (h.kind === 'directory') n++;
    return n;
  });
  ok(slozky === 5, `každé zapnutí = nová relace ve vlastní složce (${slozky}; souborů poslední relace ${sn})`);
  ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
  await page.close();
}

console.log('== #nahravani');
{
  const { page, errs } = await open('#nahravani');
  await page.waitForTimeout(500);
  ok(
    await page.evaluate(() => !!document.getElementById('screenshoter-ui')?.shadowRoot.querySelector('.p')),
    '#nahravani otevře panel'
  );
  ok(
    (await page.evaluate(() => document.getElementById('b-scrsh').textContent)) === '📷 Vypnout Screenshoter',
    'popisek v ☰ „Vypnout“'
  );
  ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
  await page.close();
}

console.log('== ?nahravani: zatmění Slunce 2027, kurzor nad pásem úplnosti');
{
  const { page, errs } = await open('?nahravani');
  ok(
    await page.evaluate(() => !!document.getElementById('screenshoter-ui')?.shadowRoot.querySelector('.p')),
    'úvodní panel'
  );
  await page.evaluate(async () => {
    const d = await navigator.storage.getDirectory();
    for await (const [k] of d.entries()) await d.removeEntry(k, { recursive: true });
    await Screenshoter.useFolder(d);
    Screenshoter.begin();
    Screenshoter.panel(); /* zavřít */
  });
  await page.evaluate(() => {
    S200.uk.card('s2027');
    S200.uk.show();
  });
  await page.waitForFunction(() => !S200.S.cam.fly && S200.uk.state().track > 1, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  /* sonda v mřížce bodů: kde leží pás úplného zatmění */
  const hits = await page.evaluate(async () => {
    const pts = [];
    for (let y = 60; y < 600; y += 12) for (let x = 20; x < 980; x += 12) pts.push({ x, y, hits: [] });
    S200.S.probe = pts;
    S200.S.wake();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await new Promise((r) => requestAnimationFrame(r));
    S200.S.probe = null;
    const by = {};
    for (const p of pts) for (const h of p.hits) (by[h] = by[h] || []).push([p.x, p.y]);
    return by;
  });
  console.log(
    '    zóny:',
    Object.entries(hits)
      .map(([k, v]) => `${k} (${v.length})`)
      .join(', ')
  );
  const pas = hits['pás úplného zatmění'] || [];
  ok(pas.length > 3, 'sonda najde pás úplného zatmění');
  /* bod pásu, který není zároveň místem úkazu ani osou */
  const pt = pas[Math.floor(pas.length / 2)] || [500, 320];
  await page.mouse.move(pt[0], pt[1]);
  await page.waitForTimeout(300);
  await page.keyboard.press('ControlRight');
  await page.waitForFunction(() => Screenshoter.state().n === 1, null, { timeout: 60000 });
  const r = await page.evaluate(async () => {
    await Screenshoter.hotovo();
    const fs = await Screenshoter.files(),
      j = JSON.parse(await fs.find((f) => f.name.endsWith('.json')).blob.text()),
      png = fs.find((f) => f.name.endsWith('.png')),
      bm = await createImageBitmap(png.blob),
      c = new OffscreenCanvas(bm.width, bm.height),
      g = c.getContext('2d');
    g.drawImage(bm, 0, 0);
    const d = g.getImageData(0, 0, bm.width, bm.height).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 4 * 97) s += d[i] + d[i + 1] + d[i + 2];
    const u8 = new Uint8Array(await png.blob.arrayBuffer());
    let b64 = '';
    for (let i = 0; i < u8.length; i += 8192) b64 += String.fromCharCode(...u8.subarray(i, i + 8192));
    return { j, jas: s / (d.length / (4 * 97)) / 3, b64: btoa(b64) };
  });
  fs.writeFileSync(path.join(out, 'snimek_zatmeni.png'), Buffer.from(r.b64, 'base64'));
  fs.writeFileSync(path.join(out, 'snimek_zatmeni.json'), JSON.stringify(r.j, null, 1));
  const st = r.j.aplikace.stav,
    pod = r.j.kurzor.pod;
  console.log('    soubor:', r.j.soubor);
  console.log('    stav:', JSON.stringify(st));
  console.log('    pod kurzorem:', JSON.stringify(pod));
  ok(/^ScrnSht-\d{4}-\d\d-\d\d_\d\d-\d\d-\d\da_001_S200_[a-z]-p\.png$/.test(r.j.soubor), 'název souboru');
  ok(st && st.okna.some((o) => o.startsWith('karta úkazu')), 'stav: otevřená karta úkazu');
  ok(st.ukaz && st.ukaz.id === 's2027', 'stav: úkaz s2027');
  ok(/^2027-08-02/.test(st.cas_modelu), 'stav: čas modelu 2. 8. 2027 ' + st.cas_modelu);
  ok(st.ohnisko === 'Země' && st.rezim === 'vesmír', 'stav: ohnisko Země, režim vesmír');
  ok(
    pod && pod.aplikace && (pod.aplikace.co || []).includes('pás úplného zatmění'),
    'pod kurzorem: pás úplného zatmění'
  );
  ok(r.j.zachyceni.rezim === 'slozeni' && r.jas > 8, `složený obraz scény není černý (jas ${r.jas.toFixed(1)})`);
  ok(/Verze 2\.5/.test(r.j.aplikace.verze || ''), 'verze aplikace ' + r.j.aplikace.verze);
  const log = await page.evaluate(async () =>
    (await (await Screenshoter.files()).find((f) => f.name === 'relace.jsonl').blob.text())
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
  );
  ok(log.some((e) => e.typ === 'snimek') && log[0].typ === 'start', 'záznam relace');
  ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
  await page.close();
}
await browser.close();
srv.close();
console.log(`\n${n - bad}/${n} v pořádku`);
process.exit(bad ? 1 : 0);
