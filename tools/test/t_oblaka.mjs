// Zkouška pohledu z oblaků obřích planet (verze 3.2): panoramata oblačných moří (render/oblaka.js), řasy, sestup z výšky, prstence
// Saturnu na jeho obloze (render/prstence.js), barvy oblohy a úklid paměti.
// Použití: node tools/test/t_oblaka.mjs [složka pro snímky]
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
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
const out = process.argv[2] || '/tmp/t_oblaka';
fs.mkdirSync(out, { recursive: true });
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) bad++;
  console.log(`  ${c ? 'ok  ' : 'FAIL'} ${m}`);
};
const W = 960,
  H = 540;
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
page.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.S200, null, { timeout: 60000 });
await page.evaluate(() => document.querySelector('#sp-go').click());
await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await page.addStyleTag({
  content:
    '.panel, #top, #tools, #dockwrap, #mini, #toast, #hud, #cardtab, #sunchip, #guide, #mission, #more, #surf, #ov, #landfacts { display: none !important; }',
});
/* postavit se na místo v čase, kdy je Slunce v zadané výšce (večer klesá), pohled dAz od Slunce (nebo pevný azimut) a el */
async function go(id, lat, sunEl, dAz, el, o = {}) {
  await page.evaluate(
    async ([id, lat, sunEl, dAz, el, o]) => {
      const { S, sim, povrch, misto } = window.S200,
        i = sim.idx.get(id),
        SUN = sim.SUN,
        D = Math.PI / 180;
      if (S.surf) povrch.exit({ now: true });
      S.paused = true;
      let jd = 2461392.5; /* 18. 12. 2026: Slunce svítí na prstence Saturnu z jihu */
      const sd = Math.abs(misto.solarDay(i) || 1),
        step = Math.min(sd / 96, 2),
        vy = (t) => misto.elevAt(i, lat, 0, SUN, t) / D;
      let e0 = vy(jd);
      for (let k = 0; k < 600; k++) {
        const e1 = vy(jd + step);
        if (o.vecer || sunEl < 0 ? e0 >= sunEl && e1 < sunEl : e0 < sunEl && e1 >= sunEl) {
          let a = jd,
            b = jd + step;
          for (let j = 0; j < 30; j++) {
            const m = (a + b) / 2;
            if (vy(m) >= sunEl === e0 >= sunEl) a = m;
            else b = m;
          }
          jd = (a + b) / 2;
          break;
        }
        jd += step;
        e0 = e1;
      }
      S.jd = jd;
      sim.updateAll(jd);
      await S.krajina.prep(i);
      povrch.enter(i, lat, 0, { fov: o.fov || 68, el, air: o.air });
      const q = S.surf;
      q.az = o.az !== undefined ? o.az * D : S.surfDir(SUN).az + dAz * D;
      q.track = -1;
      q.el = el * D;
      q.hOff = o.hOff || 0;
      S.wake();
      const vse = () => S.krajina.mraky.hotovo() && S.krajina.mraky.stav().textury.every((t) => t[1]);
      for (let k = 0; k < 120 && !vse(); k++) await new Promise((r) => setTimeout(r, 150));
    },
    [id, lat, sunEl, dAz, el, o]
  );
  await klid();
}
async function klid(ms = 900) {
  await page.waitForTimeout(ms);
  await page.evaluate(() => window.S200.S.wake());
  await page.waitForTimeout(500);
}
const obraz = async (jm) => {
  const png = await page.screenshot({ path: `${out}/${jm}.png`, timeout: 120000 });
  return (await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true })).data;
};
/* průměrná barva čtverce ± r kolem místa (podíly šířky a výšky) */
const barva = (d, x, y, r = 6) => {
  const s = [0, 0, 0];
  let c = 0;
  for (let j = Math.round(y * H) - r; j <= Math.round(y * H) + r; j++)
    for (let i = Math.round(x * W) - r; i <= Math.round(x * W) + r; i++) {
      if (i < 0 || j < 0 || i >= W || j >= H) continue;
      for (let k = 0; k < 3; k++) s[k] += d[(j * W + i) * 3 + k];
      c++;
    }
  return s.map((v) => v / c);
};
const jas = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
/* svislá poloha výšky e (°) ve středu obrazu při sklonu pohledu el a zorném poli fov */
const naY = (e, el, fov = 68) => 0.5 - Math.tan(((e - el) * Math.PI) / 180) / (2 * Math.tan((fov * Math.PI) / 360));
const stav = () => page.evaluate(() => ({ ...window.S200.S.krajina.mraky.stav(), st: window.S200.S.krajina.state() }));

/* 1. panoramata se načtou a zastoupí mřížku; barvy oblohy a moře */
const B = {};
for (const [id, lat, o] of [
  ['jupiter', -20, {}],
  ['saturn', -60, {}],
  ['uranus', 20, {}],
  ['neptune', -20, {}],
  ['venus', 10, { air: false }],
]) {
  await go(id, lat, 30, 150, -2, o);
  const s = await stav(),
    d = await obraz('1_' + id);
  B[id] = {
    obzor: barva(d, 0.5, naY(2.5, -2)),
    nebe: barva(d, 0.5, naY(28, -2)),
    more: barva(d, 0.5, naY(-14, -2), 20),
    d,
  };
  ok(
    s.videt && s.textury.every((t) => t[1] === 1) && s.st.mraky === 1,
    `${id}: panoráma „${s.pan}“ načtené (${s.textury.length} textur) a kreslí se`
  );
}
const f = (c) => c.map((v) => v.toFixed(0)).join(' ');
{
  const { jupiter: j, saturn: s, uranus: u, neptune: v, venus: ve } = B;
  ok(j.more[0] > j.more[2] + 5, `Jupiter: moře je teplé (${f(j.more)})`);
  ok(j.nebe[2] > j.nebe[0] + 15, `Jupiter: obloha dál od Slunce modrá (${f(j.nebe)})`);
  ok(s.more[0] > s.more[2] + 15, `Saturn: moře zlatavé (${f(s.more)})`);
  ok(
    u.obzor[2] >= u.obzor[1] - 4 && u.obzor[1] > u.obzor[0] + 20,
    `Uran: obzor modrozelený, ne zelený (${f(u.obzor)})`
  );
  ok(v.obzor[2] > v.obzor[1] + 15 && v.obzor[1] > v.obzor[0] + 15, `Neptun: obzor modrý, ne zelený (${f(v.obzor)})`);
  ok(ve.more[0] > ve.more[2] + 10 && jas(ve.more) > 120, `Venuše nad oblaky: světlá žlutavá vrstva (${f(ve.more)})`);
}

/* 2. Slunce: uprostřed záře žádná tmavá tečka (od Jupiteru dál je kotouč v obraze scény menší než v oblaze) */
for (const [id, lat] of [
  ['jupiter', -20],
  ['neptune', -20],
]) {
  await go(id, lat, 25, 0, 18);
  const d = await obraz('2_' + id),
    y = naY(25, 18);
  let nej = 0,
    kde = [0.5, y];
  for (let j = -14; j <= 14; j++)
    for (let i = -14; i <= 14; i++) {
      const c = jas(barva(d, 0.5 + i / W, y + j / H, 1));
      if (c > nej) ((nej = c), (kde = [0.5 + i / W, y + j / H]));
    }
  let dira = 0;
  for (let j = -5; j <= 5; j++)
    for (let i = -5; i <= 5; i++) dira = Math.max(dira, nej - jas(barva(d, kde[0] + i / W, kde[1] + j / H, 0)));
  ok(
    nej > 235 && dira < 45,
    `${id}: kotouč Slunce jasný bez tmavé tečky (jas ${nej.toFixed(0)}, nejtmavší bod uvnitř o ${dira.toFixed(0)} níž)`
  );
}

/* 3. plynulost: přechod mezi rovinami světla (výška Slunce 12°) nesmí skočit; moře se hýbe, věže stojí */
{
  const rozdil = (a, b, x0, y0, x1, y1) => {
    let s = 0,
      c = 0;
    for (let y = Math.round(y0 * H); y < y1 * H; y++)
      for (let x = Math.round(x0 * W); x < x1 * W; x++)
        for (let k = 0; k < 3; k++) ((s += Math.abs(a[(y * W + x) * 3 + k] - b[(y * W + x) * 3 + k])), c++);
    return s / c;
  };
  const cas = (t) => page.evaluate((t) => (performance.now = () => t * 1000), t);
  await page.evaluate(() => (window.__pn = performance.now.bind(performance)));
  await go('jupiter', -20, 11.97, 24, 3);
  await cas(5000);
  await klid(600);
  const a = await obraz('3_pred');
  await page.evaluate(() => delete performance.now);
  await go('jupiter', -20, 12.03, 24, 3);
  await cas(5000);
  await klid(600);
  const b = await obraz('3_po');
  ok(
    rozdil(a, b, 0, 0.55, 1, 1) < 2,
    `světlo se u 12° nemění skokem (rozdíl ${rozdil(a, b, 0, 0.55, 1, 1).toFixed(2)} z 255)`
  );
  await cas(5004);
  await klid(600);
  const c = await obraz('3_pohyb');
  const vez = rozdil(b, c, 0.55, 0.42, 0.62, 0.52),
    mo = rozdil(b, c, 0.1, 0.75, 0.9, 1);
  ok(
    mo > 0.6 && vez < 0.5 * mo + 0.4,
    `moře se pohybuje (rozdíl po 4 s ${mo.toFixed(2)}), věže stojí (${vez.toFixed(2)})`
  );
  await page.evaluate(() => delete performance.now);
}

/* 4. sestup: z 9 km kresba oblaků (ne paprsky od středu), obzor tam, kde má být */
{
  const dip = (h, R) => (Math.acos(R / (R + h)) * 180) / Math.PI;
  for (const [h, el] of [
    [25000, -83],
    [9000, -34],
    [4000, -17],
  ]) {
    await go('jupiter', -20, 30, 24, el, { hOff: h });
    const d = await obraz('4_h' + h / 1000);
    /* kresba kolem středu obrazu: rozdíly sousedních bodů po kružnici × podél poloměru (paprsky = jen po kružnici) */
    let po = 0,
      ra = 0;
    for (let k = 0; k < 720; k++)
      for (const r of [90, 140, 190]) {
        const t = (k / 720) * 2 * Math.PI,
          b1 = (rr, tt) => jas(barva(d, 0.5 + (rr * Math.cos(tt)) / W, 0.5 + (rr * Math.sin(tt)) / H, 0));
        po += Math.abs(b1(r, t) - b1(r, t + 4 / r));
        ra += Math.abs(b1(r, t) - b1(r + 4, t));
      }
    const s = await stav();
    ok(
      ra / po > 0.45 && po > 100,
      `sestup ${h / 1000} km: oblaka bez paprsků ze středu (podél × napříč ${(ra / po).toFixed(2)})`
    );
    ok(
      s.textury.filter((t) => /_h/.test(t[0])).every((t) => t[1] === 1),
      `sestup ${h / 1000} km: pohled z výšky načtený`
    );
  }
  await go('jupiter', -20, 30, 150, 0, { hOff: 9000 });
  const d = await obraz('4_obzor'),
    ocek = naY(-dip(10.5, 71492), 0);
  /* daleké moře mizí v oparu, proto se obzor pozná podle kresby: nad ním hladká obloha, pod ním oblaka */
  const kresba = (y) => {
      const v = Array.from({ length: 60 }, (_, k) => barva(d, 0.72 + k * 0.004, y, 1)[0]),
        m = v.reduce((s, x) => s + x, 0) / 60;
      return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / 60);
    },
    nad = kresba(ocek - 0.025),
    pod = kresba(ocek + 0.045);
  ok(
    pod > nad * 1.3 && pod > 1,
    `z 10,5 km sahá moře až k obzoru ${dip(10.5, 71492).toFixed(2)}° pod vodorovnou (kresba nad ním ${nad.toFixed(1)}, pod ním ${pod.toFixed(1)})`
  );
}

/* 5. prstence Saturnu: v noci z jihu svítí oblouk ve správné výšce a stín planety v něm; ze severu jsou tmavé */
{
  await go('saturn', -25, -25, 0, 34, { az: 0, fov: 74 });
  const p = await page.evaluate(() => window.S200.S.krajina.prstence()),
    d = await obraz('5_jih');
  ok(
    p.lic === 1 && p.B < 0 && p.uplnku > 3,
    `z jihu osvětlená strana, krajině svítí ${p.uplnku.toFixed(0)}× víc než úplněk`
  );
  /* síť bodů oblohy: krytí a zář prstenců podle geometrie v aplikaci × jas v obraze */
  const sit = () =>
    page.evaluate(
      ([fov, el, W, H]) => {
        const ty = Math.tan((fov * Math.PI) / 360),
          e = (el * Math.PI) / 180,
          o = [];
        for (let y = 0.02; y < 0.86; y += 0.02)
          for (let x = 0.03; x < 0.98; x += 0.02) {
            const a = (x * 2 - 1) * ty * (W / H),
              b = (1 - 2 * y) * ty,
              v = [a, Math.cos(e) - b * Math.sin(e), Math.sin(e) + b * Math.cos(e)],
              l = Math.hypot(...v);
            o.push([x, y, ...window.S200.S.krajina.prstenceBod(v.map((q) => q / l))]);
          }
        return o;
      },
      [74, 34, W, H]
    );
  const pr = (v) => v.reduce((s, x) => s + x, 0) / Math.max(1, v.length),
    tri = (s, b) => ({
      svetlo: s.filter((q) => q[2] > 0.6 && q[3] > 0.02).map((q) => jas(barva(b, q[0], q[1], 1))),
      stin: s.filter((q) => q[2] > 0.6 && q[3] === 0).map((q) => jas(barva(b, q[0], q[1], 1))),
      vedle: s.filter((q) => q[2] === 0).map((q) => jas(barva(b, q[0], q[1], 1))),
    }),
    t1 = tri(await sit(), d);
  ok(
    t1.svetlo.length > 100 && pr(t1.svetlo) > pr(t1.vedle) + 120 && Math.min(...t1.svetlo) > 90,
    `oblouk prstenců je na svém místě (${t1.svetlo.length} bodů, jas ${pr(t1.svetlo).toFixed(0)}, vedle ${pr(t1.vedle).toFixed(0)})`
  );
  await go('saturn', -25, -40, 0, 34, { az: 0, fov: 74 });
  const t2 = tri(await sit(), await obraz('5_stin'));
  ok(
    t2.stin.length > 60 && pr(t2.stin) < 45 && pr(t2.svetlo) > pr(t2.stin) + 120,
    `kolem půlnoci je v oblouku stín planety (stín ${pr(t2.stin).toFixed(0)}, osvětlená část ${pr(t2.svetlo).toFixed(0)})`
  );
  await go('saturn', 25, -25, 0, 34, { az: 180, fov: 74 });
  const q = await page.evaluate(() => window.S200.S.krajina.prstence()),
    g = await obraz('5_sever');
  ok(
    q.lic === 0 && jas(barva(g, 0.5, naY(38, 34, 74), 12)) < pr(t1.svetlo) - 100,
    'ze severu je vidět neosvětlená, tmavá strana prstenců'
  );
  await go('jupiter', -25, -25, 0, 34);
  ok(
    (await page.evaluate(() => window.S200.S.krajina.prstence())) === undefined,
    'z Jupiteru žádné prstence (jsou neviditelně slabé)'
  );
}

/* 6. úklid: pětkrát přistát a vzlétnout, textury v grafice nepřibývají; úsporná třída bere poloviční soubory */
{
  const pocet = () => page.evaluate(() => window.S200.S.renderer.info.memory.textures);
  const v = [];
  for (let k = 0; k < 5; k++) {
    await go(k % 2 ? 'saturn' : 'jupiter', -20, 30, 24, 3);
    await page.evaluate(() => window.S200.povrch.exit({ now: true }));
    await klid(500);
    v.push(await pocet());
  }
  ok(v[4] - v[1] <= 1, `po pěti přistáních nepřibývají textury (${v.join(', ')})`);
  ok((await stav()).textury.length === 0, 'po vzletu jsou panoramata z grafiky pryč');
  await page.evaluate(() => (window.S200.S.quality = 0));
  await go('uranus', 20, 30, 24, 3);
  const s = await stav();
  ok(s.maly && s.textury.some((t) => /_m\d/.test(t[0])), 'úsporná třída načítá poloviční panoramata');
}
ok(!errs.length, `konzole bez chyb${errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''}`);
console.log(bad ? `NEPROŠLO ${bad} z ${n}` : `všech ${n} kontrol v pořádku`);
await browser.close();
srv.close();
process.exit(bad ? 1 : 0);
