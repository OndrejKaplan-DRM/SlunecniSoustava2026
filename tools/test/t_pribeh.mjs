// Zkouška příběhu v prohlížeči (3.1): pustí příběh, u každé repliky udělá snímek a na kontrolních bodech ověří, že je vidět
// jen to, co příběh povoluje; na konci musí být aplikace ve stejném stavu jako před ním.
// Na každé replice také: název kapitoly v ovládání sedí, texty a přístroje se nepřekrývají; u „rozhrani:1“ je rozhraní opravdu vidět.
// node tools/test/t_pribeh.mjs <složka> [p01] · KAP=0,3 jen vybrané kapitoly · RYCHLE=1 věty zkrátit na 0,9 s · BEZ=1 bez snímků
// · OKNO=390x844 velikost · MOB=1 dotykový telefon · HLAS=1 hlídat, že každá replika hrála z nahrávky celá (namluvený díl)
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { vidneTexty, vady } from './texty.mjs';
const out = process.argv[2] || '/tmp/pb',
  id = process.argv[3] || 'p01',
  KAP = process.env.KAP ? process.env.KAP.split(',').map(Number) : null;
fs.mkdirSync(out, { recursive: true });
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};
const srv = http
  .createServer((q, r) => {
    const f = path.join('dist', decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
    fs.readFile(f, (e, d) =>
      e
        ? (console.log('  404: ' + f), r.writeHead(404), r.end())
        : (r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }), r.end(d))
    );
  })
  .listen(0);
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) bad++;
  console.log((c ? '  ok    ' : '  CHYBA ') + m);
};
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const [W, H] = (process.env.OKNO || '1280x720').split('x').map(Number);
const p = await b.newPage(
  Object.assign(
    { viewport: { width: W, height: H } },
    process.env.MOB ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}
  )
);
const er = [];
p.on('pageerror', (e) => er.push('PAGEERROR ' + e.message + (e.stack || '').split('\n').slice(1, 3).join(' ')));
p.on(
  'console',
  (m) =>
    (m.type() === 'error' ||
      (m.type() === 'warning' && /výprava|THREE/.test(m.text()) && !/parallel_shader|PCFSoft/.test(m.text()))) &&
    er.push(m.text().slice(0, 900))
);
await p.goto(`http://localhost:${srv.address().port}/${process.env.Q || ''}`);
await p.waitForFunction(() => window.S200, null, { timeout: 90000 });
await p.evaluate(() => document.querySelector('#sp-go').click());
await p.waitForFunction(() => !document.querySelector('#splash.on'), null, { timeout: 90000 });
await p.waitForTimeout(800);
const stavPred = () =>
  p.evaluate(() => {
    const S = window.S200.S;
    return {
      jd: S.jd,
      focus: S.focus,
      alt: Math.round(S.cam.alt),
      surf: !!S.surf,
      orb: S.orbMode,
      lab: S.labMode,
      con: S.conMode,
      gam: S.gamma,
      paused: S.paused,
      rate: S.rateIdx,
      tr: document.body.className
        .split(/\s+/)
        .filter((x) => !/^(odkl|tl)/.test(x))
        .sort()
        .join(' '),
    };
  });
await p.evaluate(() => {
  const S = window.S200.S;
  S.jump(5);
  S.paused = true;
  if (S.cam) S.cam.alt = S.cam.altT;
});
await p.waitForTimeout(600);
const pred = await stavPred();
if (process.env.RYCHLE)
  await p.evaluate(() => {
    const H = window.S200.vyprava.H,
      f = H.info;
    H.info = (t, s) => Object.assign({}, f(t, s), { ms: 900 });
  });
/* co je vidět: prvky přímo v <body>, které nejsou v seznamu povoleného */
const navic = () =>
  p.evaluate(() =>
    [...document.body.children]
      .filter(
        (e) =>
          !/^(SCRIPT|STYLE)$/.test(e.tagName) &&
          !['gl', 'ov', 'skyair', 'toast'].includes(e.id) &&
          !e.classList.contains('vy-ui') &&
          !e.classList.contains('pb')
      )
      .filter((e) => {
        const c = getComputedStyle(e),
          r = e.getBoundingClientRect();
        return (
          c.visibility !== 'hidden' &&
          c.display !== 'none' &&
          +c.opacity > 0.02 &&
          r.width > 2 &&
          r.height > 2 &&
          !document.body.classList.contains('pb-ui')
        );
      })
      .map((e) => '#' + e.id + '.' + e.className)
  );
/* texty a přístroje příběhu se nesmí navzájem překrývat a popisek nad víčkem nesmí ležet na sklenici */
const prekryvy = () =>
  p.evaluate(() => {
    const N = window.S200.S.nitro,
      V = [
        '#vy-tit',
        '#vy-pill' /* 3.2: titulky stojí v dolním pruhu kina, ovládání jim nesmí překážet */,
        '#pb-hod',
        '#pb-skl',
        '#pb-hl .uk .b',
        '#pb-tep',
        '#pb-vah',
        '#pb-wat1',
        '#pb-wat2',
        '#pb-poc',
        '#pb-stari .ot',
        '#pb-stari button',
        '#pb-watt .v svg',
        '#pb-watt .v span',
        '#pb-watt .uk',
        '#pb-watt .tl button',
        '#pb-vys',
        /* P02 Slunce o půlnoci */
        '#ne-hled .sip',
        '#ne-od .ot',
        '#ne-od button',
        '#ne-tt',
        '#ne-dr button',
        '#ne-dr .po',
        /* P14 Slza */
        '#sl-ilu',
        '#sl-tip .ot',
        '#sl-tip button',
        '#sl-tt',
        '#sl-kal .kd',
        '#sl-kal .z span',
        '#sl-puv',
        /* P15 Buňka */
        '#bk-tip .ot',
        '#bk-tip button',
        '#bk-tt',
        '#bk-den',
        /* P16 Kulička na Václaváku */
        '#at-tip .ot',
        '#at-tip button',
        '#at-od .r',
        '#bk-od .r',
        '#at-tt',
        '#at-mer .uk span',
        '#at-mer .us.on b',
        /* P17 Elektron není kulička */
        '#el-tip .ot',
        '#el-tip button',
        '#el-od .r',
        '#el-tt',
        '#el-ha button',
      ]
        .flatMap((q) => [...document.querySelectorAll(q)].map((e) => [q, e]))
        .filter(([, e]) => {
          for (let x = e; x && x !== document.body; x = x.parentElement) {
            const c = getComputedStyle(x);
            if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < 0.15) return false;
          }
          return (
            e.getBoundingClientRect().width > 2 &&
            (e.tagName === 'svg' || e.tagName === 'CANVAS' || e.className === 'uk' || e.textContent.trim() !== '')
          );
        })
        .map(([q, e]) => [q, e.getBoundingClientRect()]),
      o = [],
      jede = ['#vy-tit', '#vy-pill'].some((q) => document.querySelector(q).getAnimations().length),
      jedeUk =
        !!document.querySelector('#at-mer .uk') && document.querySelector('#at-mer .uk').getAnimations().length > 0;
    for (let a = 0; a < V.length; a++)
      for (let b = a + 1; b < V.length; b++) {
        if (/watt/.test(V[a][0]) && /watt/.test(V[b][0])) continue; /* posuvník smí jet přes obrázky na ose */
        if (/#sl-kal/.test(V[a][0]) && /#sl-kal/.test(V[b][0]) && V[a][0] !== V[b][0])
          continue; /* datum kurzoru × popisek značky v jiném řádku */
        if (jede && /vy-(tit|pill)$/.test(V[a][0]) && /vy-(tit|pill)$/.test(V[b][0]))
          continue; /* titulky a lišta si právě mění místo */
        if (jedeUk && /at-mer/.test(V[a][0]) && /at-mer/.test(V[b][0]))
          continue; /* ukazatel měřítka právě projíždí kolem popisků */
        const [r, s] = [V[a][1], V[b][1]],
          x = Math.min(r.right, s.right) - Math.max(r.left, s.left),
          y = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top);
        if (x > 3 && y > 3) o.push(`${V[a][0]} × ${V[b][0]} (${Math.round(x)} × ${Math.round(y)} px)`);
      }
    /* nic z přístrojů nesmí zmizet pod černým pruhem kina */
    const ph = parseFloat(getComputedStyle(document.body, '::before').height) || 0;
    for (const [q, r] of V)
      if (/#sl-kal/.test(q)) {
        if (r.top < -2 || r.bottom > ph + 2)
          o.push(`${q} vyčnívá z horního pruhu kina`); /* kalendář vesmíru patří do pruhu */
      } else if (/-tt$/.test(q) && !document.body.classList.contains('mob')) {
        if (r.top < innerHeight - ph - 2 || r.bottom > innerHeight + 2) o.push(`${q} není v dolním pruhu kina`);
      } else if (q === '#vy-pill') {
        if (r.bottom > innerHeight + 2 || r.left < -2 || r.right > innerWidth + 2)
          o.push('ovládání příběhu vyčnívá z obrazovky');
      } else if (q === '#vy-tit' && document.body.classList.contains('pb-ui')) {
        /* P01: rozhraní se vrátilo, aby se mohlo vypařit – titulky pak stojí nad spodní lištou */
        const dk = document.querySelector('#dock'),
          d = dk.getBoundingClientRect(),
          /* lišta se při vypařování zvedá a vlní (animace), proto se měří jen v klidu; rámeček titulků má prázdný okraj */
          taje = [dk, dk.parentElement].some((e) => getComputedStyle(e).animationName !== 'none');
        if (!taje && d.height > 2 && r.bottom > d.top + 9)
          o.push(`titulky leží přes spodní lištu (${Math.round(r.bottom)} × ${Math.round(d.top)})`);
      } else if (q === '#vy-tit' && jede) {
        continue; /* právě sjíždějí od lišty do pruhu (lišta se zrovna schovala), nebo zpátky */
      } else if (
        q === '#vy-tit' &&
        document.body.classList.contains('vy-klid') &&
        !document.body.classList.contains('land')
      ) {
        /* tři řádky na telefonu smějí přečnívat o kousek do obrazu, ne za okraj obrazovky */
        if (r.top < innerHeight - ph - 16 || r.bottom > innerHeight + 1 || r.left < -2 || r.right > innerWidth + 2)
          o.push(`titulky nejsou v dolním pruhu kina (${Math.round(r.top)}–${Math.round(r.bottom)} z ${innerHeight})`);
      } else if (q === '#vy-tit' && !document.body.classList.contains('land')) {
        /* 3.2: ovládání je vidět – titulky stojí těsně nad ním a do obrazu sahají nejvýš třemi řádky */
        const l = document.querySelector('#vy-pill').getBoundingClientRect();
        if (
          (l.height > 0 && r.bottom > l.top + 1) ||
          r.top < innerHeight - ph - 62 ||
          r.left < -2 ||
          r.right > innerWidth + 2
        )
          o.push(
            `titulky nestojí nad ovládáním (${Math.round(r.top)}–${Math.round(r.bottom)}, lišta od ${Math.round(l.top)})`
          );
      } else if (r.top < ph - 2 || r.bottom > innerHeight - ph + 2 || r.left < -2 || r.right > innerWidth + 2)
        o.push(`${q} je pod černým pruhem nebo mimo obraz`);
    if (N.ma().sklenice && N.sklenice().viditelna()) {
      const q = N.sklenice(),
        y = q.kotva('vicko')[1] - q.bodu() * 0.12;
      for (const [s, r] of V)
        if (/wat[12]/.test(s) && r.bottom > y - 2) o.push(`${s} leží na víčku (${Math.round(r.bottom - y)} px)`);
    }
    return o;
  });
/* akce „rozhrani:1“ slibuje celé rozhraní: lišty, karta Slunce, dolní řada, mapka a žádné černé pruhy přes ně */
const rozhrani = () =>
  p.evaluate(() => {
    const mob = document.body.classList.contains('mob'),
      chybi = ['#top', '#tools', '#dock', '#mini', '#card'].filter((q) => {
        const e = document.querySelector(q);
        if (mob && /card|mini|tools/.test(q)) return false;
        for (let x = e; x && x !== document.body; x = x.parentElement) {
          const c = getComputedStyle(x);
          if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < 0.9) return true;
        }
        return !e || e.getBoundingClientRect().width < 10;
      });
    if (parseFloat(getComputedStyle(document.body, '::before').height) > 2) chybi.push('pruhy kina');
    return chybi;
  });
const st = () => p.evaluate(() => window.S200.vyprava.stav());
/* hlas: u každé repliky odkud hrála (nahrávka, hlas prohlížeče, jen titulky) a jak dlouho skutečně trvala proti délce v indexu */
await p.evaluate(() => {
  const H = window.S200.vyprava.H,
    f = H.rekni;
  window.__hl = [];
  H.rekni = (t, s, on) => {
    const o = f(t, s, on),
      z = { t0: performance.now(), ms: o.ms, n: !!(o.info && o.info.nahrano) };
    window.__hl.push(z);
    o.hotovo.then((d) => Object.assign(z, { t1: performance.now(), d, zdroj: o.zdroj, dohrano: o.dohrano }));
    return o;
  };
});
const pocet = await p.evaluate((id) => window.S200.vyprava.delky(id), id);
let snimky = [],
  videl = false;
for (const k of KAP || [0]) {
  await p.evaluate(([id, k]) => window.S200.vyprava.spust(id, k, 0), [id, k]);
  await p.waitForFunction(() => document.querySelector('#vy-titul.on'), null, { timeout: 20000 });
  if (!process.env.BEZ && k === (KAP || [0])[0])
    await p.screenshot({ path: `${out}/titul.jpg`, type: 'jpeg', quality: 84 });
  await p.waitForFunction(() => !document.querySelector('#vy-titul.on'), null, { timeout: 60000 });
  let min = '';
  for (;;) {
    const s = await st();
    if (s.stav === 'nic' || (KAP && s.bi !== k)) break;
    const kl = s.bi + '.' + s.ri;
    if (kl !== min) {
      min = kl;
      const d = pocet[s.bi][s.ri];
      await p.waitForTimeout(process.env.RYCHLE ? 300 : Math.max(500, d * 0.72));
      if (!process.env.BEZ) {
        const f = `${out}/${String(s.bi).padStart(2, '0')}_${String(s.ri).padStart(2, '0')}.jpg`;
        await p.screenshot({ path: f, type: 'jpeg', quality: 84, timeout: 120000 });
        snimky.push(f);
      }
      /* 3.2: texty psané do obrazu se nesmí křížit s jinými ani mizet pod oknem, pruhem kina nebo okrajem */
      const tv = vady(await vidneTexty(p));
      if (tv.length && (await st()).stav !== 'nic') ok(false, `replika ${kl}: texty ${tv.join('; ')}`);
      const x = await navic();
      /* příběh mohl mezitím skončit (pomalý snímek poslední věty) – pak je rozhraní aplikace zase vidět správně */
      if (x.length && (await st()).stav !== 'nic') ok(false, `replika ${kl}: navíc je vidět ${x.join(', ')}`);
      const pr = await prekryvy();
      if (pr.length && (await st()).stav !== 'nic') ok(false, `replika ${kl}: překryv ${pr.join(', ')}`);
      /* ovládání a stav přehrávače v jednom okamžiku (dvě volání za sebou se při pomalém kreslení rozejdou o přechod kapitoly) */
      const [kp, tedka] = await p.evaluate(() => [
        [...document.querySelectorAll('#vy-pill .kap button')].findIndex((e) => e.classList.contains('ted')),
        window.S200.vyprava.stav(),
      ]);
      if (tedka.stav !== 'nic' && kp !== tedka.bi) ok(false, `replika ${kl}: ovládání ukazuje kapitolu ${kp + 1}`);
      if (await p.evaluate(() => document.body.classList.contains('pb-ui') && !document.querySelector('.pb-hori'))) {
        const ch = await rozhrani();
        ok(!ch.length, `replika ${kl}: rozhraní před odpařením ${ch.length ? 'chybí ' + ch.join(', ') : 'celé vidět'}`);
        videl = true;
      }
      const c = await p.evaluate(() => window.S200.vyprava.pribeh.ceka());
      if (c) {
        /* tip nebo hra: odpovědět jako člověk */
        await p.waitForTimeout(700);
        const co = await p.evaluate(() => {
          const s = document.querySelector('#pb-stari.on:not(.vybrano) button[data-k="2"]'),
            w = document.querySelector('#pb-watt.on.hra button'),
            o = document.querySelector('#ne-od.on:not(.vybrano) button:last-child'),
            d = document.querySelector('#ne-dr.on button.chci'),
            sl = document.querySelector('#sl-tip.on:not(.vybrano) button[data-k="3"]'),
            bk = document.querySelector('#bk-tip.on:not(.vybrano) button[data-k="3"]'),
            at = document.querySelector('#at-tip.on:not(.vybrano) button[data-k="2"]'),
            el = document.querySelector('#el-tip.on:not(.vybrano) button[data-k="0"]'),
            ha = document.querySelector('#el-ha.on:not(.hotovo) button');
          if (s) return (s.click(), 'stáří');
          if (sl) return (sl.click(), 'slza');
          if (bk) return (bk.click(), 'buňka');
          if (at) return (at.click(), 'prázdno');
          if (el) return (el.click(), 'elektron');
          if (ha) return (ha.click(), 'filtr H-alfa');
          if (w) return (w.click(), 'watty');
          if (o) return (o.click(), 'odhad');
          if (d) return (d.click(), 'druh');
          if (document.querySelector('#ne-hled.on')) return 'rozhled';
          return 'hra';
        });
        if (co === 'rozhled') {
          /* P02: rozhlédnout se tahem do strany a namířit dolů tahem nahoru jako člověk */
          let tahu = 0;
          const t0 = Date.now(),
            smer = () =>
              p.evaluate(() => {
                const s = window.S200.vyprava.pribeh.NE.Z.stav();
                return [Math.round(s.az), Math.round(s.el)];
              }),
            od = await smer();
          for (let i = 0; i < 6 && (await p.evaluate(() => window.S200.vyprava.pribeh.ceka())); i++) {
            tahu++;
            const svisle = (await p.evaluate(() => window.S200.vyprava.pribeh.NE.Z.rezim())) === 'noc:dolu',
              [x0, y0, x1, y1] = svisle ? [0.5, 0.75, 0.5, 0.25] : [0.3, 0.5, 0.7, 0.5];
            await p.mouse.move(W * x0, H * y0);
            await p.mouse.down();
            await p.mouse.move(W * x1, H * y1, { steps: 6 });
            await p.mouse.up();
            await p.waitForTimeout(500);
          }
          console.log(
            `  ${kl} po ${tahu} tazích za ${((Date.now() - t0) / 1000).toFixed(1)} s, azimut a výška: ${od} → ${await smer()}`
          );
        }
        if (co === 'hra') {
          for (let i = 0; i < 9; i++) {
            /* P17: Balmerovy lístky s čísly leží na papíru, klikne se přímo na ně */
            const li = await p.evaluate((i) => {
              const s = window.S200.vyprava.pribeh.EL.Z.stav();
              return s && s.listky && s.listky.length ? s.listky[[2, 3, 1, 0][i % 4]] : null;
            }, i);
            if (li) await p.mouse.click(li[0], li[1]);
            else await p.mouse.click(W * (0.3 + 0.05 * i), H * 0.3);
            await p.waitForTimeout(500);
            if (i === 5) {
              const tv = vady(await vidneTexty(p));
              if (tv.length) ok(false, `replika ${kl} při hře: texty ${tv.join('; ')}`);
            }
            if (i === 5 && !process.env.BEZ)
              await p.screenshot({
                path: `${out}/${String(s.bi).padStart(2, '0')}_${String(s.ri).padStart(2, '0')}b.jpg`,
                type: 'jpeg',
                quality: 84,
              });
          }
        }
        console.log(
          '  ' +
            kl +
            ' odpověď: ' +
            co +
            (id === 'p17' && co === 'hra'
              ? ' ' + (await p.evaluate(() => JSON.stringify(window.S200.vyprava.pribeh.EL.Z.stav()))).slice(0, 160)
              : '')
        );
      }
    }
    await p.waitForTimeout(150);
  }
  if (KAP) await p.evaluate(() => window.S200.vyprava.konec());
  await p.waitForTimeout(400);
}
if (!KAP || KAP.includes(3)) ok(videl || id !== 'p01', 'scéna s rozhraním na povrchu Slunce proběhla');
if (!KAP) {
  ok(await p.evaluate(() => !!document.querySelector('#vy-konec.on')), 'závěrečné okno s nástroji');
  await p.evaluate(() => document.querySelector('#vy-konec button[data-v="x"]').click());
}
await p.waitForTimeout(900);
const po = await stavPred();
for (const k of Object.keys(pred))
  if (k !== 'tr')
    ok(
      String(pred[k]) === String(po[k]) || (k === 'alt' && Math.abs(pred[k] - po[k]) < 2 + pred[k] * 0.02),
      `po konci stejné ${k}: ${pred[k]} → ${po[k]}`
    );
ok(!/pribeh|pb-|cine|vy-klid/.test(po.tr), 'po konci žádné třídy příběhu: ' + po.tr);
const zb = await p.evaluate(() => ({
  pb: [...document.querySelectorAll('.pb.on')].map((e) => e.id),
  uv: window.S200.S.nitro.uvnitr(),
  rez: window.S200.S.nitro.rezStav().o,
}));
ok(!zb.pb.length && !zb.uv && !zb.rez, 'přístroje příběhu sklizené, řez zavřený ' + JSON.stringify(zb));
console.log([...new Set(er)].slice(0, 12).join('\n') || 'konzole bez chyb');
ok(!er.length, 'žádná chyba v konzoli');
const hl = await p.evaluate(() => window.__hl);
{
  const hot = hl.filter((z) => z.t1 && z.d === 'konec'),
    zd = {};
  for (const z of hl) zd[z.zdroj || 'nedohrála'] = (zd[z.zdroj || 'nedohrála'] || 0) + 1;
  const pom = hot
      .filter((z) => z.zdroj === 'nahravka')
      .map((z) => (z.t1 - z.t0) / z.ms)
      .sort((a, b) => a - b),
    med = pom.length ? pom[Math.floor(pom.length / 2)] : 0;
  console.log(
    `  hlas: ${JSON.stringify(zd)}; skutečná délka / index: medián ${med.toFixed(3)}, ${pom.length ? pom[0].toFixed(3) + '–' + pom[pom.length - 1].toFixed(3) : '–'}`
  );
  fs.writeFileSync(out + '/hlas.json', JSON.stringify(hl));
  if (process.env.HLAS) {
    ok(
      hl.length > 0 && hl.every((z) => z.n),
      `všechny repliky mají nahrávku (${hl.filter((z) => z.n).length}/${hl.length})`
    );
    ok(!hl.some((z) => z.zdroj && z.zdroj !== 'nahravka'), 'žádná replika nespadla na hlas prohlížeče ani na titulky');
    ok(
      hot.every((z) => z.zdroj !== 'nahravka' || z.dohrano >= 0.98),
      `každá nahrávka dohrála do konce (nejméně ${Math.min(...hot.map((z) => z.dohrano || 0)).toFixed(3)})`
    );
    ok(
      pom.length && pom[0] > 0.9,
      'žádná nahrávka neskončila dřív, než měla (nejkratší ' + (pom[0] || 0).toFixed(3) + ' × délky)'
    );
  }
}
console.log(`${n} kontrol, ${bad} chyb`);
fs.writeFileSync(out + '/snimky.json', JSON.stringify(snimky));
await b.close();
srv.close();
process.exit(bad ? 1 : 0);
