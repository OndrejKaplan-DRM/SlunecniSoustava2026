// Zkouška verze 2.4b–2.6: nahrávání testu (Screenshoter). Bez ?nahravani se nic neukáže; s ním panel, pravý Ctrl = snímek
// se stavem aplikace (okna, úkaz, čas modelu) a s tím, co je pod kurzorem (pás úplného zatmění v kresbě úkazu),
// složený obraz scény není černý, tajné menu nahrávání zapne. Složka AppScrnShts = soukromý souborový systém prohlížeče.
// 2.5: poslední položka ☰ zapne a vypne Screenshoter, 5 cyklů: pravý Ctrl = právě 1 snímek, posluchače na window se nehromadí,
// po vypnutí pravý Ctrl nic neudělá; #nahravani zapne panel jako ?nahravani.
// 2.6 (Screenshoter 0.3.0): zapnutí rovnou nahrává, složka aplikace → Screenshots/, snímek WebP s XMP vykreslený přes SVG
// (rezim 'svg', nic vynechaného), dvojí ťuknutí pravým Ctrl = série s klipem WebM.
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

/* uložená složka „aplikace“ v soukromém souborovém systému prohlížeče (jako by ji Ondřej jednou vybral) */
const seed = (page) =>
  page.evaluate(async () => {
    const d = await navigator.storage.getDirectory();
    for await (const [k] of d.entries()) await d.removeEntry(k, { recursive: true });
    const app = await d.getDirectoryHandle('SlunecniSoustava200', { create: true });
    await app.getFileHandle('index.html', { create: true });
    await S200.nahravani.start({ vybratSlozku: false });
    const kam = await Screenshoter.useFolder(app);
    await Screenshoter.vypni();
    return kam;
  });
/* WebP: příznaky VP8X a metadata z bloku XMP; jas obrazu */
const ctiWebp = (page, jm) =>
  page.evaluate(async (jm) => {
    const f = (await Screenshoter.files()).find((x) => x.name.includes(jm) && x.name.endsWith('.webp'));
    if (!f) return null;
    const u8 = new Uint8Array(await f.blob.arrayBuffer()),
      dv = new DataView(u8.buffer),
      s4 = (o) => String.fromCharCode(...u8.subarray(o, o + 4));
    let i = 12,
      meta = null,
      flags = 0;
    while (i + 8 <= u8.length) {
      const len = dv.getUint32(i + 4, true);
      if (s4(i) === 'VP8X') flags = u8[i + 8];
      if (s4(i) === 'XMP ') {
        const x = new TextDecoder().decode(u8.subarray(i + 8, i + 8 + len)),
          m = /<scr:meta>([\s\S]*)<\/scr:meta>/.exec(x);
        if (m) meta = JSON.parse(m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
      }
      i += 8 + len + (len & 1);
    }
    const bm = await createImageBitmap(f.blob),
      c = new OffscreenCanvas(bm.width, bm.height),
      g = c.getContext('2d');
    g.drawImage(bm, 0, 0);
    const d = g.getImageData(0, 0, bm.width, bm.height).data;
    let s = 0;
    for (let k = 0; k < d.length; k += 4 * 97) s += d[k] + d[k + 1] + d[k + 2];
    let b64 = '';
    for (let k = 0; k < u8.length; k += 8192) b64 += String.fromCharCode(...u8.subarray(k, k + 8192));
    return {
      name: f.name,
      riff: s4(0) + s4(8),
      flags,
      meta,
      jas: s / (d.length / (4 * 97)) / 3,
      b64: btoa(b64),
      w: bm.width,
    };
  }, jm);
const zaznam = (page) =>
  page.evaluate(async () => {
    const f = (await Screenshoter.files()).find((x) => x.name === 'relace.jsonl');
    return f
      ? (await f.blob.text())
          .trim()
          .split('\n')
          .map((l) => JSON.parse(l))
      : [];
  });

console.log('== bez ?nahravani');
{
  const { page, errs } = await open('');
  await page.keyboard.press('ControlRight');
  await page.waitForTimeout(500);
  ok(!(await page.evaluate(() => document.getElementById('screenshoter-ui'))), 'Screenshoter se neukáže');
  ok(!(await page.evaluate(() => window.Screenshoter.state().zapnuto)), 'pravý Ctrl nic neudělá');
  const kam = await seed(page);
  ok(/^SlunecniSoustava200\/Screenshots\//.test(kam), 'vybraná složka aplikace → Screenshots/ (' + kam + ')');
  console.log('== tajné menu → 📷 Nahrávání testu (uložená složka, bez dialogu)');
  await page.keyboard.press('Backquote');
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('#dev [data-d="nahr"]').click());
  await page.waitForFunction(() => Screenshoter.state().on, null, { timeout: 10000 }).catch(() => {});
  const st = await page.evaluate(() => Screenshoter.state());
  ok(st.zapnuto && st.on && st.ulozeni === 'slozka', `tajné menu rovnou nahrává do složky (${st.ulozeni}, ${st.kam})`);
  await page.evaluate(() => Screenshoter.vypni());
  ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
  await page.close();
}

console.log('== 2.6: ☰ → 📷 Zapnout / Vypnout Screenshoter, 5 cyklů');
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
    await page.evaluate(() => [...document.querySelectorAll('#more button')].pop().id === 'b-scrsh'),
    'položka je v ☰ poslední'
  );
  ok((await label()) === '📷 Zapnout Screenshoter', 'popisek „Zapnout“');
  await seed(page);
  await page.waitForTimeout(800);
  const wl0 = await page.evaluate(() => window.__wl);
  let jeden = 0,
    vyp = 0,
    lab = 0,
    nic = 0,
    slozka = 0,
    wlMax = 0;
  for (let k = 0; k < 5; k++) {
    await menu();
    await page.waitForFunction(() => Screenshoter.state().on && document.getElementById('screenshoter-ui'), null, {
      timeout: 10000,
    });
    await page.waitForTimeout(200);
    if ((await label()) === '📷 Vypnout Screenshoter') lab++;
    if ((await page.evaluate(() => Screenshoter.state().ulozeni)) === 'slozka') slozka++;
    await page.mouse.move(400 + k * 20, 300);
    await page.waitForTimeout(150);
    await page.keyboard.press('ControlRight');
    await page.waitForFunction(() => Screenshoter.state().n >= 1, null, { timeout: 60000 });
    await page.waitForTimeout(600); /* okno dvojího ťuknutí (350 ms) */
    await page.evaluate(() => Screenshoter.hotovo());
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
  ok(slozka === 5, `zapnutí z menu rovnou nahrává do uložené složky, bez Začít (${slozka}/5)`);
  ok(jeden === 5, `jeden stisk pravého Ctrl = právě 1 snímek (${jeden}/5)`);
  ok(vyp === 5, `vypnutí odstraní 📷 i panel a vrátí popisek (${vyp}/5)`);
  ok(nic === 5, `vypnutý: pravý Ctrl nic neudělá (${nic}/5)`);
  ok(wl1 === wl0, `posluchače na window se nehromadí (${wl0} → zapnuto ${wlMax} → ${wl1})`);
  const rel = await page.evaluate(async () => {
    const d = await (
      await (await navigator.storage.getDirectory()).getDirectoryHandle('SlunecniSoustava200')
    ).getDirectoryHandle('Screenshots');
    const out = [];
    for await (const [n, h] of d.entries()) if (h.kind === 'directory') out.push(n);
    return out;
  });
  ok(rel.length >= 5, `relace ve SlunecniSoustava200/Screenshots/ (${rel.length})`);
  ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
  await page.close();
}

console.log('== #nahravani (bez kliknutí: bez dialogu, paměť prohlížeče)');
{
  const { page, errs } = await open('#nahravani');
  await page.waitForTimeout(500);
  const st = await page.evaluate(() => Screenshoter.state());
  ok(st.zapnuto && st.on, '#nahravani rovnou nahrává');
  ok(
    (await page.evaluate(() => document.getElementById('b-scrsh').textContent)) === '📷 Vypnout Screenshoter',
    'popisek v ☰ „Vypnout“'
  );
  ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
  await page.close();
}

console.log('== ?nahravani: zatmění Slunce 2027, kurzor nad pásem úplnosti; WebP s XMP; série');
{
  const { page, errs } = await open('?nahravani');
  ok(
    await page.evaluate(() => Screenshoter.state().on && Screenshoter.state().ulozeni === 'pamet'),
    'nahrává do paměti bez dialogu'
  );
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
  const pt = pas[Math.floor(pas.length / 2)] || [500, 320];
  await page.mouse.move(pt[0], pt[1]);
  await page.waitForTimeout(300);
  await page.keyboard.press('ControlRight');
  await page.waitForFunction(() => Screenshoter.state().n === 1, null, { timeout: 60000 });
  await page.waitForTimeout(600);
  await page.evaluate(() => Screenshoter.hotovo());
  const r = await ctiWebp(page, '_001_');
  ok(!!r, 'snímek 001 uložen');
  fs.writeFileSync(path.join(out, 'snimek_zatmeni.webp'), Buffer.from(r.b64, 'base64'));
  fs.writeFileSync(path.join(out, 'snimek_zatmeni.json'), JSON.stringify(r.meta, null, 1));
  const st = r.meta.stav,
    pod = r.meta.kurzor.pod,
    z = r.meta.zachyceni;
  console.log('    soubor:', r.name, '· zachycení:', JSON.stringify(z), '· ms:', JSON.stringify(r.meta.ms));
  console.log('    pod kurzorem:', JSON.stringify(pod));
  ok(/^ScrnSht-\d{4}-\d\d-\d\d_\d\d-\d\d-\d\da_001_S200_[a-z]-p\.webp$/.test(r.name), 'název souboru .webp');
  ok(r.riff === 'RIFFWEBP' && (r.flags & 4) === 4 && !!r.meta, 'WebP s blokem XMP (VP8X příznak 0x04)');
  /* přes http (dist/) je icons.webp samostatný soubor → ikony lišty se nevykreslí; bez vynechaných musí být verze ve složce
     a v jednom souboru (obrázky vložené), viz t_slozka */
  ok(z.rezim === 'svg', `vykreslení přes SVG (vynechano přes http ${z.vynechano || 0})`);
  ok(r.jas > 8, `WebGL scéna ve snímku není černá (jas ${r.jas.toFixed(1)})`);
  ok(st && st.okna.some((o) => o.startsWith('karta úkazu')), 'stav: otevřená karta úkazu');
  ok(st.ukaz && st.ukaz.id === 's2027', 'stav: úkaz s2027');
  ok(/^2027-08-02/.test(st.cas_modelu), 'stav: čas modelu 2. 8. 2027 ' + st.cas_modelu);
  ok(
    pod && pod.aplikace && (pod.aplikace.co || []).includes('pás úplného zatmění'),
    'pod kurzorem: pás úplného zatmění'
  );
  ok(
    (r.meta.aplikace.verze || '').startsWith(
      (fs.readFileSync('dist/index.html', 'utf8').match(/class="ver">(Verze [\d.]+\w?)/) || [])[1]
    ),
    'verze aplikace ' + r.meta.aplikace.verze
  );
  /* série: dvojí ťuknutí */
  await page.mouse.move(500, 320);
  /* ve swiftshaderu je snímek stránky ~0,3–0,5 s a klávesy z Playwrightu přicházejí až po něm → okno dvojího ťuknutí měřené
     v obsluze (performance.now) 350 ms nestačí; pro tuto zkoušku 1,5 s (návrh pro Screenshoter: měřit e.timeStamp) */
  await page.evaluate(async () => {
    await Screenshoter.vypni();
    await S200.nahravani.start({ vybratSlozku: false, dvojklik_ms: 1500 });
  });
  await page.waitForTimeout(800);
  await page.keyboard.press('ControlRight');
  await page.waitForTimeout(40);
  await page.keyboard.press('ControlRight');
  await page.waitForTimeout(250);
  const bezi = await page.evaluate(() => !!Screenshoter.state().serie);
  await page.waitForFunction(() => !Screenshoter.state().serie, null, { timeout: 30000 });
  await page.evaluate(() => Screenshoter.hotovo());
  const log = await zaznam(page),
    se = log.find((e) => e.typ === 'serie');
  console.log('    série:', JSON.stringify(se), '· běžela:', bezi, '· záznam:', log.map((e) => e.typ).join(','));
  const klipB = await page.evaluate(
    async (n) => (await Screenshoter.files()).find((x) => x.name === n)?.blob.size || 0,
    se && se.klip
  );
  ok(
    bezi && !!se && /\.webm$/.test(se.klip || '') && klipB > 5000,
    `dvojí ťuknutí = série s klipem (${se && se.delka_s} s, ${se && se.snimku} sn., ${klipB} B)`
  );
  ok(log[0] && log[0].typ === 'start' && log.some((e) => e.typ === 'snimek'), 'záznam relace');
  ok(errs.length === 0, 'bez chyb stránky ' + errs.join(' | '));
  await page.close();
}
await browser.close();
srv.close();
console.log(`\n${n - bad}/${n} v pořádku`);
process.exit(bad ? 1 : 0);
