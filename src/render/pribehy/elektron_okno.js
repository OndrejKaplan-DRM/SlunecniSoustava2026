// Soustava 200 – P17 Elektron není kulička: lednové okno s Orionem (F-SLU-06, 3.2). Totéž okno jako v P02, P14 a P16: skutečné
// panorama zasněženého údolí (tools/ilustrace/noc.py) a obloha spočítaná pro Český ráj 8. 1. 2027 ve 20:30 světového času.
// JPL Horizons: Slunce 49° a Měsíc 42° pod obzorem (den po novu), mlhovina M 42 stojí 33° vysoko nad jihojihovýchodem. Místo
// skvrny i natočení snímku počítá aplikace ze souřadnic: Hubbleova mozaika heic0601a (NASA, ESA, M. Robberto) má střed
// 5h 35m 9,7s, −5° 24′ 50″ a je široká 30,03 úhlové minuty. Šedá podoba je tentýž snímek tak, jak ho vidí oko v noci.
import { dio } from './dio.js';
import { createPanorama } from './panorama.js';
import { obr, prednacti } from './obrazky.js';
import { TAU, hl, sat, mix, dobeh } from './bunka_kresba.js';
import { kresliOblak } from './oblak.js';
import { jadro } from './elektron_zeptej.js';
import { cary, ram, VODIK } from './spektrum.js';

const DEG = Math.PI / 180,
  M42 = [83.79054, -5.41398],
  POLE = 30.03 / 60 /* ° */,
  PAS = [
    [85.1897, -1.9426],
    [84.0534, -1.2019],
    [83.0017, -0.2991],
  ]; /* Alnitak, Alnilam a Mintaka: rektascenze a deklinace J2000, katalog Hipparcos */
let P = null;
/* jedno panorama pro okno i pro noční stůl (elektron_stul.js) */
export const panoP17 = () =>
  P ||
  (P = createPanorama({
    obraz: 'pano_noc',
    horni: 62,
    posun: -140,
    jd: 2461414.354167,
    sirka: 50.52,
    delka: 15.22,
    vesnice: 205,
  }));
export function uklidOknoP17() {
  if (P) P.konec();
  P = null;
}
/* bez Měsíce: krajinu osvětlují jen hvězdy a záře vesnice */
export function nocBezMesice(p) {
  p.jas = 1.3;
  p.zem = 0.62;
  p.gama = 1.06;
  p.mlecna = 0.55;
  p.hvezdy = 1.05;
}

export function createOknoElektron(K) {
  const D = dio(K),
    g = K.g;
  prednacti('p17_m42_oko', 'p17_m42');
  /* pohled: azimut, výška (°) a svislé zorné pole (°); cíle podle fáze */
  const kam = { az: 148, el: 11, fov: 60 };
  const st = { f: '', od: '', z: null, blizko: false };
  const dob = dobeh();
  const siroky = () => (D.tel ? { az: 166, el: 24, fov: 66 } : { az: 160, el: 24.5, fov: 58 });
  const cil = (f, tf) => {
    if (f === 'foto' || (f === 'mlhovina' && tf > 1.7)) {
      const [az, el] = panoP17().kde(...M42);
      return { az, el, fov: D.tel ? 1.02 : 0.72 };
    }
    return siroky();
  };
  /* mlhovina na svém místě: u = 0 šedá, 1 barevná; barevná se odkrývá zleva po řez */
  function mlhovina(p, rez, a) {
    const s = p.bod(...p.kde(...M42)),
      n = p.bod(...p.kde(M42[0], M42[1] + 0.2));
    if (!s || !n) return null;
    const m = Math.hypot(n[0] - s[0], n[1] - s[1]) / 0.2 /* bodů na stupeň */,
      w = POLE * m,
      rot = Math.atan2(n[0] - s[0], -(n[1] - s[1])),
      oko = obr('p17_m42_oko'),
      fo = obr('p17_m42');
    /* zdálky je skvrna menší než pár bodů: měkká zář */
    const dal = 1 - sat((w - 26) / 60);
    if (dal > 0) D.svit(s[0], s[1], Math.max(9, w * 0.75), '196,208,200', 0.5 * a * dal);
    const kresli = (im, x0, x1, al) => {
      if (!im || x1 <= x0) return;
      g.save();
      g.beginPath();
      g.rect(x0, 0, x1 - x0, D.H);
      g.clip();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al;
      g.translate(s[0], s[1]);
      g.rotate(rot);
      g.drawImage(im, -w / 2, -w / 2, w, w);
      g.restore();
    };
    const x = rez < 0 ? 0 : rez;
    if (w > 26) {
      kresli(oko, x, D.W, a * (1 - dal));
      if (rez > 0) kresli(fo, 0, x, a);
    }
    return { x: s[0], y: s[1], w };
  }
  /* kruh dalekohledu: okolí ztmavne */
  function okular(a) {
    if (a <= 0) return;
    const r = Math.min(D.W * 0.47, D.H * 0.395),
      x = D.W / 2,
      y = D.H / 2;
    g.globalAlpha = a;
    const q = g.createRadialGradient(x, y, r * 0.93, x, y, r * 1.06);
    q.addColorStop(0, 'rgba(0,0,3,0)');
    q.addColorStop(1, 'rgba(0,0,3,1)');
    g.fillStyle = q;
    g.fillRect(0, 0, D.W, D.H);
    g.globalAlpha = 1;
    return { r, x, y };
  }
  return {
    faze(f, rychle) {
      st.od = st.f;
      st.f = f;
      if (!st.od && f === '1' && !rychle) Object.assign(kam, { az: D.tel ? 158 : 148, el: 10, fov: siroky().fov });
      /* první fáze scény začíná tam, kde začíná její pohyb (dřív v cíli: pohled od dalekohledu odjel a hned se vracel) */
      else if (!st.od || rychle) Object.assign(kam, cil(f, rychle ? 99 : 0));
    },
    stitek: (f) =>
      f === 'atom'
        ? 'skutečná krajina i obloha, atom je ilustrace'
        : f === 'foto'
          ? 'skutečný snímek: NASA, ESA, M. Robberto'
          : 'skutečná krajina, obloha spočítaná',
    stav: () => ({ faze: st.f, kam: { ...kam }, m42: P ? P.kde(...M42) : null }),
    draw(t, f, tf) {
      const p = panoP17(),
        k = Math.min(window.devicePixelRatio || 1, 1.25),
        c = cil(f, tf),
        blizko = c.fov < 5;
      /* zorné pole se mění v poměru (přiblížení je plynulé), směr dohání podle zbývajícího přiblížení */
      dob.krok(t);
      const v = dob.podil(f === '1' && !st.od ? 0.022 : 0.045);
      /* směr se řídí přiblížením, ne vlastním doběhem: mlhovina zůstává v záběru po celou cestu tam i zpátky; výchozí místo
         se ukládá před prvním krokem, jinak při pomalém kreslení o jeden snímek předběhne přiblížení */
      if (blizko !== st.blizko) ((st.z = { ...kam }), (st.blizko = blizko));
      kam.fov = Math.exp(mix(Math.log(kam.fov), Math.log(c.fov), v));
      const z = st.z,
        cesta = z && Math.abs(Math.log(z.fov / c.fov)) > 0.3 ? sat((kam.fov - z.fov) / (c.fov - z.fov)) : -1;
      if (cesta >= 0) {
        const w = blizko ? 1 - (1 - cesta) ** 1.25 : cesta ** 0.85;
        kam.az = mix(z.az, c.az, w);
        kam.el = mix(z.el, c.el, w);
      } else {
        kam.az += (c.az - kam.az) * v;
        kam.el += (c.el - kam.el) * v;
      }
      const dych = kam.fov / 60;
      const zoom = 1 - sat((Math.log(kam.fov) - Math.log(1.1)) / (Math.log(20) - Math.log(1.1)));
      nocBezMesice(p);
      p.jas *= 1 - 0.72 * zoom; /* zvětšené nebe je v dalekohledu tmavší */
      p.kam.az = (kam.az + (0.25 * Math.sin(t * 0.17) - (K.R.mx || 0) * 1.1) * dych) * DEG;
      p.kam.el = (kam.el + (0.16 * Math.sin(t * 0.23) - (K.R.my || 0) * 0.6) * dych) * DEG;
      p.kam.fov = kam.fov * DEG;
      const im = p.kresli(D.W, D.H, t, k);
      if (im) g.drawImage(im, 0, 0, D.W, D.H);
      const rez = f === 'foto' ? D.W * 0.5 * hl(sat((tf - 0.6) / 1.8)) : -1;
      const m = mlhovina(p, rez, 1);
      const o = okular(hl(sat((zoom - 0.35) / 0.4)));
      if (f === 'pas') {
        /* tři hvězdy pásu se rozsvítí a spojí je tenká linka s popiskem */
        const B = PAS.map((h) => p.bod(...p.kde(...h))).filter(Boolean),
          a = hl(sat((tf - 0.5) / 0.7)) * (1 - 0.5 * hl(sat((tf - 4) / 1.5)));
        for (const [x, y] of B) {
          D.svit(x, y, 13 * (1 + 0.1 * Math.sin(t * 4)), '170,200,255', 0.62 * a);
          D.svit(x, y, 4.5, '255,255,255', a);
        }
        if (B.length === 3) {
          const [q, , r] = B,
            dx = r[0] - q[0],
            dy = r[1] - q[1],
            l = Math.hypot(dx, dy);
          g.globalAlpha = 0.45 * a;
          g.strokeStyle = '#cfe0ff';
          g.lineWidth = 1;
          g.setLineDash([3, 5]);
          g.beginPath();
          g.moveTo(q[0] - (dx / l) * 24, q[1] - (dy / l) * 24);
          g.lineTo(r[0] + (dx / l) * 24, r[1] + (dy / l) * 24);
          g.stroke();
          g.setLineDash([]);
          g.globalAlpha = 1;
          D.napis('Orionův pás', r[0] + (dx / l) * 24 + 16, r[1] + (dy / l) * 24 - 8, D.tel ? 15 : 18, { a });
        }
      }
      if (f === 'mlhovina' && m) {
        /* kroužek kolem skvrny, než se k ní pohled přiblíží */
        const a = hl(sat((tf - 0.3) / 0.6)) * (1 - zoom);
        g.globalAlpha = a * 0.9;
        g.strokeStyle = '#ffe2a6';
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(m.x, m.y, Math.max(20, m.w * 0.6), 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
        D.napis('mlhovina v Orionu', m.x + 30, m.y + 6, D.tel ? 15 : 18, { a });
      }
      if (o && zoom > 0.8) {
        const y = o.y + o.r * 0.86,
          a = sat((zoom - 0.8) / 0.15);
        if (f === 'foto') {
          const u = hl(sat((tf - 0.9) / 0.9)),
            x = Math.min(D.W / 2, rez);
          g.globalAlpha = 0.85 * u;
          g.fillStyle = '#fff4dc';
          g.fillRect(x - 0.75, o.y - o.r * 0.94, 1.5, o.r * 1.88);
          g.globalAlpha = 1;
          D.popis('fotoaparát', o.x - o.r * 0.36, y, D.tel ? 14 : 17, a * hl(sat((tf - 1.8) / 0.7)));
          D.popis('tvoje oko', o.x + o.r * 0.36, y, D.tel ? 14 : 17, a * hl(sat((tf - 1.8) / 0.7)));
        } else if (f === 'mlhovina') D.popis('tak ji vidí tvoje oko', o.x, y, D.tel ? 14 : 17, a);
      }
      if (f === 'atom') {
        /* průsvitný atom vodíku před oknem */
        const u = hl(sat((tf - 0.3) / 1.6)),
          x = D.W * (D.tel ? 0.5 : 0.5),
          y = D.H * (D.tel ? 0.44 : 0.47),
          A = (Math.min(D.W * 0.42, D.H * 0.3) / 2) * (0.8 + 0.2 * u);
        g.globalAlpha = 0.42 * u;
        g.fillStyle = '#01030a';
        g.fillRect(0, 0, D.W, D.H);
        g.globalAlpha = 1;
        kresliOblak(g, 'modry', x, y, A, t, 0.95 * u);
        jadro(D, x, y, D.tel ? 5 : 6.5, u, t);
        /* popisky zmizí dřív, než přes atom přijde otázka s obrázky */
        const pryc = 1 - sat((tf - 8.6) / 0.7);
        D.stitek(
          'proton',
          x + 8,
          y - 7,
          x + A * 0.95,
          y - A * 0.85,
          Math.min(pryc, sat((tf - 2.4) / 0.6)),
          D.tel ? 14 : 16
        );
        D.stitek(
          'elektron',
          x - A * 0.95,
          y + A * 0.5,
          x - A * 1.75,
          y + A * 0.95,
          Math.min(pryc, sat((tf - 3.4) / 0.6)),
          D.tel ? 14 : 16
        );
      }
      if (f === 'podpis' && m) {
        /* pod skvrnou se na chvíli rozsvítí čtyři čáry vodíku: podpis */
        const a = hl(sat((tf - 0.8) / 1.2)) * (1 - hl(sat((tf - 7.5) / 1.8))),
          w = D.tel ? D.W * 0.62 : 330,
          h = D.tel ? 26 : 34,
          x = Math.max(18, Math.min(D.W - w - 18, m.x - w / 2)),
          y = m.y + (D.tel ? 54 : 64);
        D.svit(m.x, m.y, 26, '255,120,110', 0.35 * a);
        ram(g, x, y, w, h, a * 0.7);
        cary(g, VODIK, x, y, w, h, a, (i) => hl(sat((tf - 1.2 - i * 0.35) / 0.6)));
        D.napis('vodík', x + w / 2, y + h + 20, D.tel ? 14 : 17, { a, zar: 'center', barva: '#ffd9d2' });
      }
      D.vineta(0.35 * (1 - zoom));
    },
  };
}
