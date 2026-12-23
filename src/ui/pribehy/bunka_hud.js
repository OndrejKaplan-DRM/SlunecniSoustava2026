// Soustava 200 – přístroje příběhu P15 Buňka, která nikdy neumřela (3.1): tip „jak stará je ta buňka“ s odpovědí na konci
// (F-SLU-06) a hodiny délky dne (F-ZEM-04) ve stylu hodin z P01: kolik hodin měl den v dané době – asi 5 h hned po vzniku
// Měsíce (Canup a Asphaug 2001), asi 19 h mezi 2 a 1 miliardou let (Mitchell a Kirscher 2023), dnes 24 h. Kalendář vesmíru,
// nit rodokmenu a štítek „ilustrace“ jsou společné s V1 (slza_hud.js).
import { h } from '../dom.js';
import { createOtazka, createOdpoved } from './tip.js';
const TIPY = ['pár týdnů', 'tolik co já', 'tolik co Země', 'tolik co život'];
const OTAZKA = 'Jak stará je ta buňka?',
  /* dvě správné odpovědi naráz: [volba, čeho se týká] */
  SPRAVNE = [
    [0, 'buňka sama'],
    [3, 'nit buněk'],
  ];
const CSS = `
#bk-tt { left: calc(6vw + 18px); bottom: calc(9vh + 96px); font-size: 15px; opacity: 0; padding: 3px 11px 4px; border-radius: 11px; background: rgba(4, 8, 18, 0.5); } #bk-tt.on { opacity: 0.9; }
/* na počítači je tip v dolním pruhu kina, ať nezakrývá obraz ani popisky */
body:not(.mob) #bk-tt { left: 6vw; bottom: calc(4.5vh - 12px); padding: 0; background: none; font-size: 14px; } body:not(.mob) #bk-tt.on { opacity: 0.72; }
#bk-den { right: max(26px, 2.4vw); top: calc(9vh + 56px); /* vlevo nahoře je titulek obrazu */ display: flex; align-items: center; gap: 12px; padding: 8px 14px 9px 10px; border-radius: 14px; background: rgba(4, 10, 18, 0.5); }
#bk-den i { width: 42px; height: 42px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(255,255,255,0.35) inset; }
#bk-den .l { display: block; font-size: 12.5px; letter-spacing: 0.04em; opacity: 0.8; }
#bk-den .h { display: block; font-size: clamp(22px, 2.4vw, 34px); line-height: 1.08; font-weight: 600; white-space: nowrap; }
#bk-den .t { display: block; font-size: 12.5px; opacity: 0.7; }
body.mob #bk-den { transform: scale(0.85); transform-origin: right top; top: calc(9vh + 132px); right: 14px; }
body.mob #bk-tt.on { animation: bk-pryc 0.6s ease 7s forwards; } @keyframes bk-pryc { to { opacity: 0; } }
 /* titulky na světlé kůži */
`;
const el = (id, obsah) => {
  const e = h('div', { id, class: 'pb' }, obsah);
  document.body.appendChild(e);
  return e;
};
const hodinText = (h) => {
  const n = Math.round(h);
  return `${n} ${n === 1 ? 'hodina' : n < 5 ? 'hodiny' : 'hodin'}`;
};

export function createBunkaHud() {
  if (!document.getElementById('bk-css')) {
    const st = document.createElement('style');
    st.id = 'bk-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const tip = createOtazka('bk-tip', OTAZKA, TIPY),
    odp = createOdpoved('bk-od'),
    tt = el('bk-tt'),
    den = el('bk-den', [
      h('i'),
      h(
        'span',
        null,
        h('span', { class: 'l' }, 'délka dne'),
        h('span', { class: 'h' }),
        h('span', { class: 't' }, 'dnes 24 hodin')
      ),
    ]);
  const H = { tip: -1, hodin: 24 };
  let ceka = null,
    jizda = null;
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
  H.tipPtej = (ms = 22000) => {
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
  /* odpověď (scénář: „tip posluchače zůstane vidět; rozsvítí se pár týdnů i tolik co život“): po stranách dělící se buňky */
  H.tipVysledek = () => {
    if (ceka) ceka.hotovo(-1);
    tt.classList.remove('on');
    odp.ukaz(
      SPRAVNE.map(([k, popis]) => [popis, TIPY[k], H.tip === k]),
      H.tip >= 0 && !SPRAVNE.some(([k]) => k === H.tip) ? TIPY[H.tip] : ''
    );
  };
  H.tipZavri = () => {
    if (ceka) ceka.hotovo(-1);
    odp.zavri();
    [tip, tt].forEach((x) => x.classList.remove('on'));
  };
  /* hodiny délky dne: kotouč ukazuje, jakou část dnešních 24 hodin den měl */
  const kresliDen = (h) => {
    H.hodin = h;
    den.querySelector('.h').textContent = hodinText(h);
    const p = Math.max(0, Math.min(100, (h / 24) * 100));
    den.querySelector('i').style.background = `conic-gradient(#ffd98a 0 ${p}%, rgba(255,255,255,0.12) ${p}% 100%)`;
  };
  H.den = (h, za = 0, od) => {
    den.classList.add('on');
    if (!za) return void ((jizda = null), kresliDen(h));
    jizda = { a: od === undefined ? H.hodin : od, b: h, t0: performance.now(), za };
  };
  H.denVypni = () => {
    jizda = null;
    den.classList.remove('on');
  };
  H.krok = (now) => {
    if (!jizda) return;
    const u = Math.min(1, (now - jizda.t0) / jizda.za),
      e = u * u * (3 - 2 * u);
    kresliDen(jizda.a + (jizda.b - jizda.a) * e);
    if (u >= 1) jizda = null;
  };
  H.novy = () => {
    H.tip = -1;
  };
  H.cisto = () => {
    H.tipZavri();
    H.denVypni();
  };
  kresliDen(24);
  return H;
}
