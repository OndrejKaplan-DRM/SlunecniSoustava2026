// Soustava 200 – přístroje příběhu P17 Elektron není kulička (3.2): tip „co by bylo na snímku elektronu“ se čtyřmi obrázky a odpověď
// v kapitole Zeptej se atomu (F-SLU-06), tlačítko filtru H-alfa u Slunce (F-SER-05). Prvky mají třídu .pb (v příběhu jsou vidět
// jen ony). Vzhled otázky a odpovědi je společný pro všechny díly (tip.js).
import { h } from '../dom.js';
import { createOtazka, createOdpoved } from './tip.js';

const TIPY = ['kulička na dráze', 'rozmazaný kroužek', 'tečka, pokaždé jinde', 'nic'];
const OTAZKA = 'Co by bylo na snímku elektronu v atomu?',
  SPRAVNE = 2;
const CSS = `
#el-tt { left: 6vw; bottom: calc(4.5vh - 12px); font-size: 14px; opacity: 0; } #el-tt.on { opacity: 0.72; }
body.mob #el-tt { left: calc(6vw + 4px); bottom: calc(9vh + 96px); font-size: 13px; padding: 3px 11px 4px; border-radius: 11px; background: rgba(4, 8, 18, 0.5); } body.mob #el-tt.on { opacity: 0.9; animation: el-pryc 0.6s ease 7s forwards; } @keyframes el-pryc { to { opacity: 0; } }
/* nad místem, kam titulky uhnou, když je vidět ovládání */
#el-ha { left: 0; right: 0; margin: 0 auto; width: fit-content; bottom: calc(9vh + 74px); }
#el-ha.on { pointer-events: auto; }
#el-ha button { display: flex; align-items: center; gap: 12px; padding: 13px 26px 14px 20px; border-radius: 99px; border: 1px solid rgba(255, 190, 170, 0.65); background: rgba(60, 10, 8, 0.62); color: #fff3ec; font-size: clamp(16px, 1.3vw, 22px); font-weight: 650; transition: background 0.25s, transform 0.2s; }
#el-ha button:hover, #el-ha button:focus-visible { background: rgba(150, 26, 16, 0.85); transform: translateY(-2px); outline: none; }
#el-ha i { width: 1.3em; height: 1.3em; border-radius: 50%; background: radial-gradient(circle at 40% 36%, #ff9a84, #d21c10 58%, #7a0a06); box-shadow: 0 0 16px rgba(255, 70, 40, 0.75); }
#el-ha.on button { animation: el-dych 2.4s ease-in-out infinite; } @keyframes el-dych { 50% { box-shadow: 0 0 34px rgba(255, 80, 50, 0.6); } }
#el-ha.hotovo button { animation: none; background: rgba(150, 26, 16, 0.85); }
`;
/* čtyři malé snímky k volbám: jádro uprostřed, kolem něj odpověď; s = strana plátna v bodech */
const TAU = Math.PI * 2;
function zar(g, x, y, r, b, a = 1) {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, `rgba(${b},${a})`);
  q.addColorStop(0.4, `rgba(${b},${0.4 * a})`);
  q.addColorStop(1, `rgba(${b},0)`);
  g.fillStyle = q;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
const bod = (g, x, y, r, a = 1) => (
  zar(g, x, y, r * 4.2, '130,190,255', 0.8 * a),
  zar(g, x, y, r * 1.6, '255,255,255', a)
);
const jadro = (g, x, y, r) => (zar(g, x, y, r * 4, '255,110,60', 0.6), zar(g, x, y, r * 1.7, '255,226,200', 1));
const KRESBY = [
  (g, w, v) => {
    const [x, y, R] = [w / 2, v / 2, v * 0.33];
    g.strokeStyle = 'rgba(170,205,255,0.8)';
    g.lineWidth = v * 0.016;
    g.beginPath();
    g.ellipse(x, y, R * 1.45, R * 0.8, -0.3, 0, TAU);
    g.stroke();
    jadro(g, x, y, v * 0.04);
    bod(g, x + R * 1.18, y - R * 0.82, v * 0.045);
  },
  (g, w, v) => {
    const [x, y, R] = [w / 2, v / 2, v * 0.32];
    for (let i = 0; i < 16; i++) {
      g.strokeStyle = 'rgba(130,185,255,0.055)';
      g.lineWidth = v * (0.03 + i * 0.016);
      g.beginPath();
      g.arc(x, y, R, 0, TAU);
      g.stroke();
    }
    jadro(g, x, y, v * 0.04);
  },
  (g, w, v) => {
    /* tři snímky za sebou, na každém jedna tečka jinde */
    [
      [-0.42, -0.1, 0.62, 0.3],
      [0, 0, 0.36, 0.64],
      [0.42, 0.1, 0.42, 0.26],
    ].forEach(([dx, dy, u, t]) => {
      const a = v * 0.56,
        x0 = w / 2 + dx * v - a / 2,
        y0 = v / 2 + dy * v - a / 2;
      g.fillStyle = '#060b18';
      g.strokeStyle = 'rgba(210,225,255,0.6)';
      g.lineWidth = v * 0.012;
      g.beginPath();
      g.roundRect(x0, y0, a, a, v * 0.03);
      g.fill();
      g.stroke();
      jadro(g, x0 + a / 2, y0 + a / 2, v * 0.022);
      bod(g, x0 + u * a, y0 + t * a, v * 0.036);
    });
  },
  (g, w, v) => jadro(g, w / 2, v / 2, v * 0.04),
];

const el = (id, obsah) => {
  const e = h('div', { id, class: 'pb' }, obsah);
  document.body.appendChild(e);
  return e;
};

export function createElektronHud() {
  if (!document.getElementById('el-css')) {
    const st = document.createElement('style');
    st.id = 'el-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const tip = createOtazka('el-tip', OTAZKA, TIPY, KRESBY),
    odp = createOdpoved('el-od', 'nahore'),
    tt = el('el-tt'),
    tl = h(
      'button',
      { type: 'button', title: 'Filtr H-alfa propustí jen červenou vodíku' },
      h('i'),
      h('span', null, 'Zapnout filtr')
    ),
    ha = el('el-ha', tl);
  const H = { tip: -1 };
  let ceka = null;
  const slib = (ms, f) =>
    new Promise((ok) => {
      const t = setTimeout(() => ceka && ceka.hotovo(-1), ms);
      ceka = {
        hotovo(v) {
          clearTimeout(t);
          ceka = null;
          f(v);
          ok(v);
        },
      };
    });
  H.ceka = () => !!ceka;
  H.preskoc = () => ceka && ceka.hotovo(-1);
  H.tipPtej = (ms = 24000) => {
    H.tip = -1;
    tip.classList.remove('vybrano');
    tip.querySelectorAll('button').forEach((b) => b.classList.remove('ja'));
    tip.classList.add('on');
    return slib(ms, (k) => {
      if (k >= 0) {
        H.tip = k;
        tip.classList.add('vybrano');
        tip.querySelectorAll('button')[k].classList.add('ja');
        tt.textContent = 'tvůj tip: ' + TIPY[k];
        setTimeout(() => (tip.classList.remove('on'), tt.classList.add('on')), 900);
      } else tip.classList.remove('on');
    });
  };
  tip.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && ceka) ceka.hotovo(+b.dataset.k);
  });
  H.tipVysledek = () => {
    if (ceka) ceka.hotovo(-1);
    tt.classList.remove('on');
    odp.ukaz(
      [['na snímku by bylo', TIPY[SPRAVNE], H.tip === SPRAVNE]],
      H.tip >= 0 && H.tip !== SPRAVNE ? TIPY[H.tip] : ''
    );
  };
  H.odpovedPryc = () => odp.zavri();
  H.tipZavri = () => {
    if (ceka) ceka.hotovo(-1);
    odp.zavri();
    [tip, tt].forEach((x) => x.classList.remove('on'));
  };
  /* tlačítko filtru: slib se splní po stisku, nebo sám po ms milisekundách */
  tl.addEventListener('click', () => ceka && ceka.hotovo(1));
  H.filtr = (ms = 13000) => {
    ha.classList.remove('hotovo');
    tl.lastChild.textContent = 'Zapnout filtr H-alfa';
    ha.classList.add('on');
    return slib(ms, () => H.filtrZapnut());
  };
  H.filtrZapnut = () => {
    ha.classList.add('hotovo');
    tl.lastChild.textContent = 'Filtr H-alfa: 656 nm';
    setTimeout(() => ha.classList.remove('on'), 2600);
  };
  H.filtrPryc = () => ha.classList.remove('on', 'hotovo');
  H.stav = () => ({
    tip: H.tip,
    ptaSe: tip.classList.contains('on'),
    filtr: ha.classList.contains('on'),
  }); /* zkoušky */
  H.novy = () => {
    H.tip = -1;
  };
  H.cisto = () => {
    H.tipZavri();
    H.filtrPryc();
  };
  return H;
}
