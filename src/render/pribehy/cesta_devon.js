// Soustava 200 – P15 (3.2): „Dvacátého prvního prosince: ryba s nohama“ (akce rod:ryba). Zarostlá mělčina devonské řeky a v ní zvíře
// podle Acanthostegy: osm prstů na přední noze, ocas s ploutví. Obraz je z Cycles (tools/ilustrace/devon.py), předloha těla je sken
// velemloka; hýbou se v něm jen dva výřezy – ocas a hrdlo, kterým dýchá. Barvu nikdo nezná, všechno je ilustrace.
import { hl, sat } from './bunka_kresba.js';

export function ryba(D, t) {
  const { W, H } = D,
    v = D.tel ? '_v' : '',
    q = D.deska('p15_devon' + v, 0.3, 0.5, 0.22, 1.03 + 0.06 * hl(sat(t / 14)));
  if (q) {
    /* na telefonu je ryba malá a stojí: hýbe se jen voda, světlo a nit */
    if (!D.tel) {
      D.pohyb('p15_devon_ocas', q, t, 3.6);
      D.pohyb('p15_devon_hlava', q, t, 2.9);
    }
  } else
    D.vrstva('dev0', 0.08, (x) =>
      D.spad(x, [
        [0, '#4f8f5c'],
        [0.4, '#1d5a45'],
        [1, '#07160f'],
      ])
    );
  D.paprsky(W * 0.66 + D.px(0.2), -24, 11, H * 0.8, '226,255,190', 0.26, t, 0.7, W * 0.15);
  if (!q) return D.zastavka('21. prosince', 'Ryba s nohama', t);
  /* nit: od ocasu tělem k srdci a dál po kmeni; oko a prsty nechá volné */
  const M = D.tel
      ? [
          [1.04, 0.525],
          [0.88, 0.531],
          [0.72, 0.526],
          [0.513, 0.529],
          [0.338, 0.562],
          [0.118, 0.59],
          [-0.04, 0.6],
        ]
      : [
          [1.03, 0.33],
          [0.84, 0.355],
          [0.64, 0.405],
          [0.445, 0.425],
          [0.36, 0.475],
          [0.2, 0.52],
          [-0.03, 0.535],
        ],
    P = M.map(([a, b]) => [q.x(a), q.y(b)]),
    s = P[3];
  D.nit(D.krivka(P), t, { do_: hl(sat(t / 1.6)), sila: 0.9 });
  D.svit(s[0], s[1], (30 + 5 * Math.sin(t * 5.4)) * (D.tel ? 0.8 : 1), '190,255,220', 0.7 * sat((t - 0.8) / 0.6));
  D.smeti(11, 52, t, { barva: '226,255,190', a: 0.4, r0: 1, r1: 3.4, y0: D.T, y1: H * 0.88, vx: 6, vy: 2 });
  D.vineta(0.42);
  D.zastavka('21. prosince', 'Ryba s nohama', t);
  /* na slova „nohy s prsty“ */
  const [nx, ny, tx, ty] = D.tel ? [0.612, 0.58, 0.592, 0.715] : [0.487, 0.508, 0.53, 0.64];
  D.stitek('noha s osmi prsty', q.x(nx), q.y(ny), q.x(tx), q.y(ty), sat((t - 3.7) / 0.7), D.tel ? 15 : 17);
}
