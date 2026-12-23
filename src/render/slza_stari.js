// Soustava 200 – P14 Slza (3.2): odpověď (F-SLU-06, F-SER-01). Slza má čtyři stáří: sama pár minut, voda v ní možná starší než
// Slunce, kyslík ze hvězd, které umřely dřív, a jádra vodíku z první vteřiny vesmíru. Od každého vede světlo na své místo
// v kalendáři vesmíru nahoře (kalendář kreslí slza_hud.js, polohy dne se počítají stejně). Pod kreslením je rozostřené okno.
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { hl, sat, mix } from './bunka_kresba.js';
import { krajina } from './slza_okno.js';
import { slza } from './slza_tvar.js';

const VEK = 13.787e9,
  den = (st) => ((VEK - st) / VEK) * 365,
  /* fáze, velký nápis, popisek, den v kalendáři (dvojice = pruh), obrázek [soubor, sloupců, řádků, buňka] */
  R = [
    ['slza', 'pár minut', 'slza sama', [365], ['p14_kapka', 1, 1, 0]],
    ['voda', 'možná víc než 4,5 miliardy let', 'voda v ní: starší než Slunce', [den(4.6e9)], ['p14_voda', 4, 4, 6]],
    ['kyslik', 'ještě víc', 'kyslík ze hvězd, které umřely dřív', [den(13.587e9), den(4.567e9)], ['kyslik', 1, 1, 0]],
    ['vodik', '13,8 miliardy let', 'jádra vodíku', [0.6], ['p14_jadra', 5, 3, 0]],
  ],
  /* které odpovědi platí pro tip posluchače: pár vteřin, tolik co já, tolik co Země, víc než Slunce */
  SEDI = [[0], [], [], [1, 2, 3]];

export function createStari(K) {
  const D = dio(K);
  const kal = () => {
    const w = Math.min(1100, D.W * 0.92);
    return (d) => (D.W - w) / 2 + (d / 365) * w;
  };
  /* atom kyslíku ve stejné červené jako v molekule */
  const kulicka = () =>
    D.plat(
      'kysl',
      80,
      80,
      (q) => {
        const gr = q.createRadialGradient(28, 24, 2, 40, 40, 39);
        gr.addColorStop(0, '#ffd9cf');
        gr.addColorStop(0.16, '#f2462f');
        gr.addColorStop(0.7, '#c01712');
        gr.addColorStop(1, '#5e0a12');
        q.fillStyle = gr;
        q.beginPath();
        q.arc(40, 40, 39, 0, 7);
        q.fill();
      },
      1.5
    );
  function draw(t, f, tf) {
    const k = f === 'otazka' ? -1 : f === 'konec' ? 4 : R.findIndex((q) => q[0] === f),
      g = D.g,
      X = kal();
    krajina(D, 1, 1.12);
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = '#4c6ba8';
    g.fillRect(0, 0, D.W, D.H);
    g.restore();
    D.vineta(0.4);
    const kon = f === 'konec' ? hl(sat(tf / 1.6)) : 0,
      u = f === 'otazka' ? hl(sat((tf - 0.2) / 1.5)) : 1,
      v = D.tel ? Math.min((D.B - D.T) * 0.3, D.W * 0.7) : (D.B - D.T) * mix(0.74, 0.84, kon),
      x = D.tel ? D.W * 0.5 : mix(D.W * 0.25, D.W * 0.5, kon),
      y = D.tel ? D.T + 40 + v * 0.55 : (D.T + D.B) / 2 + 6;
    /* řádky odpovědí */
    const x0 = D.tel ? 74 : D.W * 0.53,
      yr = (i) =>
        D.tel
          ? D.T + 40 + v * 1.12 + 40 + i * Math.min(78, (D.B - 90 - (D.T + 80 + v * 1.12)) / 4)
          : mix(D.T, D.B, 0.225) + i * (D.B - D.T) * 0.175,
      /* závěr: prostřední dvě stáří zhasnou, nejmladší a nejstarší se rozsvítí po stranách slzy */
      ra = (i) =>
        (i < k ? 1 : i === k ? hl(sat(tf / 0.8)) : 0) * (f === 'konec' && i > 0 && i < 3 ? 1 - sat(tf / 0.45) : 1);
    /* světla ke kalendáři */
    R.forEach(([, , , d], i) => {
      const a = ra(i) * (i === k ? hl(sat((tf - 0.5) / 1.2)) : 1);
      if (a <= 0) return;
      const ax = x,
        ay = y - v * 0.47 /* ze špičky slzy */,
        by = D.H * 0.09 + 3 /* těsně pod kalendářem */,
        vlakno = (bx, o) =>
          D.nit(
            D.krivka(
              [
                [ax, ay],
                [mix(ax, bx, 0.1), mix(ay, by, 0.62)],
                [mix(ax, bx, 0.72), mix(ay, by, 0.84)],
                [bx, by],
              ],
              16
            ),
            t,
            o
          ),
        do_ = i === k ? hl(sat((tf - 0.3) / 1.3)) : 1;
      if (d.length === 2)
        /* hvězdy se rodily a umíraly po celou tu dobu: vějíř světel od prvních hvězd po Slunce */
        for (let q = 0; q <= 8; q++)
          vlakno(X(mix(d[0], d[1], q / 8)), {
            a: 0.5 * a,
            do_,
            barva: '255,176,96',
            sila: 0.5,
            pulz: 0.7,
            rych: 90 + 14 * (q % 3),
          });
      else
        vlakno(X(Math.min(364.4, d[0])), {
          a,
          do_,
          barva: i === 3 ? '255,214,160' : '160,214,255',
          sila: 0.85,
          rych: 110,
        });
    });
    slza(D, x, y + (1 - u) * 30, v, { a: u });
    const tip = K.tip ? K.tip() : -1,
      sedi = tip >= 0 ? SEDI[tip] : [];
    R.forEach(([, velky, maly, , [jm, sl, rad, bun]], i) => {
      const nove = f === 'konec' && !D.tel && tf > 0.45,
        a = f === 'konec' && !D.tel ? (i % 3 ? ra(i) : nove ? hl(sat((tf - 1) / 0.7)) : 1 - sat(tf / 0.4)) : ra(i);
      if (a <= 0) return;
      const yy = nove ? mix(D.T, D.B, 0.4) : yr(i),
        xx = nove ? D.W * (i ? 0.09 : 0.72) : x0,
        im = jm === 'kyslik' ? kulicka() : obr(jm),
        ik = D.tel ? 40 : 66,
        vv = D.tel ? 19 : Math.min(33, D.W * 0.0218);
      if (im) {
        const c = im.width / sl,
          h = im.height / rad,
          m = Math.min(ik / c, ik / h) * (i === 2 ? 0.72 : i === 3 ? 1.35 : 1.05);
        g.globalAlpha = a;
        g.drawImage(
          im,
          (bun % sl) * c,
          ((bun / sl) | 0) * h,
          c,
          h,
          xx - ik * 0.62 - (c * m) / 2,
          yy - (h * m) / 2 + 2,
          c * m,
          h * m
        );
        g.globalAlpha = 1;
      }
      D.napis(maly, xx, yy - vv * 0.72, D.tel ? 13 : 16.5, { a, barva: '#cfe4ff' });
      const w = D.titul(velky, xx, yy + vv * 0.38, vv, { a });
      if (sedi.includes(i) && k >= (sedi[0] === 0 ? 0 : i))
        D.napis('✓ tvůj tip', xx + w + (D.tel ? 8 : 14), yy + vv * 0.42, D.tel ? 12 : 15, { a, barva: '#a6f0c6' });
    });
    if (f === 'konec') {
      const a = hl(sat((tf - 1) / 1.2));
      D.svit(x, y + v * 0.1, v * 0.7, '190,220,255', 0.2 * a);
    }
  }
  return { draw, stitek: () => 'ilustrace' };
}
