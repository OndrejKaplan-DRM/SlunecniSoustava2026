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
  const cekej = (ms) => new Promise((r) => setTimeout(r, ms));
  const mimoPovrch = (rychle) => {
    if (!S.surf) return;
    if (rychle || !povrch.exit) povrch.exit({ now: true });
    else povrch.exit({ now: true });
  };
  const AK = {
    let(x, rychle) {
      const i = id(x.a[0]),
        r = x.o.r ? +x.o.r : 0,
        alt = r ? shape[i].rmax * r : undefined;
      if (S.surf) povrch.exit({ now: true });
      if (rychle || S.focus === i) {
        if (S.focus !== i) S.jump(i);
        if (alt) S.cam.alt = S.cam.altT = alt;
        if (S.focus === i && !rychle && alt) S.cam.altT = alt;
      } else S.flyTo(i, alt ? { alt, force: true } : { force: true });
      if (x.o.yaw !== undefined) S.cam.yaw = +x.o.yaw * DEG;
      if (x.o.pitch !== undefined) S.cam.pitch = +x.o.pitch * DEG;
    },
    skok(x) {
      return AK.let(x, true);
    },
    vys(x, rychle) {
      const a = shape[S.focus].rmax * +x.a[0];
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
        S.jd = najdiSlunce(i, lat, lon, +x.o.slunce, x.o.zapad !== undefined, x.o.od ? JD_ISO(x.o.od) : S.jd);
      }
      const o = { landed: !rychle };
      if (x.o.pohled) o.track = id(x.o.pohled);
      if (x.o.az !== undefined) o.az = +x.o.az;
      if (x.o.el !== undefined) o.el = +x.o.el;
      if (x.o.fov !== undefined) o.fov = +x.o.fov;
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
  return { proved, AK, mimoPovrch, EARTH, B };
}
