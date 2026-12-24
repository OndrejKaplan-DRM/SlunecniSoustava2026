// Soustava 200 – P17 Elektron není kulička: protuberance v čáře vodíku (F-SER-05, 3.2). Skutečný snímek noao-5007 (NSO/AURA/NSF,
// 20. 6. 1989, čára H-alfa). Měřítko je z okraje Slunce na snímku: kružnice proložená 22 body má poloměr 3 041 bodů původního
// obrázku (odchylka 2 body), Země je v témže měřítku a kreslí se ze skutečné mapy (render/ball.js).
import { B, EARTH } from '../../core/sim.js';
import { drawBall, loadMap } from '../ball.js';
import { dio } from './dio.js';
import { hl, sat, mix } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';

const ZEME = 36.13 / 1920; /* průměr Země v podílu šířky snímku */

export function createProtuberance(K) {
  const D = dio(K),
    g = K.g,
    c = document.createElement('canvas');
  let kresleno = 0;
  prednacti('p17_protuberance');
  return {
    stitek: () => 'skutečný snímek z 20. 6. 1989, NSO/AURA/NSF',
    draw(t, f, tf) {
      g.fillStyle = '#060103';
      g.fillRect(0, 0, D.W, D.H);
      const im = obr('p17_protuberance');
      if (!im) return;
      const y0 = D.H * 0.09,
        vh = D.H * 0.82,
        u = hl(sat(t / 9)),
        P = kryj(
          g,
          im,
          0,
          y0,
          D.W,
          vh,
          D.tel ? 0.43 : mix(0.4, 0.5, u),
          mix(0.5, 0.44, u),
          mix(1.0, D.tel ? 1.04 : 1.16, u)
        );
      /* plyn ve smyčce se jemně přelévá: tentýž snímek přes sebe s nepatrným posunem a proměnlivou silou */
      g.save();
      g.beginPath();
      g.rect(0, y0, D.W, vh);
      g.clip();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.1 + 0.07 * Math.sin(t * 1.3);
      g.drawImage(im, P.x(0) + 1.5 * Math.sin(t * 0.7), P.y(0) - 1.5, P.m, (P.m * im.height) / im.width);
      g.restore();
      /* Země ve stejném měřítku */
      const a = hl(sat((tf - 1.6) / 0.9)),
        d = ZEME * P.m,
        x = P.x(D.tel ? 0.535 : 0.6),
        y = P.y(D.tel ? 0.62 : 0.6),
        k = Math.min(window.devicePixelRatio || 1, 2),
        n = Math.round(d * k);
      if (kresleno !== n) {
        kresleno = n;
        loadMap('earth').then((m) => m && n === kresleno && drawBall(c, B[EARTH], EARTH, n, m));
      }
      if (c.width > 1 && a > 0) {
        D.svit(x, y, d * 1.1, '120,170,255', 0.3 * a);
        g.globalAlpha = a;
        g.drawImage(c, x - (d * c.width) / n / 2, y - (d * c.height) / n / 2, (d * c.width) / n, (d * c.height) / n);
        g.globalAlpha = 1;
        const vel = D.tel ? 14 : 17;
        if (D.tel) D.napis('Země ve stejném měřítku', x, y + d / 2 + 18, vel, { a, zar: 'center' });
        else D.napis('Země ve stejném měřítku', x + d / 2 + 14, y, vel, { a });
      }
      D.vineta(0.3);
    },
  };
}
