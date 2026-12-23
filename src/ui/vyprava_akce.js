// Soustava 200 – akce výprav (3.0): co průvodkyně „dělá rukama“, zatímco mluví. Akce jsou krátké řetězce v textech výprav
// (src/data/vypravy/), např. 'let:jupiter,r=4|cas:6|drahy:2'. Každá akce umí i „rychlou“ podobu (rychle = true): po přerušení
// a návratu do výpravy se scéna obnoví skokem, bez letu a bez animovaného přistání.
import { B, idx, shape, SUN, EARTH } from '../core/sim.js';
import { elevAt, solarDay } from '../core/misto.js';

const DEG = Math.PI / 180;
const JD_ISO = (s) =>
  new Date(s.length <= 10 ? s + 'T12:00:00Z' : s.endsWith('Z') ? s : s + 'Z').getTime() / 86400000 + 2440587.5;

/* rozbor 'let:jupiter,r=4' → { n: 'let', a: ['jupiter'], o: { r: '4' } } */
export function rozeber(akce) {
  if (!akce) return [];
  return String(akce)
    .split('|')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const k = x.indexOf(':'),
        n = k < 0 ? x : x.slice(0, k),
        arg = k < 0 ? [] : x.slice(k + 1).split(',');
      const a = [],
        o = {};
      for (const p of arg) {
        const e = p.indexOf('=');
        if (e > 0) o[p.slice(0, e).trim()] = p.slice(e + 1).trim();
        else if (p.trim()) a.push(p.trim());
      }
      return { n, a, o };
    });
}

/* Okamžik, kdy je Slunce na místě (lat, lon) tělesa i ve výšce elev (°); zapad = při klesání. Hledá od jd0 dopředu. */
export function najdiSlunce(i, lat, lon, elev, zapad, jd0) {
  const sd = Math.abs(solarDay(i) || 1),
    krok = Math.min(sd / 96, 2);
  let jd = jd0,
    e0 = elevAt(i, lat, lon, SUN, jd) / DEG;
  for (let k = 0; k < 500; k++) {
    const t = jd + krok,
      e1 = elevAt(i, lat, lon, SUN, t) / DEG;
    const zasah = zapad ? e0 >= elev && e1 < elev : e0 < elev && e1 >= elev;
    if (zasah) {
      let a = jd,
        b = t;
      for (let j = 0; j < 30; j++) {
        const m = (a + b) / 2,
          em = elevAt(i, lat, lon, SUN, m) / DEG;
        if (em >= elev === e0 >= elev) a = m;
        else b = m;
      }
      return (a + b) / 2;
    }
    jd = t;
    e0 = e1;
  }
  return jd0;
}

export function createAkce(S, A, ui, povrch, obloha, okno) {
  const id = (s) => {
    const i = idx.get(s);
    if (i === undefined) throw new Error('výprava: neznámé těleso ' + s);
    return i;
  };
  const telo = (s) => (idx.has(s) ? idx.get(s) : -1);
  const cekej = (ms) => new Promise((r) => setTimeout(r, ms));
  const mimoPovrch = (rychle) => {
    if (!S.surf) return;
    if (rychle || !povrch.exit) povrch.exit({ now: true });
    else povrch.exit({ now: true });
  };
  /* plynulé natočení kamery k tělesu i (směr spočítá f() až v tu chvíli); během letu počká na přílet */
  const poPriletu = (i, rychle, f, r) => {
    const natoc = () => {
      if (S.focus !== i || S.surf) return;
      S.autoRot = false;
      const c = S.cam,
        [y1, p1] = f();
      if (r) c.altT = S.celeAlt(i, shape[i].rmax * r);
      if (rychle) {
        c.yaw = y1;
        c.pitch = p1;
        if (r) c.alt = c.altT;
        return;
      }
      const y0 = c.yaw,
        p0 = c.pitch,
        dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0)),
        t0 = performance.now(),
        T = 2200;
      const krok = () => {
        if (S.focus !== i || S.surf || S.flying()) return;
        const u = Math.min(1, (performance.now() - t0) / T),
          e = u * u * (3 - 2 * u);
        c.yaw = y0 + dy * e;
        c.pitch = p0 + (p1 - p0) * e;
        S.wake();
        if (u < 1) requestAnimationFrame(krok);
      };
      requestAnimationFrame(krok);
    };
    if (rychle || !S.flying()) return natoc();
    const t0 = performance.now(),
      hlidej = () => {
        if (!S.flying()) return natoc();
        if (performance.now() - t0 < 15000) setTimeout(hlidej, 120);
      };
    setTimeout(hlidej, 120);
  };
  const AK = {
    let(x, rychle) {
      const i = id(x.a[0]),
        r = x.o.r ? +x.o.r : 0,
        alt = r ? S.celeAlt(i, shape[i].rmax * r) : undefined;
      if (S.surf) povrch.exit({ now: true });
      if (rychle || S.focus === i) {
        if (S.focus !== i) S.jump(i);
        if (alt) S.cam.alt = S.cam.altT = alt;
        if (S.focus === i && !rychle && alt) S.cam.altT = alt;
      } else S.flyTo(i, alt ? { alt, force: true } : { force: true });
      if (x.o.yaw !== undefined) S.cam.yaw = +x.o.yaw * DEG;
      if (x.o.pitch !== undefined) S.cam.pitch = +x.o.pitch * DEG;
      /* 3.1: naklon = odklon pohledu od středu tělesa k obzoru (°) – let nízko nad povrchem */
      S.naklon((+x.o.naklon || 0) * DEG, rychle);
    },
    skok(x) {
      return AK.let(x, true);
    },
    vys(x, rychle) {
      const a = S.celeAlt(S.focus, shape[S.focus].rmax * +x.a[0]);
      S.cam.altT = a;
      if (rychle) S.cam.alt = a;
    },
    uhel(x) {
      if (x.a[0] !== undefined) S.cam.yaw = +x.a[0] * DEG;
      if (x.a[1] !== undefined) S.cam.pitch = +x.a[1] * DEG;
    },
    toc(x) {
      S.autoRot = x.a[0] !== 'off';
    },
    cas(x) {
      const v = x.a[0];
      if (v === 'stop') S.paused = true;
      else if (v === 'ted') {
        S.jd = Date.now() / 86400000 + 2440587.5;
        S.rateIdx = 1;
        S.paused = false;
      } else {
        S.rateIdx = Math.max(-10, Math.min(10, +v || 1));
        S.paused = false;
      }
    },
    datum(x) {
      S.jd = JD_ISO(x.a[0]);
    },
    drahy(x) {
      S.orbMode = +x.a[0];
    },
    popisky(x) {
      S.labMode = +x.a[0];
    },
    nad(x, rychle) {
      /* 3.0b: kamera nad místem tělesa: nad:jupiter,-21.4,-89.3,r=3,den (den = čas k místnímu poledni, ať je místo
         na denní straně). Během letu se jen posune čas, kamera se k místu plynule otočí až po příletu. */
      const i = telo(x.a[0]),
        lat = +x.a[1] || 0,
        lon = +x.a[2] || 0;
      if (i < 0 || S.surf) return;
      if (x.a.includes('den')) S.polednePro(i, lat, lon);
      poPriletu(i, rychle, () => S.smerNad(i, lat, lon), x.o.r ? +x.o.r : 0);
    },
    strana(x, rychle) {
      /* 3.0b: kamera pod úhlem od směru ke Slunci (0 = plně osvětlená strana, 90 = terminátor uprostřed, 150 = hlavně noc) */
      const i = S.cil(),
        u = (+x.a[0] || 0) * DEG;
      if (i < 0 || S.surf) return;
      poPriletu(
        i,
        rychle,
        () => {
          const [y, p] = S.smerKeSlunci(i);
          return [y + u, p * Math.cos(u)];
        },
        x.o.r ? +x.o.r : 0
      );
    },
    jas(x) {
      /* reálný jas (expozice jako u Země): u Neptunu je světla 900× méně */
      S.realBright = x.a[0] === '1';
      if (ui.refresh) ui.refresh();
    },
    mrizka(x) {
      /* osa rotace, rovník a poledníky */
      const chci = x.a[0] !== '0';
      if (ui.X && !!ui.X.grid !== chci && ui.act) ui.act('grid');
    },
    gamma(x) {
      /* zesvětlení noční strany (posuvník ☀ v liště), 0 = vypnuto */
      S.setGamma(Math.max(0, Math.min(1.5, +x.a[0] || 0)));
    },
    bila(x) {
      /* skutečná bílá barva Slunce (1) / žlutá jako v atlasech (0) */
      S.setSunWhite(+x.a[0] === 1);
    },
    velikost(x) {
      /* okno „Jak je to velké?“ pro těleso a[0], volitelně ve dvojici s a[1] */
      const i = telo(x.a[0]);
      if (i < 0 || !ui.act) return;
      S.select && S.select(i);
      document.body.classList.add('vy-cmp');
      try {
        ui.act('cmp');
        const j = x.a[1] ? telo(x.a[1]) : -1;
        if (j >= 0 && ui.cmp) ui.cmp.with(j);
      } catch (e) {}
    },
    zavri() {
      /* zavřít okna, která výprava otevřela (porovnání velikostí) */
      document.body.classList.remove('vy-cmp');
      if (!document.querySelector('#cmp.on')) return;
      try {
        if (ui.cmp) ui.cmp.with(-1); /* zastaví i 3D náhled dvojice a vrátí výchozí „sousedy“ */
      } catch (e) {}
      if (ui.toggle) ui.toggle('#cmp', false);
    },
    skvrna(x, rychle) {
      /* 3.0: kamera nad největší (k-tou) skupinou skvrn; r = výška v poloměrech Slunce */
      const vys = x.o.r ? +x.o.r : 0;
      S.ukazSkvrnu(+x.a[0] || 0, vys);
      if (rychle && vys) S.cam.alt = S.cam.altT;
    },
    souhvezdi(x) {
      S.conMode = +x.a[0];
    },
    filtr(x) {
      S.setSunMode(+x.a[0]);
    },
    pristat(x, rychle) {
      const i = id(x.a[0]),
        lat = +x.a[1],
        lon = +x.a[2];
      if (x.o.slunce !== undefined) {
        S.paused = true;
        /* 3.0b: příznak „zapad“ se píše bez rovnítka, rozbor ho dá mezi poziční argumenty (dřív se hledal jen v x.o → přistání
           „chvíli před západem“ vyšlo ráno při východu) */
        const zapad = x.a.includes('zapad') || x.o.zapad !== undefined;
        S.jd = najdiSlunce(i, lat, lon, +x.o.slunce, zapad, x.o.od ? JD_ISO(x.o.od) : S.jd);
      }
      const o = { landed: !rychle && !x.a.includes('hned') }; /* 3.1: hned = bez sestupu z oběžné dráhy */
      if (x.o.pohled) o.track = id(x.o.pohled);
      if (x.o.az !== undefined) o.az = +x.o.az;
      if (x.o.el !== undefined) o.el = +x.o.el;
      if (x.o.fov !== undefined) o.fov = +x.o.fov;
      if (x.o.snih !== undefined) o.snih = +x.o.snih; /* 3.1 (P14): „venku leží sníh“ – sníh zadaný příběhem */
      if (S.surf) povrch.exit({ now: true });
      povrch.enter(i, lat, lon, o);
      if (x.o.cas !== undefined) {
        S.rateIdx = +x.o.cas;
        S.paused = false;
      }
    },
    vzlet(x, rychle) {
      if (S.surf) povrch.exit(rychle ? { now: true } : {});
    },
    pohled(x) {
      if (!S.surf) return;
      if (x.a[0] === 'volny') S.surf.track = -1;
      else S.surf.track = id(x.a[0]);
    },
    obloha(x) {
      if (!obloha) return;
      if (x.a[0] === 'zavri') return obloha.close();
      if (obloha.fast) obloha.fast(true);
      obloha.open(x.a[0]);
    },
    foto(x) {
      if (x.a[0] === 'zavri') return okno.zavri();
      okno.foto(x.a[0], x.o);
    },
    karta(x) {
      if (x.a[0] === 'zavri') return okno.karta(-1);
      okno.karta(id(x.a[0]));
    },
    cekej(x, rychle) {
      return rychle ? null : cekej(+x.a[0] || 1000);
    },
  };
  /* provede řetězec akcí; vrací Promise, která počká na akce s čekáním (cekej) */
  function proved(akce, rychle = false) {
    const cek = [];
    for (const x of rozeber(akce)) {
      const f = AK[x.n];
      if (!f) {
        console.warn('výprava: neznámá akce', x.n);
        continue;
      }
      try {
        const p = f(x, rychle);
        if (p && p.then) cek.push(p);
      } catch (e) {
        console.warn('výprava: akce selhala', x.n, e.message);
      }
    }
    S.wake();
    return Promise.all(cek);
  }
  return { proved, AK, mimoPovrch, najdiSlunce, EARTH, B };
}
