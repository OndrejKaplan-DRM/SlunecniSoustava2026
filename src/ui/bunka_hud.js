// Soustava 200 – přístroje příběhu P15 Buňka, která nikdy neumřela (3.1): tip „jak stará je ta buňka“ s odpovědí na konci
// (F-SLU-06) a hodiny délky dne (F-ZEM-04) ve stylu hodin z P01: kolik hodin měl den v dané době – asi 5 h hned po vzniku
// Měsíce (Canup a Asphaug 2001), asi 19 h mezi 2 a 1 miliardou let (Mitchell a Kirscher 2023), dnes 24 h. Kalendář vesmíru,
// nit rodokmenu a štítek „ilustrace“ jsou společné s V1 (slza_hud.js).
const TIPY = ['pár týdnů', 'tolik co já', 'tolik co Země', 'tolik co život'];
const CSS = `
#bk-tip { left: 50%; bottom: calc(9vh + 92px); transform: translateX(-50%); text-align: center; max-width: 94vw; }
#bk-tip.on { pointer-events: auto; } #bk-tip .ot { display: inline-block; font-size: 19px; font-weight: 600; margin-bottom: 10px; padding: 4px 14px 5px; border-radius: 12px; background: rgba(4, 10, 18, 0.55); }
#bk-tip .od { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
#bk-tip button { min-width: 140px; padding: 12px 16px 13px; border-radius: 16px; border: 1px solid rgba(200, 255, 225, 0.55); background: rgba(6, 18, 14, 0.66); color: #effff6; font-size: 17px; font-weight: 600; transition: background 0.2s, transform 0.2s; }
#bk-tip button:hover, #bk-tip button:focus-visible { background: rgba(50, 150, 110, 0.85); transform: translateY(-2px); outline: none; }
#bk-tip.vybrano button { opacity: 0.25; pointer-events: none; } #bk-tip.vybrano button.ja { opacity: 1; background: rgba(60, 160, 120, 0.95); }
#bk-tt { left: calc(6vw + 18px); bottom: calc(9vh + 96px); font-size: 15px; opacity: 0; padding: 3px 11px 4px; border-radius: 11px; background: rgba(4, 8, 18, 0.5); } #bk-tt.on { opacity: 0.9; }
#bk-vys { left: 50%; top: calc(9vh + 70px); transform: translateX(-50%); width: min(560px, 92vw); padding: 14px 18px; border-radius: 16px; background: rgba(6, 10, 20, 0.66); }
#bk-vys .r { display: flex; justify-content: space-between; gap: 18px; padding: 6px 0; font-size: 17px; border-bottom: 1px solid rgba(255,255,255,0.1); }
#bk-vys .r:last-child { border: 0; } #bk-vys .r b { font-weight: 650; text-align: right; } #bk-vys .r.sk b { color: #b8f5d2; }
#bk-vys .r.ja span { opacity: 0.75; font-style: italic; }
#bk-den { left: max(26px, 2.4vw); top: calc(9vh + 18px); display: flex; align-items: center; gap: 12px; padding: 8px 14px 9px 10px; border-radius: 14px; background: rgba(4, 10, 18, 0.5); }
#bk-den i { width: 42px; height: 42px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(255,255,255,0.35) inset; }
#bk-den .l { display: block; font-size: 12.5px; letter-spacing: 0.04em; opacity: 0.8; }
#bk-den .h { display: block; font-size: clamp(22px, 2.4vw, 34px); line-height: 1.08; font-weight: 600; white-space: nowrap; }
#bk-den .t { display: block; font-size: 12.5px; opacity: 0.7; }
body.mob #bk-den { transform: scale(0.85); transform-origin: left top; }
`;
const el = (id, html) => {
  const e = document.createElement('div');
  e.id = id;
  e.className = 'pb';
  if (html) e.innerHTML = html;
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
  const tip = el(
      'bk-tip',
      `<div class="ot">Jak stará je ta buňka?</div><div class="od">${TIPY.map((t, k) => `<button data-k="${k}">${t}</button>`).join('')}</div>`
    ),
    tt = el('bk-tt'),
    vys = el('bk-vys'),
    den = el('bk-den', '<i></i><span><span class="l">délka dne</span><span class="h"></span><span class="t">dnes 24 hodin</span></span>');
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
  /* odpověď: správně jsou dvě odpovědi naráz – pár týdnů a tolik co život */
  H.tipVysledek = () => {
    tt.classList.remove('on');
    const k = H.tip,
      r = (a, b, c) => `<div class="r${c}"><span>${a}</span><b>${b}</b></div>`;
    vys.innerHTML =
      (k >= 0 ? r('tvůj tip', TIPY[k], ' ja') : '') +
      r('buňka sama', 'pár týdnů', ' sk') +
      r('nit buněk, ze které je', 'přes 4 miliardy let', ' sk') +
      r('Země', '4,5 miliardy let', '');
    vys.classList.add('on');
  };
  H.tipZavri = () => {
    if (ceka) ceka.hotovo(-1);
    [tip, tt, vys].forEach((x) => x.classList.remove('on'));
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
