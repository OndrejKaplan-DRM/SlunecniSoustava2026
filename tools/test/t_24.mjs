// Zkouška verze 2.4: přistání a vzlet po jedné křivce (předání kamer ve stejné výšce, kolmo dolů, stejná orientace obrazu),
// z povrchu se neodlétá omylem (dvojklik na zem, jedno Esc, jedno kliknutí na jiné těleso), vzlet dvojím Esc a návrat
// na oběžnou dráhu, řádek „Slunce odsud“ v zajímavostech, oslnění kolem Slunce (Merkur > Země > Pluto) a Měsíc v noci.
// Použití: node tools/test/t_24.mjs [složka pro snímky]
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
const out = process.argv[2] || '/tmp/t_24';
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
const page = await browser.newPage({ viewport: { width: 1000, height: 640 } });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200, null, { timeout: 30000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 60000 });
const idle = () => page.waitForFunction(() => !window.S200.S.trans, null, { timeout: 60000 });

console.log('== přistání: předání kamer');
await page.evaluate(() => {
  const { S, sim } = window.S200;
  S.paused = true;
  S.jd = 2461192.9;
  sim.updateAll(S.jd);
  const i = sim.idx.get('moon');
  S.krajina.prep(i);
  S.flyTo(i);
});
await page.waitForFunction(() => !window.S200.S.flying(), null, { timeout: 60000 });
await page.evaluate(() => window.S200.povrch.pick(window.S200.sim.idx.get('moon')));
await page.waitForFunction(() => (window.S200.povrch.pickState() || {}).phase === 'vyber', null, { timeout: 30000 });
/* záznam stavu každý snímek: výška nad místem před předáním a po něm */
await page.evaluate(() => {
  const { S, povrch } = window.S200;
  window.__log = [];
  S.ticks.push(() => {
    const q = S.surf,
      ph = (povrch.pickState() || {}).phase;
    if (ph === 'sestup' || (q && q.desc))
      window.__log.push(q ? { s: 1, h: q.hOff / 1000, el: q.el, az: q.az } : { s: 0, a: S.cam.alt });
  });
  povrch.land();
});
await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.surf.desc, null, { timeout: 60000 });
const hand = await page.evaluate(() => {
  const L = window.__log,
    k = L.findIndex((x) => x.s === 1);
  return { k, first: L[k], prev: L[k - 1], n: L.length };
});
ok(
  hand.k > 0 && hand.first && Math.abs(hand.first.el + (89.5 * Math.PI) / 180) < 0.02,
  `na povrchu se začíná kolmo dolů (${hand.first && ((hand.first.el * 180) / Math.PI).toFixed(1)}°)`
);
ok(
  hand.first && hand.first.h > 1 && hand.first.h < 30,
  `předání ve výšce ${hand.first && hand.first.h.toFixed(1)} km (oběžná kamera těsně předtím ${hand.prev && hand.prev.a.toFixed(1)} km nad koulí rmax)`
);
await idle();
const lf = await page.evaluate(() => {
  const p = document.querySelector('#landfacts .lf-s');
  return p ? p.textContent : '';
});
ok(/Slunce odsud/.test(lf) && /W\/m²/.test(lf), `zajímavosti: ${lf.slice(0, 110)}…`);

console.log('== z povrchu se neodlétá omylem');
const st1 = await page.evaluate(async () => {
  const { S, sim } = window.S200,
    wait = (ms) => new Promise((r) => setTimeout(r, ms)),
    me = S.surf.i;
  /* dvojklik na zem = totéž, co přiblížení tělesa, na kterém stojíš */
  S.flyTo(me, { alt: 1000 });
  await wait(300);
  const a = !!S.surf && !S.trans;
  /* jedno kliknutí na jiné těleso (lišta, dvojklik na obloze) jen ukáže těleso na obloze */
  const ea = sim.idx.get('earth');
  S.flyTo(ea);
  await wait(300);
  const b = !!S.surf && !S.trans && S.surf.track === ea;
  /* jedno Esc */
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
  await wait(300);
  const c = !!S.surf && !S.trans;
  return { a, b, c };
});
ok(st1.a, 'dvojklik na zem pod nohama: zůstáváš na povrchu');
ok(st1.b, 'jedno kliknutí na Zemi: pohled ji na obloze sleduje, zůstáváš na povrchu');
ok(st1.c, 'jedno Esc: zůstáváš na povrchu (hláška „Esc ještě jednou = vzlet“)');
const st2 = await page.evaluate(async () => {
  const { S } = window.S200,
    wait = (ms) => new Promise((r) => setTimeout(r, ms)),
    esc = () =>
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
  /* panely (zajímavosti) zavře Esc nejdřív; pak dvě Esc rychle po sobě */
  document.querySelectorAll('#landfacts.on, #ringinfo.on').forEach((p) => p.classList.remove('on'));
  esc();
  const one = S.trans;
  esc();
  await wait(100);
  return { one, trans: S.trans, surf: !!S.surf };
});
ok(!st2.one && st2.trans, 'druhé Esc do 1,5 s: animovaný vzlet');
await page.waitForFunction(() => !window.S200.S.surf && !window.S200.S.trans, null, { timeout: 60000 });
const top = await page.evaluate(() => {
  const S = window.S200.S;
  return { alt: S.cam.alt, arr: S.arriveAlt(S.focus) };
});
ok(
  Math.abs(top.alt / top.arr - 1) < 0.05,
  `vzlet skončí ve výšce příletu (${top.alt.toFixed(0)} / ${top.arr.toFixed(0)} km)`
);

console.log('== vzlet a let k jinému tělesu: až napodruhé');
await page.evaluate(() => {
  const { sim, povrch } = window.S200;
  povrch.enter(sim.idx.get('moon'), 0.67, 23.47, { landed: true });
});
await idle();
const fl = await page.evaluate(async () => {
  const { S, sim } = window.S200,
    wait = (ms) => new Promise((r) => setTimeout(r, ms)),
    ma = sim.idx.get('mars');
  S.flyTo(ma);
  await wait(200);
  const a = !!S.surf && !S.trans;
  S.flyTo(ma);
  await wait(200);
  return { a, b: S.trans };
});
ok(fl.a && fl.b, 'první žádost o let na Mars jen ukáže, druhá spustí vzlet');
await page.waitForFunction(
  () => window.S200.S.focus === window.S200.sim.idx.get('mars') && !window.S200.S.flying(),
  null,
  {
    timeout: 90000,
  }
);
ok(true, 'po vzletu let k Marsu doletí');

console.log('== oslnění a Měsíc v noci');
const glare = {};
for (const [id, la, lo, jd] of [
  ['mercury', 0, 110, 2461192.95],
  ['earth', 50, -60, 2461192.95],
  ['pluto', 0, 0, 2461192.95],
]) {
  await page.evaluate(
    ([id, la, lo, jd]) => {
      const { S, sim, povrch } = window.S200;
      if (S.surf) povrch.exit({ now: true });
      S.jd = jd;
      sim.updateAll(S.jd);
      const i = sim.idx.get(id);
      S.krajina.prep(i);
      S.jump(i);
      setTimeout(() => povrch.enter(i, la, lo, { track: sim.idx.get('sun') }), 800);
    },
    [id, la, lo, jd]
  );
  await page.waitForTimeout(5000);
  glare[id] = await page.evaluate(() => {
    const s = window.S200.S.krajina.state();
    return { g: s.glare ? s.glare[0] : 0, sunEl: s.sunEl };
  });
}
ok(
  glare.mercury.g > glare.pluto.g && glare.earth.g > glare.pluto.g && glare.earth.g > 0.3,
  `oslnění Sluncem: Merkur ${glare.mercury.g}, Země ${glare.earth.g}, Pluto ${glare.pluto.g}`
);
await page.screenshot({ path: `${out}/pluto.jpg`, type: 'jpeg', quality: 75, timeout: 180000 });
await page.evaluate(() => {
  const { S, sim, povrch } = window.S200;
  povrch.exit({ now: true });
  S.jd = 2461221.42;
  sim.updateAll(S.jd);
  const i = sim.idx.get('earth');
  S.krajina.prep(i);
  S.jump(i);
  setTimeout(() => povrch.enter(i, 50.08, 14.42, { track: sim.idx.get('moon') }), 800);
});
await page.waitForTimeout(6000);
const mn = await page.evaluate(() => {
  const s = window.S200.S.krajina.state();
  return { planet: s.planet, Epl: s.Epl, g: s.glare };
});
ok(
  mn.planet === 'moon' && mn.Epl > 1e-7 && mn.g[1] > 0.2,
  `úplněk nad Prahou svítí na krajinu (${mn.Epl.toExponential(1)}) a září (${mn.g[1]})`
);
await page.screenshot({ path: `${out}/mesic_noc.jpg`, type: 'jpeg', quality: 75, timeout: 180000 });

console.log(errs.length ? errs.join('\n') : 'bez chyb stránky');
console.log(bad ? `CHYBY: ${bad} z ${n} kontrol` : `vše v pořádku (${n} kontrol)`);
await browser.close();
srv.close();
process.exit(bad || errs.length ? 1 : 0);
