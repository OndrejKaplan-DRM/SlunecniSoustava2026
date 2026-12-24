// Zkouška verze ve složce (2.5–2.6, tools/build/build_slozka.mjs): spustí index.html ze souboru (file://, bez serveru) a ověří,
// že data z data/<cesta>.js dojdou fetchem i obrázkem (obrázek nečistí plátno), Země má mapu, na Měsíci se přistane
// (výšková mapa fetchem, mapa půdy obrázkem), hudba a zvuky se načtou, ☰ → 📷 Zapnout Screenshoter (0.3) vybere složku
// aplikace, udělá snímky WebP, ve kterých nic nechybí (karta, fotografie z oblohy), a vypne se. Uloží snímky pro mřížku.
// Použití: node tools/test/t_slozka.mjs [složka aplikace] [složka pro snímky]
//          CHROME=1 xvfb-run -a node tools/test/t_slozka.mjs …   (skutečný Google Chrome)
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const dir = path.resolve(process.argv[2] || '/tmp/S200_slozka/SlunecniSoustava200_v2_6'),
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
  await page.evaluate(() => window.S200.S.krajina.state().skeny),
  'skeny povrchů (reliéf kamenů a půdy) načtené ze složky'
);
ok(
  await page.evaluate(() => !!window.S200.S.surf && window.S200.S.surf.i === window.S200.sim.idx.get('moon')),
  'stojím na Měsíci'
);

console.log('== 3.2: město a duny z povrchu, obrazy příběhu');
for (const [jm, la, lo, f] of [
  ['praha', 50.09, 14.42, (z) => z.budovy && z.budovy.n > 1000],
  ['duny', 20.5, 50, (z) => z.erg > 1.5],
]) {
  await page.evaluate(
    async ([la, lo]) => {
      const { S, sim, povrch } = window.S200,
        i = sim.idx.get('earth');
      if (S.surf) povrch.exit({ now: true });
      S.paused = true;
      S.jd = 2461222.9 - lo / 360;
      sim.updateAll(S.jd);
      S.jump(i);
      await S.krajina.prep(i);
      povrch.enter(i, la, lo, { el: 4 });
    },
    [la, lo]
  );
  await page.waitForTimeout(6000);
  await page.screenshot({ path: path.join(out, `povrch_${jm}.jpg`), type: 'jpeg', quality: 82 });
  const z = await page.evaluate(() => window.S200.S.krajina.state());
  ok(f(z), `${jm}: krajina stojí (${jm === 'praha' ? (z.budovy || {}).n + ' domů' : 'písečné moře ' + z.erg})`);
}
const kr = await page.evaluate(() => window.S200_SLOZKA.nacteno());
ok(
  ['krajina/fasady.webp', 'krajina/duny.png', 'krajina/koppen.png'].every((f) => kr.includes(f)),
  'fasády, duny a podnebí načtené ze složky'
);
await page.evaluate(() => {
  window.S200.povrch.exit({ now: true });
  window.S200.vyprava.spust('p16', 1, 2);
});
await page.waitForFunction(() => window.S200.vyprava.stav().stav === 'hraje', null, { timeout: 60000 });
await page.waitForTimeout(9000);
await page.screenshot({ path: path.join(out, 'pribeh_p16.jpg'), type: 'jpeg', quality: 82 });
const pb = await page.evaluate(() => ({ st: window.S200.vyprava.stav(), n: window.S200_SLOZKA.nacteno() }));
ok(
  pb.st.c === 'p16' && pb.n.some((f) => /^obr\//.test(f)) && pb.n.some((f) => /^vo\//.test(f)),
  `příběh P16 hraje ze složky (obrazů ${pb.n.filter((f) => /^obr\//.test(f)).length}, nahrávek ${pb.n.filter((f) => /^vo\//.test(f)).length})`
);
await page.evaluate(() => window.S200.vyprava.konec && window.S200.vyprava.konec());
await page.waitForTimeout(1500);
/* P17: obrazy, hlas a skutečné Slunce ve filtru H-alfa ze složky */
await page.evaluate(() => window.S200.vyprava.spust('p17', 1, 1));
await page.waitForFunction(() => window.S200.vyprava.stav().stav === 'hraje', null, { timeout: 60000 });
await page.waitForTimeout(8000);
await page.screenshot({ path: path.join(out, 'pribeh_p17.jpg'), type: 'jpeg', quality: 82 });
const pe = await page.evaluate(() => ({ st: window.S200.vyprava.stav(), n: window.S200_SLOZKA.nacteno() }));
const peHlas = pe.n.filter((f) => /^vo\//.test(f) && !pb.n.includes(f)).length;
ok(
  pe.st.c === 'p17' && pe.n.some((f) => /^obr\/p17_/.test(f)) && peHlas > 0,
  `příběh P17 hraje ze složky (obrazů ${pe.n.filter((f) => /^obr\/p17_/.test(f)).length}, nahrávek ${peHlas})`
);
await page.evaluate(() => {
  window.S200.vyprava.konec && window.S200.vyprava.konec();
  window.S200.S.filtrPredem(1);
});
await page.waitForTimeout(4000);
const sl = await page.evaluate(() => window.S200_SLOZKA.nacteno().filter((f) => /slunce_(ha|prot)/.test(f)));
ok(sl.length >= 2, `Slunce v H-alfa ze složky: ${sl.join(', ')}`);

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

console.log('== ☰ → 📷 Zapnout Screenshoter 0.3 (výběr složky aplikace v témže kliknutí)');
/* Skutečný výběr složky Playwright neovládne: showDirectoryPicker vrátí složku v paměti, která vypadá jako složka
   aplikace (je v ní index.html). Zkouší se tok S200 → Screenshoter: kotva, Screenshots/, zápis WebP a věrnost obrazu. */
await page.evaluate(() => {
  const dir = (name) => {
    const d = {
      kind: 'directory',
      name,
      ch: new Map(),
      async getDirectoryHandle(n, o) {
        let x = d.ch.get(n);
        if (!x) {
          if (!(o && o.create)) throw new DOMException('není', 'NotFoundError');
          d.ch.set(n, (x = dir(n)));
        }
        if (x.kind !== 'directory') throw new DOMException('soubor', 'TypeMismatchError');
        return x;
      },
      async getFileHandle(n, o) {
        let x = d.ch.get(n);
        if (!x) {
          if (!(o && o.create)) throw new DOMException('není', 'NotFoundError');
          d.ch.set(n, (x = file(n)));
        }
        if (x.kind !== 'file') throw new DOMException('složka', 'TypeMismatchError');
        return x;
      },
      async *entries() {
        for (const e of [...d.ch]) yield e;
      },
      async queryPermission() {
        return 'granted';
      },
      async requestPermission() {
        return 'granted';
      },
    };
    return d;
  };
  const file = (name) => {
    const f = {
      kind: 'file',
      name,
      blob: new Blob([]),
      async getFile() {
        return new File([f.blob], name, { type: f.blob.type });
      },
      async createWritable() {
        const parts = [];
        return {
          async write(b) {
            parts.push(b);
          },
          async close() {
            f.blob = new Blob(parts, { type: (parts[0] && parts[0].type) || '' });
          },
        };
      },
    };
    return f;
  };
  const app = dir('SlunecniSoustava200_v2_6');
  app.ch.set('index.html', file('index.html'));
  window.__app = app;
  window.__vyber = 0;
  window.showDirectoryPicker = async () => (window.__vyber++, app);
});
await page.evaluate(() => window.S200.povrch.exit({ now: true }));
await page.waitForTimeout(1500);
await page.click('#tools [data-a="more"]');
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(out, 'menu.jpg'), type: 'jpeg', quality: 82 });
ok(
  await page.evaluate(
    () => [...document.querySelectorAll('#more button')].pop().textContent === '📷 Zapnout Screenshoter'
  ),
  'poslední položka ☰ „📷 Zapnout Screenshoter“'
);
await page.click('#b-scrsh');
await page.waitForFunction(() => window.Screenshoter && Screenshoter.state().on, null, { timeout: 20000 });
const zap = await page.evaluate(() => ({
  vyber: window.__vyber,
  shots: window.__app.ch.has('Screenshots'),
  popisek: document.querySelector('#b-scrsh').textContent,
  st: Screenshoter.state(),
}));
ok(
  zap.vyber === 1 && zap.shots && zap.popisek === '📷 Vypnout Screenshoter',
  `jedno kliknutí: výběr složky aplikace → Screenshots/ vytvořena, nahrává se, popisek „${zap.popisek}“`
);
/* ověření snímku: WebP, metadata XMP, režim vykreslení a co v obraze chybí */
const cti = (jm) =>
  page.evaluate(async (jm) => {
    await Screenshoter.hotovo();
    const f = (await Screenshoter.files()).find((x) => x.name.includes(jm) && x.name.endsWith('.webp'));
    if (!f) return { chyba: 'není ' + jm + ' v ' + (await Screenshoter.files()).map((x) => x.name).join(',') };
    const u8 = new Uint8Array(await f.blob.arrayBuffer()),
      dv = new DataView(u8.buffer),
      s4 = (o) => String.fromCharCode(...u8.subarray(o, o + 4));
    let i = 12,
      meta = null;
    while (i + 8 <= u8.length) {
      const len = dv.getUint32(i + 4, true);
      if (s4(i) === 'XMP ') {
        const x = new TextDecoder().decode(u8.subarray(i + 8, i + 8 + len)),
          m = /<scr:meta>([\s\S]*)<\/scr:meta>/.exec(x);
        if (m) meta = JSON.parse(m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
      }
      i += 8 + len + (len & 1);
    }
    let b64 = '';
    for (let k = 0; k < u8.length; k += 8192) b64 += String.fromCharCode(...u8.subarray(k, k + 8192));
    const sh = window.__app.ch.get('Screenshots'),
      rel = sh && [...sh.ch.values()][0];
    return {
      name: f.name,
      riff: s4(0) + s4(8),
      zach: meta && meta.zachyceni,
      vSlozce: !!(rel && rel.ch.has(f.name)),
      b64: btoa(b64),
    };
  }, jm);
const snimek = async (jm, co) => {
  await page.mouse.move(640, 380);
  await page.waitForTimeout(200);
  await page.keyboard.press('ControlRight');
  await page.waitForFunction((k) => Screenshoter.state().n >= k, Number(jm.slice(1, 4)), { timeout: 60000 });
  const r = await cti(jm);
  if (r.b64) fs.writeFileSync(path.join(out, 'scr' + jm.replace(/_$/, '') + '.webp'), Buffer.from(r.b64, 'base64'));
  const z = r.zach || {};
  ok(
    r.riff === 'RIFFWEBP' && r.vSlozce,
    `${co}: snímek ${r.name || r.chyba} je WebP v Screenshots/<relace>/ (${r.b64 ? Math.round((r.b64.length * 0.75) / 1024) : 0} kB)`
  );
  ok(
    z.rezim === 'svg' && !z.vynechano,
    `${co}: vykreslení „${z.rezim}“, vynecháno ${z.vynechano || 0} (zachycení ${z.t_ms} ms)`
  );
};
await snimek('_001_', 'karta Měsíce');
/* fotografie objektu (sky/) a celá obloha s Mléčnou dráhou (pozadí z atributu style) */
await page.evaluate(() => {
  const S = window.S200.S;
  S.jump(window.S200.sim.idx.get('earth'));
  S.cam.alt = S.cam.altT = 60000;
  window.S200.obloha.fast(true);
  window.S200.obloha.open('m42');
});
await page.waitForFunction(() => !!document.querySelector('#dss [data-t="kde"]'), null, { timeout: 20000 });
await page.evaluate(() => document.querySelector('#dss [data-t="kde"]').click());
await page
  .waitForFunction(
    () => {
      const sky = document.querySelector('.ss-sky'),
        im = [...document.querySelectorAll('#dss img')];
      return (
        sky &&
        /^url\("data:image\/webp/.test(sky.style.backgroundImage) &&
        im.length &&
        im.every((i) => i.src.startsWith('blob:') && i.complete && i.naturalWidth > 1)
      );
    },
    null,
    { timeout: 20000 }
  )
  .catch(() => {});
const ob = await page.evaluate(() => ({
  sky: (document.querySelector('.ss-sky') || { style: {} }).style.backgroundImage.slice(0, 22),
  img: [...document.querySelectorAll('#dss img')].map((i) => i.src.slice(0, 5) + (i.naturalWidth > 1 ? '✓' : '✗')),
}));
ok(
  ob.sky.startsWith('url("data:image/webp;') && ob.img.length > 0 && ob.img.every((x) => x === 'blob:✓'),
  `obloha ze složky: Mléčná dráha jako data URL, fotografie ${ob.img.length}× blob (${ob.img.join(' ')})`
);
await page.screenshot({ path: path.join(out, 'obloha_kde.jpg'), type: 'jpeg', quality: 82 });
await snimek('_002_', 'M 42 „Kde to je“');
await page.evaluate(() => window.S200.obloha.close());
await page.waitForTimeout(500);
await page.click('#tools [data-a="more"]');
await page.waitForTimeout(300);
await page.click('#b-scrsh');
await page.waitForFunction(() => !Screenshoter.state().zapnuto, null, { timeout: 20000 });
ok(
  await page.evaluate(
    () =>
      !document.getElementById('screenshoter-ui') &&
      document.querySelector('#b-scrsh').textContent === '📷 Zapnout Screenshoter'
  ),
  'vypnuto: 📷 nezůstal, popisek zpět „Zapnout“'
);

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
