// Dosažitelnost funkcí (3.1): okna se sama zasouvají a menu se zeštíhluje – žádná potřebná funkce se přitom nesmí ztratit.
// Na každé sestavě a v každém stavu aplikace ověří, že každá základní funkce má ovladač, který je vidět a dá se na něj
// opravdu kliknout (elementFromPoint), buď rovnou, nebo v nabídce ☰. node tools/test/t_dosah.mjs [složka]
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const out = process.argv[2] || '/tmp/dosah';
fs.mkdirSync(out, { recursive: true });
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
  if (!c || process.env.VSE) console.log((c ? '  ok    ' : '  CHYBA ') + m);
};
/* základní funkce a kde všude smí být jejich ovladač */
const FUN = [
    'list',
    'home',
    'orb',
    'lab',
    'con',
    'stars',
    'gam',
    'sunf',
    'lock',
    'surf',
    'album',
    'uk',
    'tm',
    'cmp',
    'ruler',
    'grid',
    'real',
    'game',
    'cine',
    'autorot',
    'music',
    'mini',
    'vypravy',
    'tut',
    'nitro',
    'orbfade',
    'belts',
    'scrsh',
    'snd',
    'mode',
    'help',
  ],
  JINDE = {
    gam: '#gam',
    stars: '#b-star',
    con: '#b-con',
    sunf: '#sunchip, #card [data-a="sunf"], #more [data-a="sunf"]',
    help: '[data-a="help"]',
  },
  /* dětské rozhraní některé odborné nástroje záměrně nemá (src/core/flags.js, styly body.no-nastroje) */
  DETI_BEZ = [
    'uk',
    'tm',
    'ruler',
    'grid',
    'real',
    'lock',
    'autorot',
    'music',
    'mini',
    'gam',
    'scrsh',
    'sunf',
    'orbfade',
    'stars',
    'obloha',
  ];
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const er = [];
async function otevri(v, q) {
  const c = await b.newContext(v),
    p = await c.newPage();
  p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message));
  await p.goto(`http://localhost:${srv.address().port}/${q || ''}`);
  await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
  await p.evaluate(() => document.querySelector('#sp-go').click());
  await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
  await p.evaluate(() => {
    /* kliknutelný = má rozměr, je vidět a střed patří jemu (nic ho nepřekrývá) */
    window.kliknout = (e) => {
      if (!e || !e.isConnected || e.disabled) return false;
      const s = getComputedStyle(e);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      const r = e.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) return false;
      const x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
      const t = document.elementFromPoint(x, y);
      return !!t && (t === e || e.contains(t) || t.contains(e));
    };
    window.najdi = (sel) => [...document.querySelectorAll(sel)].some((e) => window.kliknout(e));
  });
  await p.waitForTimeout(700);
  return p;
}
async function vse(p, kde, vynech = []) {
  const chybi = await p.evaluate(
    ([FUN, JINDE, vynech]) => {
      const sel = (f) => `[data-a="${f}"]` + (JINDE[f] ? ', ' + JINDE[f] : ''),
        o = [];
      const zb = FUN.filter((f) => !vynech.includes(f) && !window.najdi(sel(f)));
      if (!zb.length) return o;
      if (!window.najdi('[data-a="more"]')) return ['☰ nejde otevřít', ...zb];
      [...document.querySelectorAll('[data-a="more"]')].find((e) => window.kliknout(e)).click();
      for (const f of zb) {
        const c = [...document.querySelectorAll(`#more [data-a="${f}"]`)];
        c.forEach((e) => e.scrollIntoView({ block: 'nearest' }));
        if (!c.some((e) => window.kliknout(e))) o.push(f);
      }
      window.S200.ui.toggle('#more', false);
      return o;
    },
    [FUN, JINDE, vynech]
  );
  ok(!chybi.length, `${kde}: nedosažitelné ${chybi.join(', ') || '–'}`);
}
const deti = (p) => p.evaluate(() => window.S200.ui.setMode(true));
const PC = { viewport: { width: 1280, height: 720 } };
/* ---- počítač, dospělí ---- */
let p = await otevri(PC);
await vse(p, 'počítač 1280 × 720, vesmír');
await p.evaluate(() => window.S200.ui.act('more'));
await p.waitForTimeout(300);
const m = await p.evaluate(() => {
  const e = document.querySelector('#more');
  return { sh: e.scrollHeight, ch: e.clientHeight, sw: e.scrollWidth, cw: e.clientWidth };
});
ok(m.sh <= m.ch + 2 && m.sw <= m.cw + 2, `nabídka ☰ se vejde bez posouvání (${m.sh}/${m.ch}, ${m.sw}/${m.cw})`);
await p.screenshot({ path: out + '/menu.jpg', type: 'jpeg', quality: 85 });
await p.evaluate(() => window.S200.ui.toggle('#more', false));
/* samočinně zasunutá okna: po každém zůstane záložka a vrátí ho */
await p.evaluate(() => {
  window.S200.S.select(5);
  window.S200.odklad.vypnout(false);
});
await p.waitForTimeout(11500);
const z = await p.evaluate(() =>
  [...document.querySelectorAll('.zal.on')].map((e) => ({ t: e.textContent, k: window.kliknout(e) }))
);
ok(
  z.length >= 1 && z.every((x) => x.k),
  `po zasunutých oknech jsou záložky a jde na ně kliknout: ${JSON.stringify(z)}`
);
await vse(p, 'počítač, okna zasunutá');
await p.evaluate(() => [...document.querySelectorAll('.zal.on')].forEach((e) => e.click()));
await p.waitForTimeout(900);
ok(
  await p.evaluate(
    () =>
      !document.querySelector('.odk.zas') &&
      window.kliknout(document.querySelector('#card h2, #card .x, #card [data-a="close"], #card button'))
  ),
  'záložka vrátí kartu tělesa'
);
await p.evaluate(() => window.S200.odklad.vypnout(true));
/* povrch */
await p.evaluate(() => window.S200.povrch.enter(3, 49.35, 14.85, {}));
await p.waitForTimeout(3500);
await vse(p, 'počítač, na povrchu Země', ['sunf', 'lock', 'nitro']);
await p.evaluate(() => window.S200.povrch.exit({ now: true }));
/* výprava pozastavená uživatelem: celé rozhraní zpět + ovládání výpravy */
await p.evaluate(() => window.S200.vyprava.spust(1));
await p.waitForFunction(() => window.S200.vyprava.stav().stav === 'hraje', null, { timeout: 30000 });
await p.waitForTimeout(1200);
ok(
  await p.evaluate(() => ['pauza', 'dalsi', 'zdroje', 'konec'].every((v) => window.najdi(`#vy-pill [data-v="${v}"]`))),
  'výprava hraje: pauza, další, zdroje a konec po ruce'
);
await p.evaluate(() => window.S200.vyprava.pauza('uzivatel'));
await p.waitForTimeout(900);
await vse(p, 'počítač, výprava čeká');
ok(
  await p.evaluate(() => ['dal', 'konec'].every((v) => window.najdi(`#vy-pill [data-v="${v}"]`))),
  'výprava čeká: pokračovat a ukončit po ruce'
);
await p.evaluate(() => window.S200.vyprava.konec());
/* příběh: nic z aplikace, ale ovládání příběhu vždy po pohybu myši */
await p.evaluate(() => window.S200.vyprava.spust('p01', 2, 0));
await p.waitForFunction(
  () => !document.querySelector('#vy-titul.on') && window.S200.vyprava.stav().stav === 'hraje',
  null,
  { timeout: 60000 }
);
await p.waitForTimeout(6800);
ok(await p.evaluate(() => document.body.classList.contains('vy-klid')), 'příběh: ovládání se po chvíli samo schová');
await p.mouse.move(400, 300);
await p.mouse.move(420, 310);
await p.waitForTimeout(700);
ok(
  await p.evaluate(
    () =>
      ['pauza', 'dalsi', 'zdroje', 'konec'].every((v) => window.najdi(`#vy-pill [data-v="${v}"]`)) &&
      document.querySelectorAll('#vy-pill [data-kap]').length === 9
  ),
  'příběh: po pohybu myši pauza, další, zdroje, konec a 9 kapitol'
);
await p.keyboard.press('Space');
await p.waitForTimeout(500);
ok(
  await p.evaluate(
    () =>
      window.S200.vyprava.stav().stav === 'pauza' &&
      window.najdi('#vy-pill [data-v="dal"]') &&
      !window.najdi('[data-a="list"], [data-a="more"]')
  ),
  'příběh: mezerník zastaví, rozhraní aplikace zůstane schované'
);
await p.evaluate(() => window.S200.vyprava.konec());
await p.waitForTimeout(700);
await vse(p, 'počítač, po příběhu');
/* nitro Slunce */
await p.evaluate(() => window.S200.nitro.otevri());
await p.waitForTimeout(4500);
ok(
  await p.evaluate(() => ['rez', 'zvuk', 'dovnitr', 'x'].every((v) => window.najdi(`#nb [data-n="${v}"]`))),
  'panel Nitro Slunce zvenku: řez, zvuk, dovnitř, zavřít'
);
await p.evaluate(() => document.querySelector('#nb [data-n="dovnitr"]').click());
await p.waitForTimeout(3500);
ok(
  await p.evaluate(
    () => ['ven', 'skl', 'mik'].every((v) => window.najdi(`#nb [data-n="${v}"]`)) && window.najdi('#nb input')
  ),
  'uvnitř Slunce: ven, sklenice, mikroskop, hloubka'
);
await p.keyboard.press('Escape');
await p.waitForTimeout(500);
await p.keyboard.press('Escape');
await p.waitForTimeout(500);
ok(
  await p.evaluate(() => !window.S200.nitro.otevreno() && !window.S200.S.nitro.uvnitr()),
  'Esc vede ven a potom panel zavře'
);
await vse(p, 'počítač, po zavření nitra');
/* děti */
await deti(p);
await p.waitForTimeout(600);
await vse(p, 'počítač, dětské rozhraní', DETI_BEZ);
ok(
  await p.evaluate(
    () => (
      window.S200.ui.act('more'),
      [...document.querySelectorAll('#more .sek:not(.prazdna)')].every((s) =>
        [...s.querySelectorAll('button')].some((x) => getComputedStyle(x).display !== 'none')
      )
    )
  ),
  'dětské ☰: žádný prázdný oddíl'
);
await p.screenshot({ path: out + '/menu_deti.jpg', type: 'jpeg', quality: 85 });
await p.context().close();
/* ---- telefon a tablet ---- */
for (const [jm, v] of [
  [
    'telefon 390 × 844',
    { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  ],
  [
    'telefon na šířku 844 × 390',
    { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  ],
  [
    'tablet 820 × 1180',
    { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  ],
  ['malé okno 900 × 560', { viewport: { width: 900, height: 560 } }],
]) {
  p = await otevri(v);
  await vse(p, jm);
  await p.evaluate(() => window.S200.ui.act('more'));
  await p.waitForTimeout(250);
  await p.screenshot({ path: `${out}/menu_${jm.split(' ')[0]}_${v.viewport.width}.jpg`, type: 'jpeg', quality: 85 });
  await p.evaluate(() => window.S200.ui.toggle('#more', false));
  await deti(p);
  await p.waitForTimeout(400);
  await vse(p, jm + ', děti', DETI_BEZ);
  await p.context().close();
}
console.log([...new Set(er)].slice(0, 6).join('\n') || 'bez chyb stránky');
ok(!er.length, 'stránka bez chyb');
console.log(`${n} kontrol, ${bad} chyb`);
await b.close();
srv.close();
process.exit(bad ? 1 : 0);
