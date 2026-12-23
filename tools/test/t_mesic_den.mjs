// Zkouška 3.1: Měsíc na denní obloze z povrchu Země. Místo a čas okna příběhu P15 (Český ráj, 28. 5. 2027 ráno, Slunce 12°; díl
// sám má od 3.2 vlastní obraz okna, krajinu enginu tu proto postaví přímo akce „pristat“):
// Měsíc v poslední čtvrti asi 29° nad jihem musí být vidět jako bledý kotouč osvětlený z východu (dřív ho práh kontrastu
// pro hvězdy schoval celý). Kontroly: datum a poloha Měsíce, osvětlená část, jas osvětlené strany nad oblohou, neosvětlená
// strana splývá s oblohou, kotouč je na snímku z okna. node tools/test/t_mesic_den.mjs <složka>
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const sharp = createRequire(path.resolve('package.json'))('sharp');
const [out = '/tmp/t_mesic_den'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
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
let chyb = 0;
const ok = (c, t) => (console.log(`${c ? 'ok ' : 'CHYBA'} ${t}`), c || chyb++);
const b = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const er = [];
p.on('pageerror', (e) => er.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.evaluate(() => document.querySelector('#sp-go').click());
await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await p.evaluate(() => window.S200.vyprava.spust('p15', 0, 0));
await p.waitForFunction(() => document.querySelector('#vy-titul.on'), null, { timeout: 20000 });
await p.waitForFunction(() => !document.querySelector('#vy-titul.on'), null, { timeout: 60000 });
await p.evaluate(() => window.S200.vyprava.pauza());
await p.evaluate(() =>
  window.S200.vyprava.akce.proved(
    'cisto|pristat:earth,50.52,15.22,hned,slunce=12,rano,od=2027-05-27,az=175,el=12,fov=62',
    true
  )
);
await p.waitForFunction(() => window.S200.S.surf, null, { timeout: 60000 });
await p.waitForTimeout(6000);
/* poloha Měsíce z místa okna a osvětlená část (stejná matematika jako zkouška věrnosti proti JPL Horizons) */
const smer = () =>
  p.evaluate(() => {
    const { S, misto, sim } = window.S200,
      q = S.surf,
      f = misto.siteFrame(q.i, q.lat, q.lon, S.jd),
      d = misto.toBody(f, q.i, sim.MOON),
      ae = misto.azEl(f, d[0], d[1], d[2]),
      P = sim.P,
      i = q.i;
    return {
      jd: S.jd,
      az: (ae[0] * 180) / Math.PI,
      el: (ae[1] * 180) / Math.PI,
      km: Math.hypot(...d),
      lit: misto.litFrac(sim.MOON, P[i * 3] + f.p[0], P[i * 3 + 1] + f.p[1], P[i * 3 + 2] + f.p[2]),
      azR: ae[0],
      elR: ae[1],
    };
  });
const m = await smer();
const ut = new Date((m.jd - 2440587.5) * 864e5).toISOString();
ok(ut.startsWith('2027-05-28T04:'), `ráno okna ${ut} (28. 5. 2027 kolem 4:30 UT)`);
/* JPL Horizons 28. 5. 2027 4:30 UT z 50,52° s. š., 15,22° v. d.: azimut asi 174°, výška asi 29°, 54 % osvětleno */
ok(
  Math.abs(m.az - 173.5) < 2 && Math.abs(m.el - 29.2) < 1.5,
  `Měsíc azimut ${m.az.toFixed(1)}°, výška ${m.el.toFixed(1)}°`
);
ok(Math.abs(m.lit - 0.54) < 0.03, `osvětleno ${(m.lit * 100).toFixed(1)} % (Horizons 54 %)`);
ok(Math.abs(m.km - 397740) < 3000, `vzdálenost ${Math.round(m.km)} km (Horizons 397 740 km)`);
/* snímek z okna (pohled z příběhu) a pohled přímo na Měsíc */
await p.screenshot({ path: `${out}/okno.png`, timeout: 180000 });
await p.evaluate(
  ([az, el]) => {
    const q = window.S200.S.surf;
    q.az = az;
    q.el = el;
  },
  [m.azR, m.elR]
);
await p.waitForTimeout(2500);
await p.screenshot({ path: `${out}/mesic.png`, timeout: 180000 });
const { data, info } = await sharp(`${out}/mesic.png`).raw().toBuffer({ resolveWithObject: true });
const px = (x, y) => {
  const k = (Math.round(y) * info.width + Math.round(x)) * info.channels;
  return [data[k], data[k + 1], data[k + 2]];
};
const cx = info.width / 2,
  cy = info.height / 2;
/* obloha kolem: prstenec 30–40 bodů od středu; východní (osvětlená) strana je v obraze vlevo, západní vpravo */
let ob = [0, 0, 0],
  n = 0;
for (let a = 0; a < 360; a += 10)
  for (const r of [30, 35, 40]) {
    const c = px(cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180));
    ob = ob.map((v, k) => v + c[k]);
    n++;
  }
ob = ob.map((v) => v / n);
let vychod = 0,
  zapad = 0;
for (let dy = -3; dy <= 3; dy++)
  for (let dx = 2; dx <= 6; dx++) {
    vychod = Math.max(vychod, px(cx - dx, cy + dy)[0]);
    zapad = Math.max(zapad, px(cx + dx, cy + dy)[0]);
  }
ok(
  vychod - ob[0] > 35,
  `osvětlená východní strana o ${Math.round(vychod - ob[0])} jasnější než obloha (červená, nejméně 35)`
);
ok(zapad - ob[0] < 12, `neosvětlená západní strana splývá s oblohou (rozdíl ${Math.round(zapad - ob[0])})`);
ok(!er.length, `stránka bez chyb${er.length ? ': ' + er.slice(0, 3).join(' | ') : ''}`);
console.log(chyb ? `${chyb} chyb` : 'bez chyb');
await b.close();
srv.close();
process.exit(chyb ? 1 : 0);
