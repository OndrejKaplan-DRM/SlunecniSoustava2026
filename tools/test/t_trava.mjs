// Zkouška trávy kolem chodce (3.1): louka v Českém ráji má trsy, sedí na viditelné mřížce, při chůzi zůstávají na místě
// (ukotvené buňky), po přestavbě mřížky zase sedí; v poušti, na moři, na ledu, na Marsu a na Měsíci žádná tráva není;
// rozpočet vrcholů a čas stavby; v úsporném režimu méně. Použití: node tools/test/t_trava.mjs [složka pro snímky]
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.png': 'image/png',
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
const out = process.argv[2] || '/tmp/t_trava';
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
const page = await browser.newPage({ viewport: { width: 800, height: 480 } });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
page.on(
  'console',
  (m) => m.type() === 'error' && /shader|program|WebGL/i.test(m.text()) && errs.push(m.text().slice(0, 300))
);
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200, null, { timeout: 30000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 60000 });
const jdi = async (telo, lat, lon, den) => {
  await page.evaluate(
    async ([telo, lat, lon, den]) => {
      const { S, sim, povrch } = window.S200;
      if (S.surf) povrch.exit({ now: true });
      S.paused = true;
      S.jd = new Date(den).getTime() / 86400000 + 2440587.5;
      sim.updateAll(S.jd);
      const i = sim.idx.get(telo);
      await S.krajina.prep(i);
      povrch.enter(i, lat, lon, { track: 0, landed: true });
      S.wake();
    },
    [telo, lat, lon, den]
  );
  await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans && !window.S200.S.surf.desc, null, {
    timeout: 90000,
  });
  await page.waitForTimeout(1800);
  return page.evaluate(() => window.S200.S.krajina.state().trava);
};
const sedi = () => page.evaluate(() => window.S200.S.krajina.travaKontrola());

console.log('== louka');
const a = await jdi('earth', 50.52, 15.22, '2027-05-12T10:00:00Z');
ok(a.n > 3000, `Český ráj v květnu: ${a.n} trsů (${a.vid} výsečí)`);
ok(a.vrch < 900000, `vrcholů celkem ${a.vrch} (v záběru asi 40 %), stavba ${a.ms} ms`);
const s0 = await sedi();
ok(s0.n > 3000 && s0.mx < 0.03, `trsy sedí na zemi: největší odchylka ${s0.mx.toFixed(3)} m z ${s0.n}`);
await page.screenshot({ path: `${out}/louka.jpg`, type: 'jpeg', quality: 85 });
/* chůze o 6 m: společné trsy zůstanou přesně na místě (přestavba v jedné úloze, aplikace ji pak vrátí k chodci) */
const ch = await page.evaluate(() => {
  const K = window.S200.S.krajina,
    A = new Set(K.travaKontrola(true).map((p) => p.join(',')));
  const w = window.S200.S.surf.walk || { x: 0, z: 0 };
  K.travaKolem(w.x, w.z);
  A.clear();
  for (const p of K.travaKontrola(true)) A.add(p.join(','));
  K.travaKolem(w.x + 6, w.z);
  const B = K.travaKontrola(true),
    ms = K.state().trava.ms,
    s = K.travaKontrola();
  let spol = 0;
  for (const p of B) if (A.has(p.join(','))) spol++;
  return { n: B.length, spol, ms, mx: s.mx };
});
ok(
  ch.spol > 0.55 * ch.n && ch.mx < 0.03,
  `po 6 m chůze zůstalo na místě ${ch.spol} z ${ch.n} trsů, stavba ${ch.ms} ms`
);

console.log('== kde tráva být nemá');
for (const [telo, lat, lon, den, jm] of [
  ['earth', 30.5, 7.5, '2027-05-12T10:00:00Z', 'písečné moře Sahary'],
  ['earth', 30, -40, '2027-05-12T14:00:00Z', 'skalisko v oceánu'],
  ['earth', -75, 20, '2027-01-12T10:00:00Z', 'Antarktida'],
  ['mars', 18.44, 77.45, '2027-05-12T10:00:00Z', 'Mars'],
  ['moon', 0.67, 23.47, '2027-05-12T10:00:00Z', 'Měsíc'],
]) {
  const s = await jdi(telo, lat, lon, den);
  ok(s.n === 0 && s.vid === 0, `${jm}: ${s.n} trsů`);
}
await jdi('earth', 50.52, 15.22, '2027-07-12T10:00:00Z');
/* kvalitu si v sandboxu řídí aplikace sama (pomalé kreslení ji sníží), proto obě sestavy přímo a v jedné úloze */
const z = await page.evaluate(() => {
  const K = window.S200.S.krajina,
    w = window.S200.S.surf.walk || { x: 0, z: 0 };
  K.travaKolem(w.x, w.z, false);
  const a = K.state().trava;
  K.travaKolem(w.x, w.z, true);
  return { a, b: K.state().trava };
});
ok(z.a.n > 3000, `zpět na louce: ${z.a.n} trsů`);
ok(z.b.n > 300 && z.b.n < z.a.n * 0.45, `úsporný režim: ${z.b.n} trsů místo ${z.a.n}, vrcholů ${z.b.vrch}`);
/* 3.1: po snížení kvality stály u pozorovatele jiné stromy (první a poslední obraz příběhu P01 pak nebyl stejný) */
const str = [];
for (const q of [2, 0]) {
  await jdi('moon', 0.67, 23.47, '2027-05-12T10:00:00Z');
  str.push(
    await page.evaluate(async (q) => {
      const { S, vyprava } = window.S200;
      S.quality = q;
      vyprava.akce.proved('pristat:earth,50.52,15.22,hned,slunce=3.2,od=2027-05-12,az=68,el=4,fov=62');
      for (let k = 0; k < 40; k++) {
        S.quality = q;
        await new Promise((r) => setTimeout(r, 60));
        if (S.krajina.stromyDo(260).length) break;
      }
      return { b: S.krajina.stromyDo(260), n: S.krajina.state().stromy.n };
    }, q)
  );
}
ok(
  str[0].b.length > 100 && str[0].b.join() === str[1].b.join(),
  `úsporná krajina má do 260 m tytéž stromy (${str[0].b.length} a ${str[1].b.length}; celkem ${str[0].n} a ${str[1].n})`
);
console.log(errs.length ? [...new Set(errs)].join('\n') : 'bez chyb stránky');
console.log(bad || errs.length ? `${bad} chyb z ${n}` : `vše v pořádku (${n} kontrol)`);
await browser.close();
srv.close();
process.exit(bad || errs.length ? 1 : 0);
