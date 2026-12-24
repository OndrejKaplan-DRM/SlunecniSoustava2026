// Soustava 200 – P17 Elektron není kulička: planeta, která by spadla (F-ATO-10, 3.2). Stará představa: elektron obíhá jádro
// jako planeta. Kroužící náboj ale vyzařuje a ztrácí energii; z Larmorova vzorce vyjde poloměr dráhy r(t) = r₀·(1 − t/T)^(1/3)
// a doba pádu T = a₀³/(4·r_e²·c) = 15,6 ps (Olsen a McDonald, Princeton 2017; konstanty CODATA 2018). Úhlová rychlost roste
// jako r^(−3/2), proto se vlny zkracují. Zpomaleno a zjednodušeno: skutečných oběhů by bylo přes sto tisíc a světlo by bylo
// ultrafialové, barvy jsou posunuté do viditelného. Vlna: rotující náboj vysílá spirálu, bod vyslaný v čase t' je ve
// vzdálenosti v·(t − t') ve směru, kterým tehdy elektron stál. Fáze 1 je střih na shodu: na slova „jako planeta obíhá Slunce“
// se kreslený atom promění v mosazný planetostroj (pás snímků, tools/ilustrace/planetostroj.py) – jádro je na místě Slunce
// a elektron na místě modré planety, obojí obíhá proti směru hodin jako planety při pohledu od severu.
import DM from '../../data/planetostroj.json';
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { TAU, hl, sat, mix } from './bunka_kresba.js';
import { jadro } from './elektron_zeptej.js';
import { barvaVlny, duha, ram, cary, mista, stupnice, VODIK } from './spektrum.js';

const PS = 15.6 /* pikosekund trvá pád */,
  T = 6.4 /* s: jak dlouho ho kreslíme */,
  W0 = -TAU * 0.52 /* úhlová rychlost na začátku; záporná = proti směru hodin */,
  TL = 0.46 /* sklon dráhy: svislé zploštění */,
  NATOC = -0.16,
  FI0 = (-DM.konec * Math.PI) / 180; /* tady elektron čeká na postrčení; tady se zastaví i modrá planeta */
/* fáze 1 v čase věty: „Elektron [2,2] obíhá [2,9] jádro [3,5], jako [4,1] planeta [4,5] obíhá Slunce [5,6].“ */
const T_ELEKTRON = 2.1,
  T_POHYB = 2.9,
  T_STROJ = 4,
  T_KONEC = T_STROJ + (DM.n - 1) / DM.fps,
  ROZBEH = 0.5;
/* kolik stupňů v čase tf zbývá do zastavení: rozběh, stálá rychlost, dojezd (stejně jako v planetostroj.py) */
function zbyva(tf) {
  const z = T_KONEC - tf,
    rovne = (q) => DM.omega * (q - DM.dojezd / 2);
  if (z <= 0) return 0;
  if (z < DM.dojezd) return (DM.omega * z * z) / (2 * DM.dojezd);
  if (tf > T_POHYB + ROZBEH) return rovne(z);
  const r = Math.max(0, tf - T_POHYB);
  return rovne(T_KONEC - T_POHYB - ROZBEH) + (DM.omega * (ROZBEH - (r * r) / ROZBEH)) / 2;
}

/* poloměr (podíl počátečního) a úhel v čase t sekund od začátku pádu */
const polomer = (t) => Math.cbrt(sat(1 - t / T)),
  uhel = (t) => 2 * W0 * T * (1 - Math.sqrt(sat(1 - t / T)));
/* vlnová délka pro kreslení: od červené k fialové a dál (∝ 1/ω) */
const delka = (t) => 690 * Math.sqrt(sat(1 - t / T));

export function createPad(K) {
  const D = dio(K),
    g = K.g;
  const st = { f: '', bezi: false, fi0: FI0, tb: 0, svit: 0, pad: 0, tuk: null, n: NATOC, zeStroje: false };
  const geo = () => {
    const T0 = D.H * 0.09,
      B = D.H * 0.91;
    return {
      x: D.W / 2,
      y: mix(T0, B, st.f === 'duha' ? 0.36 : 0.46),
      R: Math.min(D.W * (D.tel ? 0.4 : 0.3), (B - T0) * 0.46),
    };
  };
  const vRovine = (G, r, fi) => {
    const x = r * Math.cos(fi),
      y = r * Math.sin(fi) * TL,
      c = Math.cos(st.n),
      s = Math.sin(st.n);
    return [G.x + x * c - y * s, G.y + x * s + y * c];
  };
  /* kde je elektron v čase now: { r, fi, t (s pádu, nebo −1) } */
  function kde(now) {
    if (st.pad) {
      const t = (now - st.pad) / 1000;
      return { r: polomer(t), fi: st.fiP + uhel(t), t };
    }
    return { r: 1, fi: st.bezi ? st.fi0 + ((now - st.tb) / 1000) * W0 : st.fi0, t: -1 };
  }
  const spust = (now) => {
      if (st.bezi) return;
      st.bezi = true;
      st.tb = now;
    },
    zacniPad = (now) => {
      st.fiP = kde(now).fi % TAU;
      st.pad = now;
    };
  /* časový krok kreslení: nejvýš desetina otočky, ať jsou i nejrychlejší oběhy kulaté */
  const krok = (tp, nej) =>
    Math.min(nej, (0.17 / Math.abs(W0)) * (tp >= 0 && tp < T ? Math.max(0.031, Math.sqrt(1 - tp / T)) : 1));
  /* spirálová vlna: body vyslané v minulých sekundách */
  function vlna(G, now, a) {
    const od = st.pad ? (now - st.pad) / 1000 : 0,
      v = G.R * 0.62 /* bodů za sekundu */,
      dosah = Math.hypot(D.W, D.H) * 0.62,
      N = 420,
      dtMax = dosah / v;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'butt';
    g.lineJoin = 'round';
    let skup = [];
    const kresli = (l, al) => {
      if (skup.length < 2) return;
      const [r, gg, b] =
        l < 380
          ? [150 + (380 - Math.max(200, l)) * 0.5, 120 + (380 - Math.max(200, l)) * 0.7, 255]
          : barvaVlny(Math.max(405, l));
      for (const [w, k] of [
        [7, 0.16],
        [2.2, 0.62],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = `rgba(${r | 0},${gg | 0},${b | 0},${(al * k * a).toFixed(3)})`;
        g.beginPath();
        skup.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
        g.stroke();
      }
    };
    /* s = kolik sekund zpátky; krok se zkracuje s rostoucími otáčkami, jinak by spirála ke konci byla hranatá */
    for (let s = 0, i = 0, dal = 0; i < 1800; i++, s += dal) {
      const te = now - s * 1000,
        tp = od - s;
      dal = krok(st.pad ? tp : -1, dtMax / N);
      if (s >= dtMax || te < st.svit) {
        kresli(st.lk || 690, 0.2);
        break;
      }
      let r, fi, l;
      if (st.pad && tp >= 0) {
        if (tp > T * 0.999) continue;
        ((r = polomer(tp)), (fi = st.fiP + uhel(tp)), (l = delka(tp)));
      } else ((r = 1), (l = 690), (fi = st.pad ? st.fiP - (s - od) * W0 : kde(te).fi));
      const p = vRovine(G, r * G.R + v * s, fi);
      skup.push(p);
      st.lk = l;
      if (skup.length >= 9) {
        const d = (v * s) / dosah;
        kresli(l, sat(1 - d) ** 1.2 * sat(d * 14 + 0.25));
        skup = [p];
      }
    }
    g.restore();
  }
  /* dil = kolik z dráhy už je nakresleno (od elektronu proti směru hodin) */
  function draha(G, a, dil = 1, od = 0) {
    if (a <= 0 || dil <= 0) return;
    g.save();
    g.translate(G.x, G.y);
    g.rotate(st.n);
    g.beginPath();
    g.ellipse(0, 0, G.R, G.R * TL, 0, od, od - TAU * dil, true);
    for (const [w, k] of [
      [7, 0.07],
      [1.5, 0.6],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = `rgba(196, 212, 255, ${k * a})`;
      g.stroke();
    }
    g.restore();
  }
  function elektron(G, p, now, a) {
    const [x, y] = vRovine(G, p.r * G.R, p.fi),
      r = D.tel ? 7 : 9;
    /* stopa: kde byl elektron v poslední třetině sekundy */
    if (st.bezi || st.pad) {
      const S = [[x, y, 0]],
        DEL = 0.42;
      for (let s = 0, i = 0; i < 260 && s < DEL; i++) {
        s += krok(p.t >= 0 ? p.t - s : -1, 0.02);
        if (now - s * 1000 < st.tb) break;
        const q = kde(now - s * 1000);
        S.push([...vRovine(G, q.r * G.R, q.fi), s / DEL]);
      }
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.lineCap = 'butt'; /* zaoblené konce by se sčítaly do korálků */
      for (let i = 1; i < S.length; i++) {
        const u = 1 - S[i][2];
        g.strokeStyle = `rgba(120,170,255,${(0.75 * a * u * u).toFixed(3)})`;
        g.lineWidth = r * (0.35 + 1.15 * u);
        g.beginPath();
        g.moveTo(S[i - 1][0], S[i - 1][1]);
        g.lineTo(S[i][0], S[i][1]);
        g.stroke();
      }
      g.restore();
    }
    D.svit(x, y, r * 4.4, '110,160,255', 0.5 * a);
    K.koule(x, y, r, '#f4f8ff', '#3d6fe0', a);
    return [x, y];
  }
  /* mosazný planetostroj: i = který snímek pásu; přičítá se k tmavému pozadí, okraje má do černé */
  function stroj(G, i, a) {
    const im = obr('p17_planetostroj' + (D.tel ? '_v' : ''));
    if (!im || a <= 0) return;
    const sw = im.width / DM.sl,
      sh = sw / DM.pomer,
      j = Math.round(Math.max(0, Math.min(DM.n - 1, i))),
      v = G.R / DM.r,
      h = v / DM.pomer;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a;
    /* o bod uvnitř políčka, ať se na okraj nedostane sousední snímek pásu */
    const x = G.x - v / 2,
      y = G.y - DM.y * h;
    g.drawImage(im, (j % DM.sl) * sw + 1, Math.floor(j / DM.sl) * sh + 1, sw - 2, sh - 2, x, y, v, h);
    g.restore();
    /* na telefonu končí stůl nad dolním pruhem: spodek se ztratí ve tmě */
    if (y + h < D.H * 0.9) {
      const q = g.createLinearGradient(0, y + h * 0.76, 0, y + h * 0.985);
      q.addColorStop(0, 'rgba(3, 6, 15, 0)');
      q.addColorStop(1, 'rgba(3, 6, 15, 1)');
      g.fillStyle = q;
      g.globalAlpha = a;
      g.fillRect(x, y + h * 0.76, v, h * 0.245);
      g.globalAlpha = 1;
    }
  }
  /* věta „Elektron obíhá jádro, jako planeta obíhá Slunce“: kreslený atom, střih, stroj */
  function prvniNapad(G, t, tf) {
    const m = hl(sat((tf - T_STROJ) / 0.75)),
      fi = ((zbyva(tf) - DM.konec) * Math.PI) / 180,
      vel = D.tel ? 14 : 16,
      [x, y] = vRovine(G, G.R, fi),
      vzadu = Math.sin(fi) < 0,
      r0 = D.tel ? 8 : 10,
      j = hl(sat((tf - 0.15) / 0.8)) * (1 - m),
      e = hl(sat((tf - T_ELEKTRON) / 0.4)) * (1 - m);
    stroj(G, (tf - T_STROJ) * DM.fps, m);
    /* pás se na grafiku nahraje dopředu, ať střih neškubne */
    if (tf > 0.6 && m === 0) stroj(G, 0, 0.004);
    draha(G, 1 - m, hl(sat((tf - 0.5) / 1.5)), ((zbyva(0) - DM.konec) * Math.PI) / 180);
    if (!vzadu && j) jadro(D, G.x, G.y, r0, j, t);
    if (e) elektron(G, { r: 1, fi, t: -1 }, 0, e);
    if (vzadu && j) jadro(D, G.x, G.y, r0, j, t);
    /* popisky se na místě vymění: elektron → planeta, jádro → Slunce */
    const dal = 1 - hl(sat((tf - T_STROJ - 0.1) / 0.35)),
      px = x - G.R * 0.18,
      py = y - G.R * 0.2;
    D.stitek('elektron', x - 7, y - 6, px, py, sat((tf - T_ELEKTRON - 0.1) / 0.35) * dal, vel);
    D.stitek('jádro', G.x + 12, G.y - 10, G.x + G.R * 0.3, G.y - G.R * 0.26, sat((tf - 3.4) / 0.3) * dal, vel);
    const k = (G.R * 2.3) / 27.42; /* poloměr modré planety v planetostroji */
    D.stitek('planeta', x - k * 0.7, y - k * 0.7, px - k * 0.6, py - k * 0.4, sat((tf - 4.5) / 0.35), vel);
    D.stitek(
      'Slunce',
      G.x + G.R * 0.11,
      G.y - G.R * 0.09,
      G.x + G.R * 0.4,
      G.y - G.R * 0.3,
      sat((tf - 5.55) / 0.35),
      vel
    );
  }
  return {
    volna: () => st.f === 'hra',
    klik() {
      spust(performance.now());
      if (st.tuk) st.tuk(1);
      return true;
    },
    naTap: (f) => (st.tuk = f),
    dohraj: () => spust(performance.now()),
    stav: () => ({ faze: st.f, bezi: st.bezi, pad: !!st.pad }),
    stitek: (f) =>
      ({ 1: 'stará představa', hra: 'stará představa', svit: 'ilustrace', konec: 'ilustrace' })[f] ||
      'ilustrace, zpomaleně a v posunutých barvách',
    faze(f, rychle) {
      const now = performance.now();
      st.zeStroje = f === 'hra' && st.f === '1' && !rychle;
      st.f = f;
      st.n = f === '1' ? 0 : NATOC;
      if (f === '1' || f === 'hra') Object.assign(st, { bezi: false, svit: 0, pad: 0 });
      else if (!st.bezi) spust(now - (rychle ? 9000 : 0));
      if (f === 'svit') ((st.svit = now), (st.pad = 0));
      if (f === 'spirala' || f === 'hodiny' || f === 'duha') {
        if (!st.svit) st.svit = now - 4000;
        zacniPad(rychle ? now - 9000 : now + (f === 'spirala' ? 900 : 300));
      }
    },
    draw(t, f, tf) {
      const G = geo(),
        now = performance.now();
      D.spad(g, [
        [0, '#02040b'],
        [0.5, '#060b1a'],
        [1, '#02040b'],
      ]);
      if (f === '1') {
        prvniNapad(G, t, tf);
        D.vineta(0.42);
        return;
      }
      /* ze stroje zpátky ke kreslenému atomu; na konci kapitoly stroj ještě jednou zhasne */
      const nav = st.zeStroje ? hl(sat(tf / 0.9)) : 1;
      st.n = NATOC * nav;
      if (nav < 1) stroj(G, DM.n - 1, 1 - nav);
      if (f === 'konec') stroj(G, DM.n - 1, 0.6 * hl(sat((tf - 0.3) / 0.7)) * (1 - hl(sat((tf - 1.5) / 1.3))));
      const konec = f === 'konec' ? hl(sat((tf - 0.2) / 1.4)) : 0,
        p = kde(st.pad && now < st.pad ? st.pad : now),
        dopad = st.pad ? (now - st.pad) / 1000 - T : -1;
      if (st.svit) vlna(G, now, 1 - konec);
      draha(G, (st.pad && now > st.pad ? 0.36 : 1) * (1 - konec) * nav);
      const vzadu = Math.sin(p.fi) < 0;
      if (!vzadu) jadro(D, G.x, G.y, D.tel ? 8 : 10, nav, t);
      if (dopad < 0) {
        const [x, y] = elektron(G, p, now, (1 - konec) * nav);
        if (f === 'hra' && !st.bezi) {
          const a = sat((tf - 1) / 0.6) * (0.7 + 0.3 * Math.sin(t * 3.2));
          g.globalAlpha = a;
          g.strokeStyle = '#ffe2a6';
          g.lineWidth = 1.6;
          g.beginPath();
          g.arc(x, y, 19 + 3 * Math.sin(t * 3.2), 0, TAU);
          g.stroke();
          g.globalAlpha = 1;
          D.popis('klepni a postrč elektron', x + (D.tel ? 40 : 0), y + 46, D.tel ? 14 : 16, a);
        }
      }
      if (vzadu) jadro(D, G.x, G.y, D.tel ? 8 : 10, nav, t);
      /* dopad: záblesk a kruh, který doběhne do ztracena */
      if (dopad >= 0 && dopad < 1.6 && f !== 'konec') {
        const u = dopad / 1.6;
        D.svit(G.x, G.y, G.R * (0.3 + 1.3 * u), '190,170,255', 0.95 * (1 - u) ** 2);
        D.svit(G.x, G.y, G.R * 0.4, '255,255,255', (1 - sat(u * 3)) ** 2);
      }
      if (f === 'hodiny') hodiny(G, sat((now - st.pad) / 1000 / T), hl(sat(tf / 0.6)));
      if (f === 'duha') pruhy(sat((now - st.pad) / 1000 / T), hl(sat(tf / 0.8)));
      D.vineta(0.42);
    },
  };
  /* kolik času uteklo doopravdy: prstenec a číslo v biliontinách sekundy */
  function hodiny(G, u, a) {
    const r = D.tel ? 40 : Math.min(66, D.H * 0.075),
      x = D.tel ? D.W * 0.5 : D.W * 0.5 + G.R * 1.32 + r,
      y = D.tel ? D.H * 0.735 : G.y,
      n = Math.round(PS * u);
    g.globalAlpha = a;
    g.fillStyle = 'rgba(4, 8, 20, 0.62)';
    g.beginPath();
    g.arc(x, y, r + 9, 0, TAU);
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = 'rgba(200, 214, 255, 0.18)';
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.stroke();
    g.strokeStyle = '#ffd98a';
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * u);
    g.stroke();
    g.globalAlpha = 1;
    D.titul(String(n), x, y + 1, D.tel ? 34 : 50, { zar: 'center', a });
    D.popis('biliontin sekundy', x, y + r + (D.tel ? 24 : 30), D.tel ? 14 : 17, a);
  }
  function pruhy(u, a) {
    const [A, B] = mista(D, 2);
    ram(g, A.x, A.y, A.w, A.h, a);
    ram(g, B.x, B.y, B.w, B.h, a);
    D.napis('elektron, který krouží a padá', A.x, A.y - 15, A.vel, { a });
    D.napis('vodík doopravdy', B.x, B.y - 15, B.vel, { a });
    duha(g, 'plna', A.x, A.y, A.w, A.h, () => 1, a, 1 - hl(sat(u * 1.15)), 1);
    cary(g, VODIK, B.x, B.y, B.w, B.h, a);
    stupnice(D, B.x, B.y + B.h + 6, B.w, a, 11);
  }
}
