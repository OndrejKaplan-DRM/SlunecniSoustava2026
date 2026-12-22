// Soustava 200 – P16 Kulička na Václaváku (3.1): kostka cukru (F-ATO-04) a dotek zblízka (F-ATO-05). Kostka: celé lidstvo bez
// prázdna, asi 5·10¹¹ kg v asi 2 cm³ (hustota jader 2,3·10¹⁷ kg/m³, OpenStax; lidstvo podle OSN 2024 a Walpole a kol. 2012).
// Dotek: kůže a sklo zblízka, na povrchu obou oblaka elektronů; když se přiblíží, odpuzují se (elektrická síla a Pauliho
// princip, Dyson a Lenard 1967) a mezi nimi zůstane mezera. Schéma, ne obraz skutečných atomů (štítek „ilustrace“).
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';

export function createCukr(K) {
  const g = K.g,
    zrna = [];
  const r = rng(2024);
  for (let i = 0; i < 520; i++) zrna.push([r(), r(), r(), r()]);
  const st = { f: '1', tn: 0 };
  return {
    faze(f, rychle) {
      st.f = f;
      if (f === 'neutron') st.tn = rychle ? performance.now() - 5000 : performance.now();
    },
    draw(t, f) {
      const T = K.H * 0.09 + 16,
        B = K.H * 0.91 - 104,
        cx = K.W / 2,
        cy = (T + B) / 2 + 20,
        a = Math.min(K.W, B - T) * 0.27,
        u = hl(sat(t / 1.2)); /* od začátku scény: fáze neutron kostku znovu nerozsvěcuje */
      K.pozadi('#07090f', '#120d0a');
      /* stůl */
      const sg = g.createLinearGradient(0, cy, 0, K.H);
      sg.addColorStop(0, '#2a1d14');
      sg.addColorStop(1, '#120c08');
      g.fillStyle = sg;
      g.fillRect(0, cy + a * 0.42, K.W, K.H);
      K.zar(cx, cy - a * 0.2, a * 2.4, 'rgba(255, 236, 200, 0.07)');
      /* kostka v pohledu shora z boku: horní, levá a pravá stěna */
      const h = a * 0.98,
        dx = a * 0.74,
        dy = a * 0.36,
        top = [
          [cx, cy - dy - h * 0.5],
          [cx + dx, cy - h * 0.5],
          [cx, cy + dy - h * 0.5],
          [cx - dx, cy - h * 0.5],
        ],
        lev = [top[3], top[2], [cx, cy + dy + h * 0.5], [cx - dx, cy + h * 0.5]],
        prv = [top[2], top[1], [cx + dx, cy + h * 0.5], [cx, cy + dy + h * 0.5]];
      g.globalAlpha = u;
      K.elipsa(cx + a * 0.25, cy + dy + h * 0.52, dx * 1.2, dy * 0.55, 0, 'rgba(0,0,0,0.45)');
      const plocha = (p, c) => {
        g.beginPath();
        p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fillStyle = c;
        g.fill();
      };
      plocha(top, '#f4f1ea');
      plocha(lev, '#d9d4ca');
      plocha(prv, '#bdb6ab');
      /* krystalky cukru: drobné světlé a stínové tečky v každé stěně */
      const bod = (p, s, q) => {
        const [A, B2, C] = [p[0], p[1], p[3]];
        return [A[0] + (B2[0] - A[0]) * s + (C[0] - A[0]) * q, A[1] + (B2[1] - A[1]) * s + (C[1] - A[1]) * q];
      };
      for (const [s, q, v, w] of zrna) {
        const p = w < 0.34 ? top : w < 0.67 ? lev : prv,
          [x, y] = bod(p, s, q),
          bl = Math.sin(t * 2.2 + v * 40) > 0.94;
        g.fillStyle = bl ? 'rgba(255,255,255,0.95)' : v > 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(120,110,95,0.35)';
        g.fillRect(x, y, bl ? 2 : 1.3, bl ? 2 : 1.3);
      }
      g.strokeStyle = 'rgba(255,255,255,0.4)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(...top[3]);
      g.lineTo(...top[2]);
      g.lineTo(...top[1]);
      g.moveTo(...top[2]);
      g.lineTo(...lev[2]);
      g.stroke();
      const ty = T + (K.W > 760 ? 14 : 44); /* na telefonu pod štítkem ilustrace */
      K.textPill('celé lidstvo bez prázdna', cx, ty, 17, '#fff8e8', 'center', 700);
      K.text('asi 2 cm³ · asi 500 miliard kilogramů', cx, ty + 26, 13.5, '#efe6d6', 'center', 500);
      g.globalAlpha = 1;
      if (f === 'neutron') {
        const v = hl(sat((performance.now() - st.tn) / 900)),
          nx = Math.min(K.W - 110, cx + a * 2.4),
          ny = T + 110,
          nr = Math.min(K.W, K.H) * 0.045;
        g.globalAlpha = v;
        K.zar(nx, ny, nr * 4, 'rgba(160, 200, 255, 0.45)');
        K.koule(nx, ny, nr, '#f4f8ff', '#7f9fe0');
        K.textPill('neutronová hvězda', nx, ny + nr + 20, 13.5, '#e6eeff', 'center', 600);
        K.text('hmota hustá jako jádra atomů', nx, ny + nr + 40, 12, '#dfe6f5', 'center', 500);
        g.globalAlpha = 1;
      }
    },
  };
}

export function createDotek(K) {
  const g = K.g;
  /* d = o kolik je kůže přitlačená (0 = volně, 1 = nejblíž, kam ji oblaka pustí) */
  const st = { f: '1', d: 0, cil: 0, tah: null, v: 0, auto: null, sily: 0 };
  const geo = () => {
    const T = K.H * 0.09 + 16,
      B = K.H * 0.91 - 104,
      cy = (T + B) / 2,
      h = B - T,
      ra = Math.min(K.W, h) * 0.05 /* poloměr oblaku jednoho atomu */,
      xs = K.W * 0.62 /* povrch skla */,
      mez0 = ra * 5.2,
      mezMin = ra * 0.9;
    return { T, B, cy, h, ra, xs, mez0, mezMin };
  };
  const atomy = (x0, y0, y1, ra, vlna, faze) => {
    const o = [];
    for (let y = y0; y < y1; y += ra * 1.5) o.push([x0 + vlna(y) + Math.sin(y * 0.11 + faze) * ra * 0.08, y]);
    return o;
  };
  function oblak(x, y, ra, sx, barva) {
    g.save();
    g.translate(x, y);
    g.scale(sx, 1 / Math.sqrt(sx));
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, ra);
    gr.addColorStop(0, barva.replace('A', '0.55'));
    gr.addColorStop(0.6, barva.replace('A', '0.22'));
    gr.addColorStop(1, barva.replace('A', '0'));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, ra, 0, TAU);
    g.fill();
    g.restore();
  }
  return {
    faze(f, rychle) {
      st.f = f;
      if (f === 'odpor') st.auto = { t0: performance.now() - (rychle ? 9000 : 0) };
      if (f === '1') ((st.d = st.cil = 0), (st.auto = null));
    },
    volna: () => st.f === '1' || st.f === 'odpor',
    stav: () => ({ faze: st.f, d: +st.d.toFixed(3), sily: st.sily }),
    klik(e) {
      if (st.f !== '1' && st.f !== 'odpor') return false;
      st.auto = null;
      st.tah = { x0: e.clientX, d0: st.cil };
      const { mez0, mezMin } = geo(),
        L = mez0 - mezMin;
      const pohyb = (q) => st.tah && (st.cil = sat(st.tah.d0 + (q.clientX - st.tah.x0) / L));
      const konec = () => {
        window.removeEventListener('pointermove', pohyb);
        window.removeEventListener('pointerup', konec);
        st.tah = null;
        st.cil = Math.min(st.cil, 0.82); /* pustí: oblaka kůži trochu odtlačí zpátky */
      };
      window.addEventListener('pointermove', pohyb);
      window.addEventListener('pointerup', konec);
      return true;
    },
    draw(t, f) {
      const { T, B, cy, ra, xs, mez0, mezMin } = geo(),
        now = performance.now();
      if (st.auto) {
        /* samo: kůže se přiblíží, oblaka se zhustí a odtlačí ji zpátky na mezeru */
        const u = (now - st.auto.t0) / 1000;
        st.cil = u < 1.8 ? hl(sat(u / 1.8)) : 1 - 0.18 * hl(sat((u - 1.8) / 1.2));
      }
      st.d += (st.cil - st.d) * 0.22;
      const mez = mix(mez0, mezMin, st.d),
        xk = xs - mez /* povrch kůže */,
        tlak = sat((st.d - 0.45) / 0.55);
      st.sily = +tlak.toFixed(2);
      K.pozadi('#05070d', '#080a12');
      /* kůže vlevo: vrásky (papilární lišty) */
      const vlna = (y) => Math.sin(y * 0.018) * ra * 1.2 + Math.sin(y * 0.047 + 1) * ra * 0.4;
      g.fillStyle = '#3a2220';
      g.beginPath();
      g.moveTo(0, T - 20);
      for (let y = T - 20; y <= B + 20; y += 4) g.lineTo(xk + vlna(y) - ra * 0.2, y);
      g.lineTo(0, B + 20);
      g.closePath();
      g.fill();
      /* sklo vpravo */
      g.fillStyle = '#13242c';
      g.fillRect(xs + ra * 0.2, T - 20, K.W, B - T + 40);
      g.fillStyle = 'rgba(160, 220, 240, 0.08)';
      g.fillRect(xs + ra * 0.2, T - 20, ra * 0.6, B - T + 40);
      /* oblaka elektronů na obou površích, při tlaku se zplošťují */
      const sx = 1 - 0.38 * tlak;
      for (const [x, y] of atomy(xk, T + ra, B - ra, ra, vlna, t * 0.6))
        (oblak(x - ra * 0.2, y, ra * 1.25, sx, 'rgba(255, 180, 150, A)'), K.kruh(x - ra * 0.2, y, 1.8, '#ffd2b8'));
      for (const [x, y] of atomy(xs, T + ra * 0.6, B - ra, ra, () => 0, 1.3 + t * 0.4))
        (oblak(x + ra * 0.2, y, ra * 1.25, sx, 'rgba(150, 200, 255, A)'), K.kruh(x + ra * 0.2, y, 1.8, '#cfe4ff'));
      const ty = T + (K.W > 760 ? 14 : 44);
      K.textPill('tvoje kůže', K.W * 0.18, ty, 15, '#ffe2d6', 'center', 700);
      K.textPill('sklo', Math.min(K.W - 50, xs + (K.W - xs) / 2), ty, 15, '#dcefff', 'center', 700);
      K.stitek('oblaka elektronů', xk + ra * 0.6, cy - ra * 3, xk - ra * 4, cy - ra * 6.5, 1, 14);
      if (tlak > 0.05) {
        /* odpuzování: šipky od mezery do obou stran */
        g.globalAlpha = tlak;
        g.strokeStyle = 'rgba(255, 236, 170, 0.95)';
        g.fillStyle = 'rgba(255, 236, 170, 0.95)';
        g.lineWidth = 2;
        const xm = (xk + xs) / 2;
        for (const y of [cy - ra * 3, cy + ra * 3]) {
          for (const sm of [-1, 1]) {
            const x1 = xm + sm * ra * 3.2;
            g.beginPath();
            g.moveTo(xm + sm * ra * 0.6, y);
            g.lineTo(x1, y);
            g.stroke();
            g.beginPath();
            g.moveTo(x1 + sm * 7, y);
            g.lineTo(x1 - sm * 3, y - 6);
            g.lineTo(x1 - sm * 3, y + 6);
            g.closePath();
            g.fill();
          }
        }
        K.textPill('odpuzují se', xm, cy + ra * 6, 15, '#fff2c8', 'center', 700);
        if (st.d > 0.75) K.textPill('mezera zůstane', xm, cy - ra * 6.2, 14, '#fff8e8', 'center', 600);
        g.globalAlpha = 1;
      }
      if (st.f === '1' && st.d < 0.05 && !st.tah)
        K.textPill('táhni kůži doprava ke sklu', K.W * 0.22, B - 4, 14, '#fff2d0', 'center', 600);
      void f;
    },
  };
}
