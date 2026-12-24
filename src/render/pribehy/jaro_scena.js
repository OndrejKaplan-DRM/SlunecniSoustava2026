// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): jarní okno a proč se den prodlužuje (F-ZEM-04). Krajina je skutečné
// ráno na horské louce (panorama Poly Haven „Immenstädter Horn“, CC0), Měsíc nad ní má fázi a natočení z 28. 5. 2027 ve 4:28
// světového času (JPL Horizons, 397 700 km) a je 3,5krát zvětšený. Fáze: rano, zpatky, dalka (Země a Měsíc ve skutečném
// poměru), slapy (Země od pólu, vzdutá voda zveličená), nehty (rok ve skutečném měřítku), koral (fotografie zkameněliny druhu,
// na kterém počítal dny J. W. Wells 1963; Yale Peabody Museum, CC0).
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';

const MESIC = { x: 0.52, y: 0.285 } /* místo Měsíce v obraze p15_jaro: v mezeře mezi smrky, kam jde oko */,
  MESIC_TEL = { x: 0.8, y: 0.235 } /* úzký výřez telefonu ukazuje pravou část obrazu */,
  DALKA = 397749 /* km */,
  R_ZEME = 6371,
  R_MES = 1737.4;
/* prst v obraze p15_nehty: špička nehtu, osa prstu, body na milimetr při šířce obrazu 1 */
const NEHET = { x: 548 / 1300, y: 142 / 1179, osa: [-0.0945, -0.9955], mm: 11.09 / 1300, sir: 11.4 };

export function createJaro(K) {
  const D = dio(K);
  const st = { uhel: 0, posl: 0 };
  const mis = () => (D.tel ? MESIC_TEL : MESIC);
  const mesic = (x, y, r, a = 1, jak = 'lighter') => {
    const im = obr('p15_mesicek');
    if (!im || a <= 0) return;
    D.g.globalCompositeOperation = jak;
    D.g.globalAlpha = a;
    D.g.drawImage(im, x - r, y - r, 2 * r, 2 * r);
    D.g.globalAlpha = 1;
    D.g.globalCompositeOperation = 'source-over';
  };
  function okno(t, tf, prijezd, a = 1, zv = 1) {
    const q = D.deska('p15_jaro', 0.22, D.tel ? 0.71 : 0.52, 0.51, (1.05 + prijezd) * zv, a);
    if (!q) return null;
    /* nízké ranní slunce od východu (vlevo): teplé světlo přes louku, chladný stín vpravo a opar nad lesem */
    const g = D.g,
      gr = g.createLinearGradient(0, D.H * 0.75, D.W, D.H * 0.35);
    gr.addColorStop(0, 'rgba(255,160,84,0.7)');
    gr.addColorStop(0.45, 'rgba(255,196,140,0.34)');
    gr.addColorStop(1, 'rgba(86,112,168,0.42)');
    g.globalAlpha = a;
    g.globalCompositeOperation = 'soft-light';
    g.fillStyle = gr;
    g.fillRect(0, 0, D.W, D.H);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    D.svit(-D.W * 0.06, D.H * 0.6, D.W * (D.tel ? 0.95 : 0.6), '255,196,128', 0.42 * a);
    D.mlha(q.y(0.735), D.H * 0.14, '255,236,208', 0.34 * a, t * 5, 0.22, 1.5);
    mesic(
      q.x(mis().x),
      q.y(mis().y),
      q.m * (D.tel ? 0.0128 : 0.0142),
      a * 0.72,
      'screen'
    ); /* za dne je Měsíc bledý a skvrny jsou na něm vidět */
    /* vlaštovky */
    for (const [f0, v, y0, k] of [
      [0.0, 0.052, 0.3, 1],
      [0.47, 0.044, 0.22, 0.72],
    ]) {
      const u = (t * v + f0) % 1.25,
        x = mix(-0.1, 1.1, u / 1.1) * D.W,
        y = (y0 + 0.07 * Math.sin(u * 9 + k * 3)) * D.H,
        m = Math.sin(t * 9 * k) * Math.max(0, Math.sin(t * 0.9 + k * 4));
      if (u < 1.1)
        D.sil('hirun', x, y, 17 * k * D.s, {
          b: '#1c2430',
          a: 0.85 * a,
          rot: 0.3 * Math.cos(u * 9 + k * 3) - 0.15,
          sy: 1 - 0.5 * Math.abs(m),
        });
    }
    return q;
  }
  const hvezdy = () =>
    D.vrstva('p15vesmir', 0.05, (x) => {
      D.spad(x, [
        [0, '#040816'],
        [1, '#02040a'],
      ]);
      const r = rng(15);
      for (let i = 0; i < 260; i++) {
        x.globalAlpha = 0.15 + 0.6 * r() ** 3;
        x.fillStyle = '#e8f0ff';
        x.fillRect(r() * D.W, r() * D.H, 1.3, 1.3);
      }
      x.globalAlpha = 1;
    });
  const zeme = (x, y, r, uhel, a = 1) => {
    const im = obr('p15_pol'),
      g = D.g;
    if (!im || a <= 0) return;
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(uhel);
    g.drawImage(im, -r, -r, 2 * r, 2 * r);
    g.restore();
  };
  function dalka(t, tf) {
    const g = D.g,
      v = D.tel ? 14 : 18,
      u = hl(sat(tf / 1.7)) /* přiblížení k Měsíci */,
      z = hl(sat((tf - 2.1) / 1.9)); /* odstup na skutečný poměr */
    hvezdy();
    if (u < 1) {
      const q = okno(t, tf, 0, 1 - u, 1 + 2.4 * u);
      if (q) st.m = [q.x(mis().x), q.y(mis().y)];
    }
    /* Země a Měsíc ve skutečném poměru velikostí i vzdálenosti */
    const L = D.tel ? (D.B - D.T) * 0.8 : D.W * 0.8,
      k = L / DALKA,
      A = D.tel ? [D.W * 0.36, D.B - 34] : [D.W * 0.1, D.H * 0.47],
      s = D.tel ? [0, -1] : [1, 0],
      B = [A[0] + s[0] * L, A[1] + s[1] * L],
      m0 = st.m || [D.W * 0.75, D.H * 0.25],
      velky = Math.min(D.W, D.H) * (D.tel ? 0.36 : 0.24),
      S = [D.W * 0.5, D.H * (D.tel ? 0.42 : 0.45)],
      r = mix(mix(16, velky, u), R_MES * k, z ** 0.8),
      x = mix(mix(m0[0], S[0], u), B[0], z),
      y = mix(mix(m0[1], S[1], u), B[1], z);
    if (z > 0) {
      zeme(A[0], A[1], R_ZEME * k, t * 0.2, hl(sat((z - 0.4) / 0.5)));
      const c = hl(sat((tf - 3.4) / 1));
      g.strokeStyle = `rgba(200,224,255,${0.55 * c})`;
      g.lineWidth = 1.2;
      g.setLineDash([3, 6]);
      g.beginPath();
      g.moveTo(A[0] + s[0] * R_ZEME * k * 1.6, A[1] + s[1] * R_ZEME * k * 1.6);
      g.lineTo(mix(A[0], B[0], c * 0.985), mix(A[1], B[1], c * 0.985));
      g.stroke();
      g.setLineDash([]);
      const [nx, ny] = D.tel ? [A[0] + 26, (A[1] + B[1]) / 2 - 18] : [(A[0] + B[0]) / 2, A[1] - 40];
      D.titul('397 700 km', nx, ny, D.tel ? 27 : 44, { zar: D.tel ? 'left' : 'center', a: c });
      D.napis('Země a Měsíc ve skutečném poměru', nx, ny + (D.tel ? 24 : 72), D.tel ? 12 : v, {
        zar: D.tel ? 'left' : 'center',
        a: hl(sat((tf - 4) / 0.7)),
        barva: '#cfe4ff',
      });
      D.napis('Země', A[0] + (D.tel ? 24 : 0), A[1] + (D.tel ? 0 : 40), v, { zar: D.tel ? 'left' : 'center', a: c });
      D.napis('Měsíc', B[0] + (D.tel ? 16 : 0), B[1] + (D.tel ? 0 : 40), v, { zar: D.tel ? 'left' : 'center', a: c });
    }
    mesic(x, y, Math.max(2, r), 1);
    /* po vzniku byl Měsíc jen pár poloměrů Země daleko (Canup a Asphaug 2001); od té doby se vzdaluje */
    const w = tf - 5.8;
    if (w > 0) {
      const d = mix(4 * R_ZEME, DALKA, hl(sat((w - 1.5) / 2.4))) * k,
        P = [A[0] + s[0] * d, A[1] + s[1] * d],
        a = hl(sat(w / 0.5)) * (1 - sat((w - 3.7) / 0.4)),
        N = [A[0] + s[0] * 4 * R_ZEME * k, A[1] + s[1] * 4 * R_ZEME * k];
      D.svit(P[0], P[1], 24, '255,226,170', a);
      mesic(P[0], P[1], Math.max(3, R_MES * k * 1.2), a);
      const b = hl(sat((w - 0.3) / 0.6));
      D.stitek('po svém vzniku', N[0], N[1], N[0] + (D.tel ? 40 : 46), N[1] - (D.tel ? 34 : 74), b, v);
    }
    D.vineta(0.35);
  }
  function slapy(t, tf) {
    const g = D.g,
      now = performance.now(),
      dt = Math.min(0.1, (now - (st.posl || now)) / 1000),
      hod = mix(5, 24, hl(sat(tf / 7))); /* délka dne v hodinách; stejně běží hodiny v rohu */
    st.posl = now;
    st.uhel -= ((dt * TAU) / 2.6) * (5 / hod);
    hvezdy();
    const R = D.tel ? D.W * 0.25 : (D.B - D.T) * 0.27,
      x = D.tel ? D.W * 0.42 : D.W * 0.4,
      y = D.tel ? D.H * 0.5 : (D.T + D.B) / 2 + 4,
      mx = D.tel ? D.W * 0.8 : D.W * 0.8,
      my = D.tel ? D.H * 0.27 : y - 6,
      um = Math.atan2(my - y, mx - x),
      ov = um - 0.32 /* rotace unáší vzdutou vodu před Měsíc */,
      a = hl(sat(tf / 0.8));
    D.svit(x, y, R * 2.1, '70,130,220', 0.3 * a);
    /* vzdutá voda: dvě vlny, k Měsíci a na opačné straně (zveličené) */
    const e = 1 + 0.02 * Math.sin(t * 2);
    g.save();
    g.translate(x, y);
    g.rotate(ov);
    const gr = g.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 1.3);
    gr.addColorStop(0, `rgba(36,96,170,${0.95 * a})`);
    gr.addColorStop(1, `rgba(120,196,255,${0.75 * a})`);
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(0, 0, R * 1.24 * e, R * 1.035, 0, 0, TAU);
    g.fill();
    g.strokeStyle = `rgba(200,234,255,${0.7 * a})`;
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();
    zeme(x, y, R, st.uhel, a);
    mesic(mx, my, D.tel ? 27 : 44, a);
    /* tah Měsíce brzdí: zlaté nitě od bližší vlny k Měsíci a oblouk proti směru otáčení */
    const vx = x + Math.cos(ov) * R * 1.2,
      vy = y + Math.sin(ov) * R * 1.2,
      u = hl(sat((tf - 1.2) / 1));
    for (let i = -1; i <= 1; i++)
      D.nit(
        D.krivka(
          [
            [vx, vy + i * R * 0.12],
            [mix(vx, mx, 0.5), mix(vy, my, 0.5) + i * R * 0.16],
            [mx - (D.tel ? 24 : 42), my + (D.tel ? 14 : 0) + i * 9],
          ],
          14
        ),
        t,
        { a: 0.75 * u, do_: u, barva: '255,214,140', sila: 0.6 }
      );
    const sip = (r0, od, do_, barva, w) => {
      g.strokeStyle = g.fillStyle = barva;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(x, y, r0, od, do_, do_ < od);
      g.stroke();
      const s = do_ < od ? -1 : 1,
        px = x + Math.cos(do_) * r0,
        py = y + Math.sin(do_) * r0,
        k = do_ + (s * Math.PI) / 2;
      g.beginPath();
      g.moveTo(px + Math.cos(k) * w * 3.6, py + Math.sin(k) * w * 3.6);
      g.lineTo(px + Math.cos(k + 2.3) * w * 2.8, py + Math.sin(k + 2.3) * w * 2.8);
      g.lineTo(px + Math.cos(k - 2.3) * w * 2.8, py + Math.sin(k - 2.3) * w * 2.8);
      g.fill();
    };
    const c = hl(sat((tf - 0.6) / 0.7)),
      b = hl(sat((tf - 2.4) / 0.8)),
      v = D.tel ? 14 : 18;
    sip(R * 1.42, 2.5, 2.5 - 1.15 * c * mix(1, 0.4, hl(sat(tf / 7))), `rgba(226,240,255,${0.85 * c})`, 3.2);
    if (D.tel) D.napis('Země se otáčí', x, y + R * 1.68, v, { zar: 'center', a: c });
    else
      D.napis('Země se otáčí', x + Math.cos(2.2) * R * 1.62, y + Math.sin(2.2) * R * 1.62, v, { zar: 'right', a: c });
    D.stitek('vzdutá voda', vx, vy, vx + (D.tel ? -20 : 44), vy - (D.tel ? 62 : 70), hl(sat((tf - 1) / 0.6)), v);
    D.popis('Měsíc táhne vzdutou vodu zpátky a tím Zemi brzdí', D.W / 2, D.B + 4, D.tel ? 12.5 : 17, b);
    D.vineta(0.35);
  }
  function nehty(t, tf) {
    const g = D.g,
      im = obr('p15_nehty'),
      v = D.tel ? 14 : 18;
    D.deska('p15_jaro_m', 0.12, 0.52, 0.42, 1.12, 1);
    g.fillStyle = 'rgba(6,14,30,0.34)';
    g.fillRect(0, 0, D.W, D.H);
    if (!im) return;
    const mm = Math.min((D.B - D.T) * 0.42, D.tel ? 210 : 260) / 46 /* bodů obrazovky na milimetr */,
      M = mm / NEHET.mm,
      X = D.W * (D.tel ? 0.56 : 0.5),
      Y = D.T + 46 * mm + (D.tel ? 74 : 26),
      x0 = X - NEHET.x * M,
      y0 = Y - NEHET.y * M * (im.height / im.width),
      [ox, oy] = NEHET.osa,
      rust = 41.6 * hl(sat((tf - 4.5) / 1.8)) /* 3,47 mm za měsíc (Yaemsiri a kol. 2010) */,
      posun = 38 * hl(sat((tf - 0.9) / 2)); /* 3,8 cm za rok (NASA, laserové měření) */
    /* nehet za rok: narostl by o čtyři centimetry */
    if (rust > 0.3) {
      const w = NEHET.sir * mm,
        kx = -oy,
        ky = ox,
        L = rust * mm + 6 * mm,
        p = (s, l) => [X + kx * s * w * 0.5 + ox * (l - 6 * mm), Y + ky * s * w * 0.5 + oy * (l - 6 * mm)],
        gr = g.createLinearGradient(...p(-1, 0), ...p(1, 0));
      gr.addColorStop(0, 'rgba(236,214,200,0.96)');
      gr.addColorStop(0.35, 'rgba(255,246,238,0.96)');
      gr.addColorStop(1, 'rgba(214,186,170,0.96)');
      g.fillStyle = gr;
      g.shadowColor = 'rgba(0,10,30,0.45)';
      g.shadowBlur = 14;
      g.shadowOffsetX = 5;
      g.beginPath();
      g.moveTo(...p(-1, 0));
      g.lineTo(...p(-0.98, L - w * 0.32));
      g.quadraticCurveTo(...p(-0.9, L), ...p(0, L + w * 0.06));
      g.quadraticCurveTo(...p(0.9, L), ...p(0.98, L - w * 0.32));
      g.lineTo(...p(1, 0));
      g.closePath();
      g.fill();
      g.shadowColor = 'transparent';
      g.shadowBlur = g.shadowOffsetX = 0;
      g.strokeStyle = 'rgba(255,255,255,0.55)';
      g.lineWidth = w * 0.09;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(...p(-0.42, 3 * mm));
      g.lineTo(...p(-0.42, L - w * 0.5));
      g.stroke();
    }
    g.drawImage(im, x0, y0, M, (M * im.height) / im.width);
    /* pravítko: centimetry ve skutečném poměru k prstu */
    const px = X - 15 * mm,
      sir = Math.min(13 * mm, 62),
      a = hl(sat(tf / 0.7));
    g.fillStyle = `rgba(250,244,226,${0.94 * a})`;
    g.shadowColor = 'rgba(0,10,30,0.4)';
    g.shadowBlur = 12;
    g.beginPath();
    g.roundRect(px - sir, Y - 48 * mm, sir, 52 * mm, 5);
    g.fill();
    g.shadowBlur = 0;
    g.shadowColor = 'transparent';
    g.strokeStyle = `rgba(60,46,30,${0.9 * a})`;
    for (let i = 0; i <= 46; i++) {
      const y = Y - i * mm,
        d = i % 10 === 0 ? 0.42 : i % 5 === 0 ? 0.3 : 0.18;
      g.lineWidth = i % 10 ? 1 : 1.7;
      g.beginPath();
      g.moveTo(px, y);
      g.lineTo(px - sir * d, y);
      g.stroke();
      if (i % 10 === 0)
        D.napis(String(i / 10), px - sir * 0.7, y, Math.max(12, sir * 0.27), {
          zar: 'center',
          a,
          barva: '#3c2e1e',
          stin: 0,
        });
    }
    /* Měsíc se za rok posune o 3,8 cm */
    const yM = Y - posun * mm,
      rM = D.tel ? 24 : 36,
      xM = px - sir - rM - (D.tel ? 6 : 14);
    g.strokeStyle = `rgba(255,240,206,${0.9 * a})`;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(xM + rM, yM);
    g.lineTo(px, yM);
    g.stroke();
    g.globalAlpha = a;
    D.K.kruh(xM, yM, rM * 1.02, 'rgba(14,22,40,0.92)');
    g.globalAlpha = 1;
    mesic(xM, yM, rM, a);
    const xT = xM - rM - 14;
    if (D.tel) {
      D.titul('Měsíc: 3,8 cm za rok', D.W / 2, D.T + 22, 21, { zar: 'center', a: hl(sat((tf - 1.6) / 0.7)) });
      D.titul('nehet: asi 4 cm za rok', D.W / 2, D.T + 48, 21, {
        zar: 'center',
        a: hl(sat((tf - 5) / 0.7)),
        barva: '#ffe6d2',
      });
    } else {
      const c = hl(sat((tf - 1.6) / 0.7)),
        b = hl(sat((tf - 5) / 0.7));
      D.titul('Měsíc', xT, yM - 16, 34, { zar: 'right', a: c });
      D.napis('3,8 cm za rok', xT, yM + 16, v, { zar: 'right', a: c });
      D.titul('nehet', X + 62, Y - 40 * mm - 6, 34, { a: b });
      D.napis('asi 4 cm za rok', X + 62, Y - 40 * mm + 26, v, { a: b });
    }
    D.vineta(0.3);
  }
  function koral(t, tf) {
    const g = D.g,
      im = obr('p15_koral'),
      v = D.tel ? 14 : 18;
    D.vrstva('p15more', 0.05, (x) => {
      D.spad(x, [
        [0, '#0d3a4e'],
        [0.5, '#072334'],
        [1, '#020a12'],
      ]);
    });
    D.paprsky(D.W * 0.3, -40, 7, D.H * 1.2, '150,220,235', 0.1, t);
    if (!im) return;
    const M = (D.tel ? D.W * 0.94 : Math.min(D.W * 0.6, (D.B - D.T) * 1.38)) * (1 + 0.006 * Math.min(tf, 14)),
      H = (M * im.height) / im.width,
      x0 = (D.tel ? D.W * 0.5 : D.W * 0.4) - M / 2 + D.px(0.25),
      y0 = (D.tel ? D.H * 0.42 : (D.T + D.B) / 2 + 22) - H / 2 + D.py(0.25);
    /* proužky: světlo přejíždí od špičky ke kalichu, tak jak korál rostl */
    const c = platno(Math.round(M), Math.round(H)),
      q = c.getContext('2d'),
      u = sat((tf - 2) / 5.6),
      a0 = Math.PI * 1.04,
      a1 = Math.PI * 1.98,
      sx = M * 0.45,
      sy = H * 0.98;
    q.clearRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'source-over';
    q.drawImage(im, 0, 0, c.width, c.height);
    if (u > 0) {
      q.globalCompositeOperation = 'source-atop';
      const n = 132,
        r = rng(400);
      for (let i = 0; i <= n * u; i++) {
        const f = mix(a0, a1, i / n) + (r() - 0.5) * 0.006,
          b = mix(0.2, 0.95, Math.exp(-(n * u - i) / 7)) * (u >= 1 ? 0.45 : 1);
        q.strokeStyle = `rgba(150,240,255,${b.toFixed(3)})`;
        q.lineWidth = 1.2;
        q.beginPath();
        q.moveTo(sx + Math.cos(f) * M * 0.16, sy + Math.sin(f) * M * 0.16);
        q.lineTo(sx + Math.cos(f) * M * 0.75, sy + Math.sin(f) * M * 0.75);
        q.stroke();
      }
    }
    D.svit(x0 + M * 0.5, y0 + H * 0.5, M * 0.62, '90,190,214', 0.22);
    g.shadowColor = 'rgba(0,6,12,0.7)';
    g.shadowBlur = 34;
    g.shadowOffsetY = 16;
    g.drawImage(c, x0, y0, M, H);
    g.shadowColor = 'transparent';
    g.shadowBlur = g.shadowOffsetY = 0;
    D.zastavka('skoro před 400 miliony let', 'Zkamenělý korál', tf - 0.4);
    const X = D.tel ? D.W * 0.5 : D.W * 0.83,
      Y = D.tel ? D.H * 0.64 : D.H * 0.4,
      p = hl(sat((tf - 2.2) / 0.7));
    D.napis('jeden jemný proužek', X, Y - v * 0.75, v * 1.05, { zar: 'center', a: p, barva: '#bff2ff' });
    D.napis('= jeden den', X, Y + v * 0.75, v * 1.05, { zar: 'center', a: p, barva: '#bff2ff' });
    const b = hl(sat((tf - 7.5) / 0.7));
    D.titul('asi 400', X, Y + (D.tel ? 50 : 92), D.tel ? 42 : 72, { zar: 'center', a: b });
    D.napis('dní v roce', X, Y + (D.tel ? 82 : 142), v * 1.1, { zar: 'center', a: b });
    D.vineta(0.45);
  }
  let pl = null;
  const platno = (w, h) => {
    pl = pl || document.createElement('canvas');
    if (pl.width !== w || pl.height !== h) ((pl.width = w), (pl.height = h));
    return pl;
  };
  return {
    draw(t, f, tf) {
      if (f === 'dalka') return dalka(t, tf);
      if (f === 'slapy') return slapy(t, tf);
      if (f === 'nehty') return nehty(t, tf);
      if (f === 'koral') return koral(t, tf);
      okno(t, tf, 0.02 * hl(sat(tf / 8)));
      D.vineta(0.32);
      if (f === 'rano') D.zastavka('28. května', 'Jarní ráno', tf - 0.5);
    },
    stitek: (f) =>
      ({
        dalka: 'skutečný poměr',
        slapy: 'ilustrace, slapy zveličené',
        nehty: 'skutečné měřítko',
        koral: 'skutečná zkamenělina',
      })[f] || 'skutečná krajina',
  };
}
