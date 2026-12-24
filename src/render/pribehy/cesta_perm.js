// Soustava 200 – P15 (3.2): konec permu, „Na Vánoce přijde největší vymírání“ (akce rod:krize_perm, rod:krize_nora). Totéž mořské dno
// živé a po vymření, vykreslené z téže kamery (tools/ilustrace/perm.py), takže se mění před očima; kdo přežil, zůstane svítit
// (místa v data/perm.json). Potom nora, ve které vymírání přečkal předek savců (tools/ilustrace/nora.py). Všechno je ilustrace.
import MISTA from '../../data/perm.json';
import { hl, sat, mix } from './bunka_kresba.js';

const KAZI = 2.7 /* „V moři vymřou“: voda se začne kazit */,
  PET = 4.3; /* „čtyři druhy z pěti“ */

export function krizePerm(D, t) {
  const { W, H, g } = D,
    v = D.tel ? '_v' : '',
    zv = 1.0 + 0.045 * hl(sat(t / 12)),
    z = hl(sat((t - KAZI) / 2.6)),
    q = D.deska('p15_perm_zive' + v, 0.3, 0.5, 0.3, zv);
  if (!q)
    D.vrstva('prm0', 0.08, (x) =>
      D.spad(x, [
        [0, '#2f8f94'],
        [0.5, '#0d4450'],
        [1, '#030e18'],
      ])
    );
  if (z > 0) D.deska('p15_perm_mrtve' + v, 0.3, 0.5, 0.3, zv, z);
  D.paprsky(
    W * 0.45 + D.px(0.2),
    -20,
    9,
    H * 0.8,
    z > 0.5 ? '255,150,100' : '200,255,244',
    0.24 * Math.abs(1 - 2 * z) * (1 - 0.55 * z),
    t,
    0.7,
    W * 0.16
  );
  /* odumřelé kousky klesají ke dnu */
  D.smeti(66, 90, t, {
    barva: z > 0.4 ? '236,176,140' : '206,250,244',
    a: 0.3 + 0.25 * z,
    r0: 0.9,
    r1: 3.2,
    vy: 3 + 15 * z,
    vx: -3,
    y1: H * 0.93,
  });
  if (q)
    for (const [i, [u, w, h]] of MISTA[D.tel ? 'v' : 's'].entries())
      D.svit(
        q.x(u),
        q.y(w),
        Math.max(D.tel ? 44 : 60, h * H * 0.95),
        '255,206,130',
        (0.24 + 0.05 * Math.sin(t * 2.2 + i * 1.7)) * hl(sat((t - PET - 0.5 - i * 0.18) / 0.8))
      );
  const y0 = H * (D.tel ? 0.6 : 0.565),
    B = [];
  for (let x = -20; x <= W + 20; x += 24)
    B.push([x, y0 + Math.sin(x * 0.006 + 2) * H * 0.018 + Math.sin(x * 0.017 + t * 0.4) * 3]);
  D.nit(B, -t, { do_: hl(sat((t - 0.3) / 2)), sila: 1.05 });
  g.globalAlpha = 1;
  D.vineta(0.42);
  const dal = D.zastavka('25. prosince', 'Největší vymírání', t),
    vel = D.tel ? 24 : Math.max(28, Math.min(44, W * 0.0245));
  /* na počítači hned pod názvem zastávky, na telefonu uprostřed volné vody */
  D.titul(
    'vymřely asi 4 druhy z 5',
    D.tel ? W * 0.5 : Math.max(28, W * 0.042) - 1,
    D.tel ? H * 0.292 : dal + vel * 0.85,
    vel,
    {
      zar: D.tel ? 'center' : 'left',
      a: sat((t - PET) / 0.7),
      barva: '#ffd9b8',
    }
  );
}

/* „Přežije i tvůj předek.“ */
export function krizeNora(D, t) {
  const { W, H } = D,
    q = D.deska('p15_nora', 0.35, 0.5, 0.52, mix(1.02, 1.1, hl(sat(t / 9))));
  if (!q)
    D.vrstva('nor0', 0.08, (x) =>
      D.spad(x, [
        [0, '#120807'],
        [0.5, '#4a1c0c'],
        [1, '#070304'],
      ])
    );
  if (q) {
    /* popel venku, rudé světlo dýchá */
    D.svit(q.x(0.52), q.y(0.47), q.m * 0.2, '255,120,50', 0.16 + 0.05 * Math.sin(t * 1.4) + 0.03 * Math.sin(t * 4.3));
    D.smeti(23, 34, t, {
      barva: '255,190,140',
      a: 0.42,
      r0: 0.6,
      r1: 2,
      vy: 13,
      vx: -9,
      kyv: 14,
      y0: q.y(0.34),
      y1: q.y(0.62),
    });
    const s = [q.x(0.4), q.y(0.535)];
    D.nit(
      D.krivka([
        [-30, s[1] + H * 0.075],
        [q.x(0.14), s[1] + H * 0.045],
        s,
        [q.x(0.56), q.y(0.53)],
        [q.x(0.62), q.y(0.5)],
        [q.x(0.6), q.y(0.42)],
      ]),
      -t,
      { do_: hl(sat((t - 0.1) / 1.8)), sila: 0.9 }
    );
    D.svit(s[0], s[1], q.m * 0.05, '156,242,200', 0.55 * sat((t - 0.7) / 0.6));
    D.napis('tvůj předek', q.x(0.4), q.y(0.655), D.tel ? 17 : 20, { zar: 'center', a: sat((t - 1.1) / 0.7) });
  }
  D.vineta(0.4);
  D.zastavka('25. prosince', 'Největší vymírání', 99);
}
