// Soustava 200 – akce vyprávěných příběhů (3.1): co se děje, zatímco průvodkyně mluví. Doplňuje akce výprav (vyprava_akce.js)
// o let po paprsku, řez a nitro Slunce, sklenici, mikroskop, stínohru a hodiny. Každá akce má rychlou podobu (rychle = true):
// skok rovnou do výsledného stavu, aby šlo příběh kdekoli přerušit a navázat. Co akce vytvoří, uklidí cisto().
import { SUN, EARTH, P, shape, updateAll } from '../core/sim.js';
import { vzorek, CLOVEK } from '../core/slunce_nitro.js';
import { createHud, ROK, DEN } from './pribeh_hud.js';
import { createStinohra } from './stinohra.js';
import { createZvon } from '../audio/zvon.js';
import { createNeutrinaAkce } from './pribeh_neutrina.js';
import { createSlzaAkce } from './pribeh_slza.js';
import { createBunkaAkce } from './pribeh_bunka.js';
import { createAtomAkce } from './pribeh_atom.js';

const C_KM = 299792.458;
/* '-170000r', '-20d', '0' → sekundy před dopadem */
export const casZ = (s) => {
  const m = /^-?([\d.]+)([rdhms]?)$/.exec(String(s).trim());
  if (!m) throw new Error('hodiny: ' + s);
  return +m[1] * { r: ROK, d: DEN, h: 3600, m: 60, s: 1, '': 1 }[m[2]];
};

export function createPribehAkce(S, A, ui, povrch, ak) {
  const N = S.nitro,
    H = createHud(S),
    T = createStinohra(),
    Z = createZvon(A),
    AK = ak.AK;
  const V = { on: false, let: null, hra: null, poc: null, sway: null, svet: 0, skoku: 0 };
  /* P02: hledáček, průhledná Země, detektory, snímek z teček, tři druhy neutrin (pribeh_neutrina.js) */
  const NE = createNeutrinaAkce(S, A, () => V.veta || 0);
  /* P14: zimní okno se slzou, rok vesmíru, pec, hvězda, mračno, koloběh, kalendář a tabulka původu (pribeh_slza.js) */
  const SL = createSlzaAkce(S);
  const BK = createBunkaAkce(S, SL); /* P15 sdílí kalendář vesmíru z V1 */
  const AT = createAtomAkce(S, SL); /* P16: dlaň, měřítko 10ⁿ, fólie, náměstí, cukr, dotek (štítek ilustrace z V1) */
  const ms = (x, v) => (x.o.za !== undefined ? +x.o.za : v);
  const ease = (u) => u * u * (3 - 2 * u),
    hladce = (u) => u * u * u * (u * (6 * u - 15) + 10);

  /* ---- let po paprsku mezi Zemí a Sluncem: t = světelné vteřiny od Země; kamera je na spojnici, hodiny = t ---- */
  const AU_T = () =>
    (Math.hypot(P[EARTH * 3] - P[SUN * 3], P[EARTH * 3 + 1] - P[SUN * 3 + 1], P[EARTH * 3 + 2] - P[SUN * 3 + 2]) -
      shape[SUN].rmax) /
    C_KM;
  function naPaprsku(t, kSlunci) {
    /* kSlunci: 0 = dívá se zpátky na Zemi, 1 = dopředu na Slunce */
    const c = S.cam,
      R = shape[EARTH].rmax,
      [y, p] = S.smerKeSlunci(EARTH),
      dy = 0.15 * Math.min(1, t / 90); /* kousek nad paprskem, ať jsou dráhy vidět jako obruče */
    if (kSlunci) {
      if (S.focus !== SUN) S.jump(SUN);
      c.yaw = y + Math.PI;
      c.pitch = -p + 0.05;
      const d = Math.max(shape[SUN].rmax * 0.02, (AU_T() - t) * C_KM);
      c.alt = c.altT = d;
    } else {
      if (S.focus !== EARTH) S.jump(EARTH);
      c.yaw = y + dy * 0.5;
      c.pitch = p + dy;
      c.alt = c.altT = Math.max(R * 0.05, t * C_KM);
    }
    c.ly = c.lp = 0;
    S.naklon(0, true);
    S.wake();
  }
  const cam = { t: 0 };
  function letet(a, b, za, kSlunci, rychle, konec) {
    cam.t = a;
    if (rychle) {
      naPaprsku(b, kSlunci);
      cam.t = b;
      H.hodiny(b);
      V.let = null;
      if (konec) konec();
      return;
    }
    V.let = { a, b, t0: performance.now(), za, kSlunci, konec };
    H.hodinyPodle(() => cam.t);
  }
  function krokLetu(now) {
    const L = V.let,
      u = Math.min(1, (now - L.t0) / L.za),
      e = hladce(u);
    if (L.kSlunci) {
      /* přílet ke Slunci: logaritmicky podle vzdálenosti od povrchu */
      const k = AU_T(),
        d0 = k - L.a,
        d1 = Math.max(1e-3, k - L.b);
      cam.t = k - Math.exp(Math.log(d0) + (Math.log(d1) - Math.log(d0)) * e);
    } else {
      const a = Math.max(0.02, L.a),
        b = Math.max(0.02, L.b),
        lg = Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * e),
        q = b < a ? Math.max(0, Math.min(1, (e - 0.35) / 0.6)) : 1,
        w = q * q * (3 - 2 * q);
      /* cesta domů: nejdřív rovnoměrně (hodiny odpočítávají minuty), ke konci logaritmicky (Země plynule roste) */
      cam.t = (1 - w) * (a + (b - a) * e) + w * lg;
    }
    naPaprsku(cam.t, L.kSlunci);
    if (!L.kSlunci && L.b > 100 && L.b > L.a) {
      const d = [
        [138, 'dráha Venuše'],
        [305, 'dráha Merkuru'],
      ].find(([t]) => cam.t > t * 0.8 && cam.t < t * 1.45);
      H.pocitadlo(d ? d[1] : null, '');
    }
    if (u >= 1) {
      H.pocitadlo(null);
      V.let = null;
      if (L.konec) L.konec();
    }
  }

  /* kolik obrazu dole zabere posuvník s titulkem */
  const dole = () => Math.min(0.66, 0.09 + 256 / innerHeight);
  const X = {
    /* uklidit scénu celého příběhu (začátek kapitoly, konec, ukončení) */
    cisto() {
      cisto();
    },
    hodiny(x, rychle) {
      /* slunce = přesně tak dlouho, jak letí světlo z povrchu Slunce v den příběhu (stejné číslo ukáže i odpověď) */
      const uSl = x.a[0] === 'slunce';
      if (uSl) updateAll(S.jd);
      const s = uSl ? AU_T() : casZ(x.a[0] || 0),
        skryt = x.a.includes('skryt');
      V.let = null;
      H.hodiny(s, rychle ? 0 : ms(x, 0), skryt);
    },
    /* jen čas: okamžik, kdy je na místě Slunce v dané výšce (bez přistání) */
    chvile(x) {
      S.paused = true;
      S.jd = ak.najdiSlunce(
        EARTH,
        +x.a[0],
        +x.a[1],
        +x.o.slunce,
        false,
        Date.parse(x.o.od + 'T12:00:00Z') / 86400000 + 2440587.5
      );
    },
    foton(x, rychle) {
      if (rychle) return;
      const d = S.surf ? poloha() : null;
      H.dopad(d && d[0], d && d[1]);
      zvuk('pip');
    },
    tip(x, rychle) {
      const k = x.a[0];
      if (k === '0') return (H.tipZavri(), SL.H.tipZavri(), BK.H.tipZavri(), AT.H.tipZavri());
      if (k === 'odpoved') return SL.H.tipVysledek(); /* P14: odpověď na tip „jak stará je slza“ */
      if (k === 'bunka_odpoved') return BK.H.tipVysledek(); /* P15: pár týdnů a zároveň přes 4 miliardy let */
      if (k === 'prazdno_odpoved') return AT.H.tipVysledek(); /* P16: skoro všechno je prázdno */
      if (k === 'vysledek') return ((H.letMin = AU_T()), H.tipVysledek());
      if (rychle) return;
      if (k === 'slza') return SL.H.tipPtej();
      if (k === 'bunka') return BK.H.tipPtej();
      if (k === 'prazdno') return AT.H.tipPtej();
      if (k === 'watt') N.sklenice().ram(0.1, dole());
      return k === 'stari' ? H.tipStari() : H.tipWatt();
    },
    sklenice(x, rychle) {
      const k = x.a[0],
        n = vzorek(0),
        g = N.sklenice;
      if (k === 'vezmi') return H.sklenka('vezmi', rychle);
      if (k === '0') {
        H.pristroj(null);
        H.wattZavri();
        H.sklenka(0);
        if (N.ma().sklenice) rychle ? g().vypni() : g().zhasni();
        return;
      }
      if (k === 'vytahni') {
        H.sklenka(0);
        g().vytahni(rychle);
      }
      if (k === 'napln') g().napln(rychle);
      if (k === 'teplota') H.pristroj('teplota', rychle);
      if (k === 'vaha') {
        g().vaha(n.kg, rychle);
        H.pristroj('vaha', rychle);
      }
      if (k === 'watt') {
        g().ram(0.1, dole(), rychle);
        H.wattSkutecnost(n.W, rychle ? 0 : 5200);
      }
      if (k === 'srovnani') {
        H.wattZavri();
        /* nahoře místo na popisky nad víčky (na nízkém displeji telefonu by jinak zajely pod černý pruh) */
        g().ram(Math.max(0.11, 0.09 + 28 / innerHeight), 0.2, rychle);
        g().srovnani(true, rychle);
        H.pristroj('watt', rychle);
        H.pristroj('druha', rychle);
      }
    },
    zpet(x, rychle) {
      const k = x.a[0],
        za = ms(x, V.veta || 5000);
      if (k === 'start') {
        const pokracuj = () => letet(0.03, 0.22, 2600, false, rychle);
        if (S.surf && !rychle) {
          povrch.exit();
          V.poVzletu = pokracuj; /* vlastní animovaný vzlet aplikace, potom po paprsku */
          H.hodinyPodle(() => (S.surf || S.trans ? Math.max(0, S.cam.alt / C_KM) * (S.surf ? 0 : 1) : cam.t));
        } else {
          if (S.surf) povrch.exit({ now: true });
          pokracuj();
        }
        return;
      }
      if (S.surf) povrch.exit({ now: true });
      V.poVzletu = null;
      const K = AU_T();
      if (k === 'slunce') {
        /* otočka: půl vteřiny bílo přes otočení pohledu dopředu ke Slunci */
        if (!rychle) H.blesk(0.55, 700);
        return letet(Math.max(cam.t, 300), K - (shape[SUN].rmax * 0.95) / C_KM, za, true, rychle);
      }
      if (k === 'domu') {
        V.sway = null;
        return letet(K, 0.045, ms(x, (V.veta || 5000) + 2600), false, rychle);
      }
      return letet(Math.max(0.05, cam.t), +k, za, false, rychle);
    },
    zvon(x, rychle) {
      const on = x.a[0] !== '0';
      N.zvon(on, rychle);
      on && !rychle ? Z.hraj(0.55) : Z.stop(1.6);
    },
    rez(x, rychle) {
      const on = x.a[0] !== '0';
      N.rez(on, rychle);
      V.sway = on ? { y: S.cam.yaw, p: S.cam.pitch, t0: performance.now() } : null;
      if (!on) X.vrstvy({ a: ['0'], o: {} }, true);
    },
    vrstvy(x, rychle) {
      const on = x.a[0] !== '0';
      H.vrstvy(on);
      V.vrs = null;
      if (!on) return N.vrstva(0);
      const v = (V.info && V.info.v) || null,
        c = v && v.length >= 3 ? v : [0, 2300, 5200];
      if (!rychle) {
        N.vrstvy(c);
        V.vrs = { t0: performance.now(), c };
      }
    },
    rozhrani(x, rychle) {
      const k = x.a[0];
      if (k === 'vypar') return H.vypar(rychle);
      if (!rychle) H.rozhrani(k === '1');
    },
    ponor(x, rychle) {
      const r = +x.a[0],
        za = ms(x, 4000);
      if (S.surf) povrch.exit({ now: true });
      if (S.focus !== SUN) S.jump(SUN);
      V.let = null;
      const venku = !N.uvnitr();
      N.priprav(rychle ? 400 : 0);
      if (venku && !rychle) H.blesk(1, 1500);
      N.ponor(r, za, rychle);
      /* pohled: nahoře dolů do hloubky, v klidné zóně rovně, u středu taky */
      N.mir(null, r > 0.95 ? -0.42 : r > 0.7 ? -0.24 : r > 0.66 ? 0.34 : 0.02, rychle);
      N.rezim('plyn', rychle);
      H.hloubka(true);
    },
    nit(x, rychle) {
      const k = x.a[0];
      if (k === '0') {
        V.hra = V.poc = null;
        H.pocitadlo(null);
        document.body.classList.remove('pb-vstup', 'pb-hra');
        if (N.ma().nit) rychle ? N.nit().vypni() : N.nit().zhasni();
        return;
      }
      const n = N.nit();
      if (k === '1') {
        n.zacni(N.predCil(6.4, 0, 0.55), 5, { krok: 0.36, tah: 0.06 });
        V.poc = null;
        return;
      }
      if (k === 'hra') {
        if (rychle) return;
        if (!n.viditelna()) n.zacni(N.predCil(6.4, 0, 0.55), 0);
        n.rychlost(0);
        V.poc = { druh: 'skutecne', od: n.stav().skoku };
        V.hra = { kliku: 0 };
        document.body.classList.add('pb-vstup', 'pb-hra');
        return new Promise((ok) => {
          const t = setTimeout(() => V.hra && V.hra.hotovo(), 16000);
          V.hra.hotovo = () => {
            clearTimeout(t);
            V.hra = null;
            document.body.classList.remove('pb-vstup', 'pb-hra');
            ok();
          };
        });
      }
      if (k === 'rychle') {
        if (!n.viditelna()) n.zacni(N.predCil(6.4, 0, 0.55), 0);
        n.rychlost(rychle ? 600 : 70);
        n.vejdi(1.75);
        V.poc = { druh: 'rady', t0: performance.now() + (V.info ? V.info.ms : 5200) + 350 };
      }
    },
    cesta(x, rychle) {
      const r = x.a[0];
      if (r === 'ven') {
        if (!rychle) H.blesk(1, 1900);
        N.ven();
        Z.hukot(0);
        H.hloubka(false);
        H.hodiny(AU_T(), 0);
        naPaprsku(AU_T() * 0.9995, false);
        cam.t = AU_T();
        return;
      }
      const venku = !N.uvnitr();
      N.priprav(rychle ? 400 : 0);
      if (venku && !rychle) H.blesk(1, 900);
      if (S.focus !== SUN) S.jump(SUN);
      N.ponor(+r, rychle ? 1 : ms(x, 7000), rychle || venku);
      N.rezim('plyn', rychle);
      N.mir(null, +r > 0.74 ? 0.36 : 0.03, rychle);
      const n = N.nit();
      if (!n.viditelna()) n.zacni(N.predCil(6.4, 0.2, 1.05), 9, { krok: 0.34, tah: 0.05 });
      n.rychlost(9);
      n.vejdi(0.95);
      H.hloubka(true);
    },
    mikro(x, rychle) {
      const k = x.a[0];
      if (k === '0') {
        N.rezim('plyn', rychle);
        V.poc = null;
        H.pocitadlo(null);
        return;
      }
      if (!N.uvnitr()) N.ponor(0, 1, true);
      N.rezim('mikro', rychle);
      H.hloubka(false);
      N.mikro().nastav(k === '1' ? 'volne' : k, rychle);
      V.poc = k === 'cekej' && !rychle ? { druh: 'cekani', t0: performance.now() } : null;
      if (k === 'fuze' && !rychle) zvuk('warp');
      if (!V.poc) H.pocitadlo(null);
    },
    stin(x, rychle) {
      T.ukaz(x.a[0], rychle);
    },
    /* proud neutrin jako čáry: 1 = od Slunce, zespodu = skrz Zemi pod nohama, 0 = konec */
    neutrina(x, rychle) {
      const k = x.a[0];
      /* P02: Slunce v neutrinech uvnitř ilustrace průhledné Země (pohled, silna) */
      if (k === 'pohled' || k === 'silna') return NE.slunce(k, rychle);
      H.pocitadlo(
        x.a.includes('pocet') ? 'asi 65 miliard za vteřinu' : null,
        'na každý čtvereční centimetr · čáry jsou jen ilustrace'
      );
      if (k === '0') return H.neutrina(null, rychle);
      const d = poloha() || [innerWidth / 2, innerHeight * 0.5];
      H.neutrina(k === 'zespodu' ? [innerWidth / 2, innerHeight * 2.3] : d, rychle);
    },
    /* čas v místě se vrátí k minulé půlnoci (nejnižší Slunce za posledních 12 hodin) */
    pulnoc(x, rychle) {
      if (!S.surf) return;
      const a = S.jd;
      let b = a,
        m = 9;
      for (let k = 0; k <= 72; k++) {
        S.jd = a - k / 144;
        updateAll(S.jd);
        const e = S.surfDir(0).el;
        if (e < m) ((m = e), (b = S.jd));
      }
      S.jd = rychle ? b : a;
      updateAll(S.jd);
      V.cas = rychle ? null : { a, b, t0: performance.now(), za: ms(x, 2800) };
      S.wake();
    },
  };
  const zvuk = (jm) => {
    try {
      A.play(jm);
    } catch (e) {
      /* bez zvuku */
    }
  };
  /* kde je na obrazovce Slunce při pohledu z povrchu */
  function poloha() {
    const s = S.R && S.R[SUN];
    return s && s.sx > 0 && s.sx < innerWidth && s.sy > 0 && s.sy < innerHeight ? [s.sx, s.sy] : null;
  }
  /* hra: kliknutí pošle foton zvoleným směrem, kousek poslechne a pak ho plyn pohltí a vyšle jiný jinam */
  function klik(e) {
    if (NE.klik(e)) return true; /* P02: rozhlížení tahem s hledáčkem */
    if (BK.klik(e)) return true; /* P15: strom života se otáčí tahem */
    if (AT.klik(e)) return true; /* P16: střelba na fólii, hledání kuličky, dotek */
    if (!V.hra || !N.uvnitr()) return false;
    const n = N.nit(),
      h = n.hlava().clone().project(N.kamera),
      x = ((h.x + 1) / 2) * innerWidth,
      y = ((1 - h.y) / 2) * innerHeight,
      dx = e.clientX - x,
      dy = e.clientY - y,
      l = Math.hypot(dx, dy) || 1;
    n.strc(N.smer(dx / l, -dy / l), 0.75, 4 + Math.floor(Math.random() * 3));
    zvuk('tick');
    const k = document.createElement('div');
    k.className = 'pb-ruk';
    k.style.left = e.clientX + 'px';
    k.style.top = e.clientY + 'px';
    document.body.appendChild(k);
    setTimeout(() => k.remove(), 650);
    if (++V.hra.kliku >= 9) setTimeout(() => V.hra && V.hra.hotovo(), 900);
    return true;
  }
  const RADY = [
    [0, 1e3, 'tisíc předávek'],
    [1300, 1e6, 'milion předávek'],
    [2500, 1e9, 'miliarda předávek'],
  ];
  const predavek = (n) => `${H.tis(n)}\u00a0${n === 1 ? 'předávka' : n > 1 && n < 5 ? 'předávky' : 'předávek'}`;
  const posun = (n) => 0.9 * Math.sqrt(n) /* mm; střední volná dráha 0,9 mm (Mitalas a Sills 1992) */,
    delka = (mm) =>
      mm < 10
        ? `${H.des(mm, 1)}\u00a0mm`
        : mm < 1000
          ? `${H.des(mm / 10, mm < 100 ? 1 : 0)}\u00a0cm`
          : `${H.tis(mm / 1000)}\u00a0m`;
  function krokPocitadla(now) {
    const p = V.poc;
    if (p.druh === 'skutecne') {
      const s = N.nit().stav();
      H.pocitadlo(
        predavek(s.skoku - p.od),
        `od startu jen ${delka(Math.max(0.1, s.posun * 0.9))}, ven zbývá 350\u00a0000 km`
      );
    } else if (p.druh === 'rady') {
      const t = now - p.t0;
      if (t < 0) return H.pocitadlo(predavek(N.nit().stav().skoku), '');
      const k = t < RADY[1][0] ? 0 : t < RADY[2][0] ? 1 : 2;
      H.pocitadlo(RADY[k][2], `od startu asi ${delka(posun(RADY[k][1]))}, ven zbývá 350\u00a0000 km`);
      N.nit().rychlost([240, 900, 2400][k]);
    } else if (p.druh === 'cekani') {
      const u = Math.min(1, (now - p.t0) / 6800),
        r = 3.9e9 * Math.pow(u, 2.4);
      H.pocitadlo(`${H.tis(Math.round(r / 1e5) * 1e5)} let`, 'a pořád nic');
    }
  }
  V.krok = (now) => {
    const dt = V.tp ? now - V.tp : 16;
    V.tp = now;
    H.dt = Math.min(dt, 100);
    if (V.on) {
      if (V.poVzletu && !S.surf && !S.trans) {
        const f = V.poVzletu;
        V.poVzletu = null;
        /* navázat na výšku, do které vzlet vynesl kameru */
        cam.t = S.cam.alt / C_KM;
        f();
      }
      if (V.let) krokLetu(now);
      if (V.cas) {
        const u = Math.min(1, (now - V.cas.t0) / V.cas.za);
        S.jd = V.cas.a + (V.cas.b - V.cas.a) * hladce(u);
        S.wake();
        if (u >= 1) V.cas = null;
      }
      if (V.sway && S.focus === SUN && !S.flying()) {
        const t = (now - V.sway.t0) / 1000;
        S.cam.yaw = V.sway.y + 0.1 * Math.sin(t * 0.21);
        S.cam.pitch = V.sway.p + 0.035 * Math.sin(t * 0.33);
      }
      if (V.vrs) {
        const u = now - V.vrs.t0,
          c = V.vrs.c;
        H.vrstva(u >= c[2] ? 3 : u >= c[1] ? 2 : 1);
      }
      if (V.poc) krokPocitadla(now);
    }
    if (N.uvnitr()) {
      const r = N.stav().r,
        m = N.stav().rezim === 'mikro';
      Z.hukot(m ? 0 : Math.max(0, Math.min(1, (r - 0.712) / 0.06)));
    }
    H.krok(now);
    NE.krok(now);
    SL.krok(now);
    BK.krok(now);
    AT.krok(now);
    if (V.on || V.trvale) requestAnimationFrame(V.krok);
    else V.bezi = false;
  };
  function start() {
    if (V.bezi) return;
    V.bezi = true;
    V.tp = 0;
    requestAnimationFrame(V.krok);
  }
  function cisto() {
    V.let = V.hra = V.poc = V.sway = V.vrs = V.poVzletu = V.cas = null;
    cam.t = 0;
    S.naklon(0, true);
    H.cisto();
    T.ukaz(null, true);
    Z.stop(0.2);
    Z.hukot(0);
    if (N.uvnitr()) N.ven();
    if (N.ma().sklenice) N.sklenice().vypni();
    if (N.ma().nit) N.nit().vypni();
    N.rez(false, true);
    N.zvon(false, true);
    N.vrstva(0);
    NE.cisto();
    SL.cisto();
    BK.cisto();
    AT.cisto();
  }
  Object.assign(X, NE.X, SL.X, BK.X, AT.X);
  Object.assign(AK, X);
  Object.assign(V, {
    H,
    T,
    Z,
    cisto,
    akce: Object.keys(X),
    zacni() {
      V.on = true;
      SL.novy();
      BK.novy();
      AT.novy();
      start();
      N.priprav(1);
    },
    skonci() {
      cisto();
      SL.konec();
      BK.konec();
      V.on = false;
    },
    /* příprava nitra po krocích mezi snímky, ať první řez ani ponor neškubne */
    predem() {
      if (V.on && !(V.zahrato = N.zahrej())) setTimeout(V.predem, 45);
    },
    preskoc() {
      H.preskoc();
      NE.preskoc();
      SL.preskoc();
      BK.preskoc();
      AT.preskoc();
      if (V.hra) V.hra.hotovo();
    },
    ceka: () => H.ceka() || !!V.hra || NE.ceka() || SL.ceka() || BK.ceka() || AT.ceka(),
    NE,
    SL,
    BK,
    AT,
    klik,
    start,
    cloveka: CLOVEK,
  });
  return V;
}
