// Zkouška 3.0b: výchozí žluté Slunce a bílé na požádání, akce výprav nad (Velká rudá skvrna, Olympus Mons, odvrácená
// strana Měsíce, prstence Saturnu z boku), strana + gamma, velikost (okno porovnání v kině), jas, mřížka.
// Spuštění: node tools/test/t_30b.mjs /tmp/t30b   (snímky + kontroly; vrací kód 1 při chybě)
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const sharp = createRequire(path.resolve('package.json'))('sharp');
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
        r.writeHead(404);
        r.end();
      } else {
        r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
        r.end(d);
      }
    });
  })
  .listen(0);
const out = process.argv[2] || '/tmp/t30b';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errs.push(m.text().slice(0, 300));
});
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200 && window.S200.S, null, { timeout: 30000 });
await page.evaluate(() => document.querySelector('#sp-go') && document.querySelector('#sp-go').click());
await page.waitForTimeout(1500);
const chyby = [];
const ok = (c, t) => {
  if (!c) chyby.push(t);
  console.log((c ? '✓ ' : '✗ ') + t);
};
const snim = (n) => page.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 82 });
const cekej = (ms) => page.waitForTimeout(ms);
/* počkat na konec letu a na mapy */
const priletu = async (max = 20000) => {
  await page.waitForFunction(() => !window.S200.S.flying(), null, { timeout: max });
  await cekej(1800);
};
const ak = (a) => page.evaluate((a) => window.S200.vyprava.akce.proved(a), a);

/* 3.1: tečky na mapách – u remízy derivací (shaders.js, švu délky) braly sousední body různou délku a nejhrubší stupeň mapy:
   Země a Mléčná dráha byly poseté čtverečky. Podíl osamělých bodů v kotouči (o 45 úrovní jiných než medián okolí) pod 0,3 %. */
for (const [id, r] of [
  ['earth', 2.2],
  ['mars', 2.2],
]) {
  await page.evaluate(
    ([id, r]) => {
      const { S, sim } = window.S200,
        i = sim.idx.get(id);
      document.body.classList.add('cine');
      S.paused = true;
      S.jd = 2461389.5;
      S.jump(i);
      S.cam.alt = S.cam.altT = sim.B[i].R * r;
      S.wake();
    },
    [id, r]
  );
  await cekej(3500);
  /* 3.2: bez oblačnosti – drobné kupy ze skutečné mapy oblaků jsou taky osamělé světlé body (1,05 %) a zakryly by vadu švu */
  await page.evaluate((id) => {
    const { S, sim } = window.S200,
      U = S.R[sim.idx.get(id)].U;
    if (id !== 'earth') return;
    U.tCl.value = U.tRel.value;
    U.uClH.value = 0;
    S.wake();
  }, id);
  await cekej(600);
  const b64 = (await page.screenshot({ type: 'png', clip: { x: 500, y: 240, width: 280, height: 280 } })).toString(
    'base64'
  );
  const podil = await page.evaluate(async (b64) => {
    const im = new Image();
    im.src = 'data:image/png;base64,' + b64;
    await im.decode();
    const c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data,
      L = (x, y) => {
        const k = (y * c.width + x) * 4;
        return 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2];
      };
    let n = 0,
      z = 0;
    for (let y = 1; y < c.height - 1; y++)
      for (let x = 1; x < c.width - 1; x++) {
        const o = [];
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) o.push(L(x + i, y + j));
        o.sort((a, b) => a - b);
        z++;
        if (Math.abs(L(x, y) - (o[3] + o[4]) / 2) > 45) n++;
      }
    return n / z;
  }, b64);
  ok(podil < 0.003, `${id}: osamělých bodů na kotouči ${(podil * 100).toFixed(2)} % (tečky z remízy u švu mapy)`);
}
await page.evaluate(() => document.body.classList.remove('cine'));

// 1. Slunce: výchozí žluté, potom bílé
await page.evaluate(() => {
  const { S } = window.S200;
  S.paused = true;
  S.jd = 2461389.5; /* 2026-12-17 */
});
await ak('skok:sun,r=4');
await cekej(2500);
await snim('01_slunce_zlute');
const zl = await page.evaluate(() => window.S200.S.sunWhite);
ok(zl === false, 'Slunce je ve výchozím stavu žluté (sunWhite = false)');
await ak('bila:1');
await cekej(1500);
await snim('02_slunce_bile');
await ak('bila:0');
/* 3.2: filtry H-alfa a 304 Å ze skutečných snímků: načtou se, obraz má barvu filtru a kresbu, po návratu je Slunce zase žluté */
for (const [m, jm] of [
  [1, 'halfa'],
  [2, 'uv'],
]) {
  await page.evaluate((m) => window.S200.S.setSunMode(m), m);
  await page.waitForFunction((m) => window.S200.S.filtrStav(m).podil >= 1, m, { timeout: 60000 }).catch(() => 0);
  const st = await page.evaluate((m) => window.S200.S.filtrStav(m), m);
  ok(st.stav === 'hotovo' && st.podil === 1, `filtr ${jm}: skutečné snímky načtené (${st.stav}, ${st.podil})`);
  await cekej(1200);
  await snim('02_slunce_' + jm);
  const [sx, sy, pr] = await page.evaluate(() => {
    const r = window.S200.S.R[window.S200.S.focus];
    return [r.sx, r.sy, r.pr];
  });
  const px = Math.round(pr * 0.6),
    { data: d } = await sharp(path.join(out, '02_slunce_' + jm + '.jpg'))
      .extract({ left: Math.round(sx) - px, top: Math.round(sy) - px, width: 2 * px, height: 2 * px })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
  const b = { R: 0, G: 0, B: 0, s: 0 },
    n = d.length / 3;
  for (let i = 0; i < d.length; i += 3)
    ((b.R += d[i] / n), (b.G += d[i + 1] / n), (b.B += d[i + 2] / n), (b.s += (d[i] * d[i]) / n));
  b.s = Math.sqrt(b.s - b.R * b.R);
  ok(b.R > 90 && b.R > 2 * b.G && b.R > 4 * b.B, `filtr ${jm}: červený kotouč (${[b.R, b.G, b.B].map(Math.round)})`);
  ok(b.s > 5, `filtr ${jm}: na kotouči je kresba (odchylka jasu ${b.s.toFixed(1)})`);
}
await page.evaluate(() => window.S200.S.setSunMode(0));

// 2. Velká rudá skvrna: let k Jupiteru a natočení nad skvrnu (v poledne)
await ak('let:jupiter,r=4|nad:jupiter,-21.4,-89.3,r=2.6,den');
await priletu();
await cekej(2800);
await snim('03_jupiter_skvrna');
const sp = await page.evaluate(() => window.S200.S.subPoint());
ok(
  Math.abs(sp[0] + 21.4) < 2 && Math.abs(((sp[1] + 89.3 + 540) % 360) - 180) < 2,
  `kamera nad skvrnou: ${sp.map((v) => v.toFixed(1))}`
);

// 3. Mars: Olympus Mons, potom Valles Marineris
await ak('let:mars,r=4|nad:mars,18.65,-133.8,r=2.5,den');
await priletu();
await cekej(2800);
await snim('04_mars_olympus');
await ak('nad:mars,-10,-65,r=2.5');
await cekej(3200);
await snim('05_mars_valles');

// 4. Měsíc: odvrácená strana a zesvětlení
await ak('let:moon,r=4|nad:moon,5,180|gamma:0.45');
await priletu();
await cekej(2800);
await snim('06_mesic_odvracena');
await ak('gamma:0');

// 5. Saturn z roviny prstenců
await ak('let:saturn,r=6|nad:saturn,0.6,0,den');
await priletu();
await cekej(2800);
await snim('07_saturn_bok');

// 6. Merkur: terminátor a noční strana se zesvětlením
await ak('let:mercury,r=4');
await priletu();
await ak('strana:110|gamma:0.45');
await cekej(2800);
await snim('08_merkur_noc');
await ak('gamma:0|strana:30');

// 7. Venuše zblízka (radarová mapa pod mraky)
await ak('let:venus,r=4');
await priletu();
await snim('09_venuse_mraky');
await ak('vys:1.1');
await cekej(14000);
await snim('10_venuse_povrch');
console.log(
  '  (Venuše zblízka: kvalita',
  (await page.evaluate(
    () => window.S200.S.quality + ', velké mapy ' + window.S200.S.hiLog.map((h) => h.id).join(' ')
  )) + ')'
);

// 8. Okno porovnání velikostí v kině (průvodkyně ho otevře, po větě zavře)
await page.evaluate(() => document.body.classList.add('cine', 'vy'));
await ak('let:jupiter,r=4|velikost:jupiter,earth');
await priletu();
await cekej(1500);
await snim('11_porovnani_v_kine');
const cmpVid = await page.evaluate(() => {
  const e = document.querySelector('#cmp');
  return e.classList.contains('on') && getComputedStyle(e).opacity !== '0';
});
ok(cmpVid, 'okno porovnání je v kině vidět');
await ak('zavri');
await cekej(600);
ok(await page.evaluate(() => !document.querySelector('#cmp.on')), 'zavri okno porovnání zavře');
await page.evaluate(() => document.body.classList.remove('cine', 'vy'));

// 9. Uran s mřížkou (osa) a Neptun v reálném jasu
await ak('let:uranus,r=6|mrizka:1|strana:60');
await priletu();
await cekej(2600);
await snim('12_uran_osa');
ok(await page.evaluate(() => !!window.S200.ui.X.grid), 'mřížka zapnuta');
await ak('mrizka:0');
ok(await page.evaluate(() => !window.S200.ui.X.grid), 'mřížka vypnuta');
await ak('let:neptune,r=6|jas:1');
await priletu();
await snim('13_neptun_realny_jas');
await ak('jas:0');
await cekej(800);
await snim('14_neptun_automaticky');

// 10. Barva Slunce: z oběžné dráhy bílé za okrajem Země, potom přistání v Praze před západem (oprava příznaku „zapad“)
await ak('let:earth,r=4|strana:155|bila:1');
await priletu();
await cekej(2600);
await snim('15_zeme_bile_slunce');
await ak('bila:0|pristat:earth,50.09,14.42,slunce=8,zapad,pohled=sun');
await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 60000 });
await cekej(3500);
await snim('16_praha_pred_zapadem');
const hod = await page.evaluate(() => {
  const d = new Date((window.S200.S.jd - 2440587.5) * 86400000);
  return d.getUTCHours() + d.getUTCMinutes() / 60;
});
ok(hod > 12.5 && hod < 16, `přistání „před západem“ je odpoledne (UT ${hod.toFixed(2)} h)`);
ok(await page.evaluate(() => !window.S200.S.sunWhite), 'po větě je Slunce zase žluté');
console.log(errs.length ? 'chyby stránky:\n' + [...new Set(errs)].join('\n') : 'bez chyb stránky');
await browser.close();
srv.close();
process.exit(chyby.length || errs.some((e) => e.startsWith('PAGEERROR')) ? 1 : 0);
