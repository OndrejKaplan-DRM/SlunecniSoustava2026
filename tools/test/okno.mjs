// Ladicí okno (3.3): trvale spuštěná aplikace, které se posílají příkazy po HTTP – místo, natočení, snímek, kód, výměna textu shaderu za běhu.
// Jeden pokus trvá 3–5 s místo 40 s s novým startem. node tools/test/okno.mjs <port> <složka sestavení> [960x540]; příkazy POST jako JSON:
// [{"cmd":"misto","m":{"lat":43.27,"lon":17,"adj":1,"el":40,"azb":35,"skl":-9}},{"cmd":"foto","p":"/tmp/a.jpg"},{"cmd":"reload"},
//  {"cmd":"natoc","m":{"azb":0,"skl":-30,"kvode":10}},{"cmd":"js","code":"…"},{"cmd":"zam","co":"část klíče látky","zam":[["text","náhrada"]]}]
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
const PORT = +process.argv[2],
  DIST = process.argv[3],
  [W, H] = (process.argv[4] || '1280x720').split('x').map(Number);
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.png': 'image/png',
};
const srv = http
  .createServer((q, r) => {
    const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
    fs.readFile(f, (e, d) => {
      if (e) {
        r.writeHead(404);
        r.end();
      } else {
        r.writeHead(200, {
          'content-type': MIME[path.extname(f)] || 'application/octet-stream',
          'cache-control': 'no-store',
        });
        r.end(d);
      }
    });
  })
  .listen(0);
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let page,
  errs = [];
async function start() {
  if (page) await page.close();
  errs = [];
  page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', (e) =>
    errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' | '))
  );
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 1500));
  });
  await page.goto(`http://localhost:${srv.address().port}/` + (process.env.QS || ''));
  await page.waitForFunction(() => window.S200 && window.S200.S, null, { timeout: 60000 });
  await page.evaluate(() => document.querySelector('#sp-go').click());
  await page.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
  await page.evaluate(
    (kv) => {
      document.body.classList.add('cine');
      const { S } = window.S200;
      S.paused = true;
      if (kv !== null) Object.defineProperty(S, 'quality', { get: () => window.__kv, set() {} });
      window.__kv = kv;
      const st = document.createElement('style');
      st.textContent = 'body.cine #vy-pill, .vy-x, #cine-x { display:none !important }';
      document.head.appendChild(st);
    },
    process.env.KVALITA ? +process.env.KVALITA : 2
  );
}
async function misto(m) {
  const jd = await page.evaluate(async (m) => {
    const { S, sim, povrch, misto } = window.S200,
      i = sim.idx.get(m.id || 'earth'),
      D = Math.PI / 180;
    if (S.surf) povrch.exit({ now: true });
    await S.krajina.prep(i);
    if (m.adj) {
      const a = S.krajina.adjust(i, m.lat, m.lon, m.utes);
      if (a) {
        m.lat = a.lat;
        m.lon = a.lon;
        window.__adj = a;
      }
    }
    let jd = new Date((m.den || '2026-06-10') + 'T00:00:00Z').getTime() / 86400000 + 2440587.5;
    if (m.jd) jd = m.jd;
    else {
      const step = Math.min(Math.abs(misto.solarDay(i) || 1) / 200, 2),
        E = (t) => misto.elevAt(i, m.lat, m.lon, sim.SUN, t) / D;
      let e0 = E(jd);
      for (let k = 0; k < 900; k++) {
        const e1 = E(jd + step),
          hit = e0 < m.el !== e1 < m.el && (m.rano === undefined || (m.rano ? e1 > e0 : e1 < e0));
        if (hit) {
          let a = jd,
            b = jd + step;
          for (let j = 0; j < 26; j++) {
            const c = (a + b) / 2;
            if (E(c) < m.el === e0 < m.el) a = c;
            else b = c;
          }
          jd = (a + b) / 2;
          break;
        }
        jd += step;
        e0 = e1;
      }
    }
    S.jd = jd;
    sim.updateAll(jd);
    povrch.enter(
      i,
      m.lat,
      m.lon,
      m.pristat
        ? { landed: true, utes: m.utes, ...(m.az === undefined ? {} : { az: m.az, el: -4 }) }
        : { fov: m.fov || 68, el: m.skl ?? -4, quiet: false, utes: m.utes }
    );
    if (m.pristat) {
      S.descU = m.pristat;
      S.wake();
      return jd;
    }
    S.surf.track = -1;
    S.wake();
    return jd;
  }, m);
  if (m.pristat) {
    await page.waitForTimeout(1500);
    return { jd, adj: await page.evaluate(() => window.__adj || null) };
  }
  await page.waitForFunction(() => window.S200.S.surf && !window.S200.S.trans, null, { timeout: 90000 });
  await page.waitForTimeout(800);
  await natoc(m);
  await page.waitForTimeout(m.ceka || 1800);
  return { jd, adj: await page.evaluate(() => window.__adj || null) };
}
const natoc = (m) =>
  page.evaluate(async (m) => {
    const { S, sim, povrch } = window.S200,
      D = Math.PI / 180;
    S.surf.track = -1;
    const br = S.krajina.breh && S.krajina.breh();
    if (m.azb !== undefined && br) S.surf.az = br.az + m.azb * D;
    else if (m.daz !== undefined) S.surf.az = S.surfDir(sim.SUN).az + m.daz * D;
    else if (m.az !== undefined) S.surf.az = m.az * D;
    if (m.skl !== undefined) S.surf.el = m.skl * D;
    if (m.fov) S.surf.fov = m.fov;
    if (m.kde) window.S200.chuze.skoc(m.kde[0], m.kde[1]);
    if (m.kvode !== undefined && br)
      window.S200.chuze.skoc(
        Math.sin(br.az) * m.kvode + Math.cos(br.az) * (m.bok || 0),
        -Math.cos(br.az) * m.kvode + Math.sin(br.az) * (m.bok || 0)
      );
    if (m.js) await (0, eval)(`(async()=>{const { S, sim, povrch } = window.S200;${m.js}})()`);
    S.krajina.follow(S.surf.walk ? S.surf.walk.x : 0, S.surf.walk ? S.surf.walk.z : 0);
    S.wake();
  }, m);
const snimek = async (p, n = 3) => {
  await page.evaluate(async (n) => {
    const { S } = window.S200;
    for (let k = 0; k < n; k++) {
      S.wake();
      await new Promise((r) => requestAnimationFrame(r));
    }
  }, n);
  await page.screenshot({ path: p, type: 'jpeg', quality: 92, timeout: 180000 });
};
const CMD = {
  reload: () => start().then(() => 'ok'),
  misto: (b) => misto(b.m),
  natoc: (b) => natoc(b.m).then(() => 'ok'),
  js: (b) => page.evaluate(b.code),
  foto: (b) => snimek(b.p, b.n).then(() => b.p),
  velikost: (b) => page.setViewportSize({ width: b.w, height: b.h }).then(() => 'ok'),
  /* nahradit text shaderu za běhu: co = jméno defines/části klíče programu, zam = [[z, na], …] */
  zam: (b) =>
    page.evaluate(({ co, zam }) => {
      const sc = window.S200.S.krajina.scena();
      let n = 0,
        chybi = [];
      const done = new Set();
      sc.traverse((o) => {
        const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        for (const m of ms) {
          if (done.has(m) || !m.onBeforeCompile) continue;
          const kl = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
          if (co && !kl.includes(co)) continue;
          done.add(m);
          const puv = m.__puv || m.onBeforeCompile,
            kl0 = m.__kl || kl;
          m.__puv = puv;
          m.__kl = kl0;
          m.onBeforeCompile = (sh, r) => {
            puv(sh, r);
            for (const [a, c] of zam) {
              if (!sh.fragmentShader.includes(a) && !sh.vertexShader.includes(a)) chybi.push(a.slice(0, 60));
              sh.fragmentShader = sh.fragmentShader.split(a).join(c);
              sh.vertexShader = sh.vertexShader.split(a).join(c);
            }
          };
          const nk = kl0 + '|' + zam.map((z) => z.join('→')).join(';');
          m.customProgramCacheKey = () => nk;
          m.needsUpdate = true;
          n++;
        }
      });
      window.__chybi = chybi;
      window.S200.S.wake();
      return n;
    }, b),
  chyby: () => {
    const e = [...new Set(errs)];
    errs = [];
    return e.slice(0, b0.n || 8);
  },
};
let b0 = {};
await start();
http
  .createServer((q, r) => {
    let d = '';
    q.on('data', (c) => (d += c));
    q.on('end', async () => {
      try {
        const L = [].concat(JSON.parse(d)),
          out = [];
        for (const b of L) {
          b0 = b;
          const t = Date.now();
          const v = await CMD[b.cmd](b);
          out.push({ cmd: b.cmd, ms: Date.now() - t, v });
        }
        r.end(JSON.stringify({ out, chyby: [...new Set(errs)].slice(0, 6) }, null, 1));
      } catch (e) {
        r.end(
          JSON.stringify({ chyba: String(e.stack || e).slice(0, 1500), chyby: [...new Set(errs)].slice(0, 6) }, null, 1)
        );
      }
    });
  })
  .listen(PORT, () => console.log('ready ' + PORT));
