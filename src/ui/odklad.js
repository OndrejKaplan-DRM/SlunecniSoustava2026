// Soustava 200 – okna, která se sama odklidí (3.0, Ondřej 17. 12.: „okna se po čase sama pomalu zasunou do boku a zbude po nich
// záložka, ať nepřekážejí ve výhledu“). Okno, se kterým chvíli nikdo nepracuje, odjede k bližšímu okraji obrazovky; zůstane
// po něm úzká záložka s ikonou. Klik (ťuknutí) na záložku okno vrátí. Okno zůstane, dokud je nad ním myš nebo v něm psací pole.
// Posun je vlastnost CSS `translate` (nepere se s `transform`, kterým se okna centrují). Vypnout: localStorage s200odklad = "0".
export function createOdklad(S) {
  const OKNA = [
    { sel: '#landfacts', ikona: '🛸', jm: 'Co je tu jinak', po: 7000 },
    { sel: '#surf', ikona: '🔭', jm: 'Pohled z povrchu', po: 9000 },
    { sel: '#surfp', ikona: '📝', jm: 'Zajímavosti', po: 12000 },
    { sel: '#card', ikona: 'ℹ️', jm: 'Karta tělesa', po: 9000 },
    { sel: '#mission', ikona: '🎯', jm: 'Hádanka', po: 9000 },
  ];
  let vyp = false;
  try {
    vyp = localStorage.getItem('s200odklad') === '0';
  } catch (e) {}
  /* automatické zkoušky (Playwright) klikají do oken i po delší pauze – tam je odklad vypnutý, zapne ho S200.odklad.vypnout(false) */
  if (navigator.webdriver) vyp = true;
  const st = document.createElement('style');
  st.textContent = `.odk{transition:translate .7s ease, opacity .7s ease}.odk.zas{opacity:0;pointer-events:none}
.zal{position:fixed;z-index:70;display:none;padding:9px 5px;background:rgba(12,18,32,.84);color:#e3ebff;border:1px solid rgba(140,170,255,.35);
font:600 12px/1.15 system-ui,sans-serif;cursor:pointer;writing-mode:vertical-rl;user-select:none;backdrop-filter:blur(4px);box-shadow:0 2px 10px #0007}
.zal.l{left:0;border-left:none;border-radius:0 9px 9px 0}.zal.r{right:0;border-right:none;border-radius:9px 0 0 9px}.zal.on{display:block}
.zal:hover{background:rgba(30,44,76,.92)}body.cine .zal{display:none!important}`;
  document.head.appendChild(st);
  const viditelne = (el) => {
    /* offsetParent je u oken s position: fixed vždy null – proto styl a obdélníky */
    if (!el || !el.isConnected || !el.childElementCount || !el.getClientRects().length) return false;
    const c = getComputedStyle(el);
    return c.display !== 'none' && c.visibility !== 'hidden';
  };
  const stav = OKNA.map((o) => ({
    ...o,
    el: null,
    zal: null,
    t: performance.now(),
    byl: false,
    zas: false,
    nad: false,
  }));
  function zasun(s) {
    const r = s.el.getBoundingClientRect(),
      vlevo = r.left + r.width / 2 < innerWidth / 2,
      dx = vlevo ? -(r.right + 14) : innerWidth - r.left + 14;
    s.el.classList.add('odk', 'zas');
    s.el.style.translate = `${Math.round(dx)}px 0`;
    s.zal.className = 'zal on ' + (vlevo ? 'l' : 'r');
    s.zal.style.top = Math.max(64, Math.min(innerHeight - 150, r.top)) + 'px';
    s.zas = true;
  }
  function vysun(s) {
    if (!s.el) return;
    s.el.classList.add('odk');
    s.el.classList.remove('zas');
    s.el.style.translate = '';
    if (s.zal) s.zal.classList.remove('on');
    s.zas = false;
    s.t = performance.now();
  }
  for (const s of stav) {
    s.zal = document.createElement('div');
    s.zal.className = 'zal';
    s.zal.textContent = s.ikona + ' ' + s.jm;
    s.zal.title = 'Vrátit okno: ' + s.jm;
    s.zal.addEventListener('click', () => vysun(s));
    document.body.appendChild(s.zal);
  }
  function napoj(s) {
    const el = document.querySelector(s.sel);
    if (!el || el === s.el) return;
    s.el = el;
    const ziv = () => (s.t = performance.now());
    el.addEventListener('pointerenter', () => ((s.nad = true), ziv()));
    el.addEventListener('pointerleave', () => ((s.nad = false), ziv()));
    el.addEventListener('pointerdown', ziv);
    el.addEventListener('wheel', ziv, { passive: true });
    el.addEventListener('keydown', ziv);
    /* nový obsah okna (jiné těleso, nové zajímavosti) = okno se ukáže a odpočítává znovu */
    new MutationObserver(() => {
      ziv();
      if (s.zas) vysun(s);
    }).observe(el, { childList: true });
  }
  setInterval(() => {
    if (vyp) return;
    const t = performance.now(),
      kino = document.body.classList.contains('cine') || (S.tut && S.tut.running && S.tut.running());
    for (const s of stav) {
      napoj(s);
      if (!s.el) continue;
      const vid = viditelne(s.el);
      if (!vid) {
        if (s.zas) vysun(s);
        s.byl = false;
        continue;
      }
      if (!s.byl) {
        s.byl = true;
        s.t = t;
      }
      const pise =
        s.el.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
      if (!s.zas && !s.nad && !pise && !kino && t - s.t > s.po) zasun(s);
    }
    /* záložky na stejné straně pod sebe, ať se nepřekrývají */
    for (const strana of ['l', 'r']) {
      let y = 0;
      stav
        .filter((s) => s.zas && s.zal.classList.contains(strana))
        .sort((a, b) => parseFloat(a.zal.style.top) - parseFloat(b.zal.style.top))
        .forEach((s) => {
          const top = Math.max(parseFloat(s.zal.style.top) || 64, y);
          s.zal.style.top = top + 'px';
          y = top + s.zal.offsetHeight + 6;
        });
    }
  }, 500);
  return {
    vypnout(v) {
      vyp = !!v;
      try {
        localStorage.setItem('s200odklad', vyp ? '0' : '1');
      } catch (e) {}
      if (vyp) stav.forEach(vysun);
    },
    vse: () => stav.forEach(vysun),
  };
}
