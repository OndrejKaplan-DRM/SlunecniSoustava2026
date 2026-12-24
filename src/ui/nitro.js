// Soustava 200 – panel „Nitro Slunce“ (3.1, F-SLU-11): nástroje z příběhu Slunce nespěchá k volnému použití. Zvenku řez
// a zvuk, uvnitř hloubka (posuvník, kolečko, šipky), sklenice na váze a mikroskop. Údaje počítá src/core/slunce_nitro.js
// z Modelu S. Otevírá se z karty Slunce, ze Superkarty a z ☰; uvnitř Slunce zmizí zbytek rozhraní (bylo by k ničemu)
// a vrátí se tlačítkem Ven nebo klávesou Esc.
import { SUN } from '../core/sim.js';
import { nitro, vzorek } from '../core/slunce_nitro.js';
import { stupne } from './pribehy/pribeh_hud.js';

const CSS = `
#nb { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(var(--dk, 120px) + 12px); z-index: 59; display: none; max-width: 94vw; padding: 10px 14px 12px; border-radius: 18px; color: #fbf1de; font-size: 14.5px; background: rgba(24, 11, 4, 0.82); border: 1px solid rgba(255, 190, 90, 0.42); backdrop-filter: blur(8px); }
#nb.on { display: block; }
#nb .hl { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin: 0 2px 8px; } #nb .hl b { font-size: 16.5px; color: #ffdf9e; font-weight: 600; }
#nb [hidden] { display: none !important; } #nb .po i { font-style: normal; }
#nb button.x { width: 34px; height: 34px; padding: 0; border-radius: 50%; justify-content: center; font-size: 17px; line-height: 1; }
#nb .rd { display: flex; gap: 8px; flex-wrap: wrap; align-items: stretch; }
#nb button { font: inherit; color: inherit; cursor: pointer; border-radius: 13px; padding: 8px 14px; border: 1px solid rgba(255, 220, 160, 0.28); background: rgba(255, 214, 140, 0.09); display: inline-flex; align-items: center; gap: 8px; }
#nb button:hover { background: rgba(255, 190, 90, 0.26); } #nb button.on { background: #ffc35a; color: #2b1200; border-color: #ffc35a; } #nb button.hlv { background: rgba(255, 170, 60, 0.32); border-color: rgba(255, 200, 110, 0.75); } #nb button:disabled { opacity: 0.4; cursor: default; }
#nb svg { width: 21px; height: 21px; flex: none; }
#nb .uv { display: none; width: min(820px, 90vw); } #nb.uvnitr .uv { display: block; } #nb.uvnitr .vn, #nb.uvnitr .hl { display: none; }
body.nb-uvnitr #nb { bottom: 22px; } body.nb-uvnitr > *:not(#gl):not(.pb):not(svg.pb):not(#nb):not(#toast):not(script):not(style) { visibility: hidden !important; pointer-events: none !important; }
#nb .po { position: relative; padding: 4px 0 22px; } #nb .po span { position: absolute; top: 31px; font-size: 12px; opacity: 0.8; transform: translateX(-50%); white-space: nowrap; }
#nb input[type=range] { width: 100%; margin: 0; height: 26px; background: transparent; -webkit-appearance: none; appearance: none; cursor: pointer; }
#nb input[type=range]::-webkit-slider-runnable-track { height: 9px; border-radius: 5px; background: linear-gradient(90deg, #8f3208 0 28.7%, #df801c 28.7% 75%, #fff0c4 75%); }
#nb input[type=range]::-moz-range-track { height: 9px; border-radius: 5px; background: linear-gradient(90deg, #8f3208 0 28.7%, #df801c 28.7% 75%, #fff0c4 75%); }
#nb input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 24px; height: 24px; margin-top: -8px; border-radius: 50%; background: #fffaf0; border: 4px solid #7c2a08; }
#nb input[type=range]::-moz-range-thumb { width: 17px; height: 17px; border-radius: 50%; background: #fffaf0; border: 4px solid #7c2a08; }
#nb .ud { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px 16px; margin: 0 2px 11px; } #nb .ud b { display: block; font-size: 19px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; } #nb .ud small { font-size: 12.5px; opacity: 0.8; }
#nb .po-zn { margin: 9px 2px 0; font-size: 12.5px; opacity: 0.78; max-width: 62em; }
body.mob:not(.land) #nb .vn { display: grid; grid-template-columns: 1fr 1fr; width: 86vw; } body.mob:not(.land) #nb .vn button { padding: 10px 12px; text-align: left; line-height: 1.2; }
body:has(#nb.on) #sunchip { display: none; }
body.mob:not(.land) #nb .ud { grid-template-columns: repeat(2, 1fr); } body.mob.land #nb { padding: 5px 12px 7px; } body.mob.land #nb .po { padding: 0 0 16px; } body.mob.land #nb .po span { top: 23px; } body.mob.land #nb .ud { margin-bottom: 5px; } body.mob.land #nb .po-zn, body.mob.land #nb .ud small { display: none; } body.mob.land.nb-uvnitr #nb { bottom: 6px; } body.mob #nb .ud b { font-size: 16px; } body.mob #nb button { padding: 8px 10px; font-size: 13.5px; }
body.cine:not(.nb-uvnitr) #nb { display: none; }
body.nb-uvnitr #pb-poc { bottom: auto; top: 14vh; }
`;
const sv = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const IKONY = {
  rez: sv('<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 2.6A9 9 0 0 1 21.4 9H15z"/>'),
  zvuk: sv('<path d="M4 14v-4M8 17V7M12 20V4M16 17V7M20 14v-4"/>'),
  ponor: sv('<path d="M12 3v15M6 12.5l6 6 6-6M4 21.5h16"/>'),
  sklenice: sv(
    '<path d="M8 6h8v2c0 1.5 2 2 2 4v7a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7c0-2 2-2.500 2-4zM7.500 3h9v3h-9zM6.500 14h11"/>'
  ),
  mikro: sv('<path d="M6 21h12M9 17h7M12.500 14a6 6 0 0 0 3-10.200M8.500 3.500l4 1.500-3.200 8.200-4-1.500z"/>'),
  ven: sv('<path d="M12 21V6M6 11.500l6-6 6 6M4 2.500h16"/>'),
};
const M = '\u00a0',
  tis = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, M),
  cs = (x, n) => x.toFixed(n).replace('.', ','),
  p3 = (x) => {
    const k = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 2));
    return Math.round(x / k) * k;
  };
/* kolik váží litr a k čemu to přirovnat */
const kg = (x) =>
  x < 0.01
    ? `${cs(x * 1000, x < 0.001 ? 2 : 1)}${M}g`
    : x < 1
      ? `${tis(x * 1000)}${M}g`
      : `${x < 10 ? cs(x, 1) : tis(x)}${M}kg`;
const tlak = (bar) =>
  bar < 1e6
    ? `${tis(p3(bar))}${M}bar`
    : bar < 1e9
      ? `${cs(bar / 1e6, bar < 1e7 ? 1 : 0)}${M}mil.${M}bar`
      : `${cs(bar / 1e9, bar < 1e10 ? 1 : 0)}${M}mld.${M}bar`;
const vykon = (w) => (w >= 0.005 ? `${cs(w, 2)}${M}W` : w > 1e-7 ? 'skoro nic' : 'nic');
const teplo = (w) =>
  w >= 0.005
    ? `Nové teplo v něm vzniká s výkonem ${vykon(w)}.`
    : w > 1e-7
      ? 'Nové teplo v něm skoro nevzniká, spojování jader se tu zastavuje.'
      : 'Nové teplo v něm nevzniká, jen jím prochází.';
/* jak dlouho tu proton v průměru čeká na spojení: energie 26,73 MeV na čtyři protony, z výkonu fúze Modelu S */
export const cekani = (r) => {
  const n = nitro(r);
  return n.eps > 1e-12 ? ((n.X / 1.6726e-24) * ((26.73e6 / 4) * 1.602e-12)) / n.eps / 3.156e7 : Infinity;
};
const let_ = (a) => {
  const t = (x, j) => {
    const k = Math.round(x);
    return `asi ${tis(k)}${M}${k === 1 ? j[0] : k < 5 ? j[1] : j[2]} let`;
  };
  return a < 9.5e8
    ? t(a / 1e6, ['milion', 'miliony', 'milionů'])
    : a < 9.5e11
      ? t(a / 1e9, ['miliardu', 'miliardy', 'miliard'])
      : 'mnohem déle, než je stáří vesmíru';
};

export function createNitroPanel(S, A, ui, pb) {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const N = S.nitro,
    H = pb.H,
    e = document.createElement('div');
  e.id = 'nb';
  e.innerHTML = `<div class="hl"><b>Nitro Slunce</b><button class="x" data-n="x" aria-label="Zavřít">✕</button></div>
<div class="rd vn"><button data-n="rez">${IKONY.rez}Rozkrojit</button><button data-n="zvuk">${IKONY.zvuk}Poslechnout</button><button class="hlv" data-n="dovnitr">${IKONY.ponor}Ponořit se dovnitř</button><button data-n="pribeh">▶ Příběh</button></div>
<div class="uv"><div class="po"><input type="range" min="0" max="1000" value="0" aria-label="Hloubka"><span style="left:14%"><i class="do">konvektivní zóna</i><i class="dt">tady to vře</i></span><span style="left:52%"><i class="do">zářivá zóna</i><i class="dt">tady to jen září</i></span><span style="left:88%">jádro</span></div>
<div class="ud"><div><b class="t"></b><small>teplota</small></div><div><b class="h"></b><small>hloubka</small></div><div><b class="p"></b><small>tlak</small></div><div><b class="s"></b><small>tolik uletí světlo mezi dvěma srážkami</small></div></div>
<div class="rd"><button data-n="ven">${IKONY.ven}Ven</button><button data-n="skl">${IKONY.sklenice}<span>Nabrat litr</span></button><button data-n="mik">${IKONY.mikro}<span>Mikroskop</span></button><button data-n="cek" hidden>Počkat na srážku</button></div><p class="po-zn"></p></div>`;
  document.body.appendChild(e);
  const q = (s) => e.querySelector(s),
    sl = q('input'),
    U = { on: false, skl: false, mik: false, t: 0 };
  const zn = (t) => (q('.po-zn').textContent = t);
  const POZN =
    'Čísla jsou z Modelu S (výpočet stavby Slunce ověřený jeho chvěním). Barvy a tvary plynu jsou ilustrace.';

  function kresli() {
    const R = N.rezStav();
    q('[data-n="rez"]').classList.toggle('on', R.cil);
    q('[data-n="zvuk"]').classList.toggle('on', !!U.zvuk);
    q('[data-n="skl"]').classList.toggle('on', U.skl);
    q('[data-n="skl"] span').textContent = U.skl ? 'Vylít' : 'Nabrat litr';
    q('[data-n="mik"]').classList.toggle('on', U.mik);
    sl.disabled = U.mik;
    const c = q('[data-n="cek"]');
    c.hidden = !U.mik || U.ceka;
    e.classList.toggle('uvnitr', N.uvnitr());
    document.body.classList.toggle('nb-uvnitr', U.on && N.uvnitr());
  }
  function udaje() {
    if (!U.on) return;
    if (N.uvnitr()) {
      const r = Math.min(0.9995, N.stav().r),
        n = vzorek(r);
      const T = [
        ['.t', stupne(n.T)],
        ['.h', `${tis(p3(n.hloubka))}${M}km`],
        ['.p', tlak(n.p)],
        [
          '.s',
          n.draha < 1
            ? `${cs(n.draha, 2)}${M}mm`
            : n.draha < 100
              ? `${cs(n.draha, 1)}${M}mm`
              : `${tis(p3(n.draha / 10))}${M}cm`,
        ],
      ];
      for (const [k, v] of T) {
        const x = q(k);
        if (x.textContent !== v) x.textContent = v;
      }
      if (document.activeElement !== sl || !U.tah) sl.value = Math.round((1 - N.stav().cil) * 1000);
    }
    requestAnimationFrame(udaje);
  }
  function sklenice(on) {
    U.skl = on;
    if (!on) {
      H.pristroj(null);
      if (N.ma().sklenice) N.sklenice().zhasni();
      zn(POZN);
      return kresli();
    }
    if (U.mik) mikroskop(false);
    const r = N.stav().cil,
      v = vzorek(r),
      g = N.sklenice();
    g.vypni();
    g.ram(0.03, Math.min(0.6, (e.offsetHeight + 34) / innerHeight), true);
    g.vytahni();
    g.popis(`${r < 0.02 ? 'střed Slunce' : `hloubka ${tis(p3(v.hloubka))} km`}`);
    U.t = setTimeout(() => {
      g.napln();
      g.vaha(v.kg);
      H.pristrojR(r, { teplota: stupne(v.T), vaha: kg(v.kg), watt: vykon(v.W) });
    }, 1300);
    zn(`Jeden litr plynu odsud váží ${kg(v.kg)}. ${teplo(v.W)} Litr lidského těla má výkon asi 1,3${M}W.`);
    kresli();
  }
  function mikroskop(on) {
    clearTimeout(U.tc);
    U.mik = on;
    U.ceka = false;
    H.pocitadlo(null);
    if (on && U.skl) sklenice(false);
    N.rezim(on ? 'mikro' : 'plyn');
    if (on) {
      N.mikro().nastav('volne');
      const r = N.stav().cil,
        a = cekani(r);
      zn(
        `Jádra vodíku se odpuzují. Proton tady na spojení čeká v průměru ${Number.isFinite(a) ? let_(a) : 'navždy – je tu na to příliš chladno'}.`
      );
      q('[data-n="cek"]').disabled = !(a < 5e11);
    } else zn(POZN);
    kresli();
  }
  function cekej() {
    const a = cekani(N.stav().cil),
      t0 = performance.now(),
      T = 4600;
    U.ceka = true;
    kresli();
    N.mikro().nastav('cekej');
    const krok = () => {
      if (!U.mik || !U.ceka) return;
      const u = Math.min(1, (performance.now() - t0) / T);
      H.pocitadlo(`${tis(Math.round((a * Math.pow(u, 2.2)) / 1e5) * 1e5)} let`, 'čekání zrychlené');
      if (u < 1) return requestAnimationFrame(krok);
      H.pocitadlo(null);
      N.mikro().nastav('fuze');
      U.tc = setTimeout(() => {
        if (!U.mik) return;
        N.mikro().nastav('foton');
        zn(
          'Dva protony se spojily a za vteřinu se přidal třetí. Nové jádro váží o trochu méně než jeho části, rozdíl odletěl jako světlo.'
        );
        U.ceka = false;
        kresli();
      }, 3000);
    };
    krok();
  }
  function ven() {
    clearTimeout(U.t);
    clearTimeout(U.tc);
    U.skl = U.mik = U.ceka = false;
    H.pristroj(null);
    H.pocitadlo(null);
    H.blesk(0.9, 900);
    N.ven();
    N.volne = false;
    pb.Z.hukot(0);
    kresli();
  }
  const P = {
    otevri(dovnitr) {
      if (S.surf) ui.povrch && ui.povrch.exit({ now: true });
      if (ui.closePops) ui.closePops();
      if (S.focus !== SUN) S.flyTo(SUN, { force: true, alt: 2.3 * 695700 });
      else if (S.cam.altT > 6 * 695700 || S.cam.altT < 1.2 * 695700) S.cam.altT = 2.3 * 695700;
      U.on = true;
      pb.trvale = true;
      pb.start();
      e.classList.add('on');
      document.body.classList.add('nb-on');
      zn(POZN);
      const hrej = () => U.on && !N.zahrej() && setTimeout(hrej, 60);
      hrej();
      kresli();
      udaje();
      if (dovnitr) P.dovnitr();
    },
    zavri() {
      if (!U.on) return;
      if (N.uvnitr()) ven();
      U.on = U.zvuk = false;
      N.rez(false);
      N.zvon(false);
      pb.Z.stop(0.6);
      e.classList.remove('on');
      document.body.classList.remove('nb-on', 'nb-uvnitr');
      setTimeout(() => !U.on && (pb.trvale = false), 2500);
    },
    dovnitr() {
      const jdi = () => {
        if (!U.on) return;
        if (S.flying() || S.focus !== SUN) return setTimeout(jdi, 120);
        N.priprav(300);
        H.blesk(1, 1300);
        N.ponor(0.96, 3200);
        N.mir(null, -0.28);
        N.volne = true;
        kresli();
      };
      jdi();
    },
    otevreno: () => U.on,
    stav: () => ({ on: U.on, uvnitr: N.uvnitr(), skl: U.skl, mik: U.mik }),
  };
  const AKCE = {
    x: () => P.zavri(),
    rez() {
      N.rez(!N.rezStav().cil);
      A.play(N.rezStav().cil ? 'orbit_on' : 'orbit_off');
    },
    zvuk() {
      U.zvuk = !U.zvuk;
      N.zvon(U.zvuk);
      U.zvuk ? pb.Z.hraj(0.55) : pb.Z.stop(1.2);
    },
    dovnitr: () => P.dovnitr(),
    pribeh() {
      P.zavri();
      ui.vyprava.spust('p01');
    },
    ven,
    skl: () => sklenice(!U.skl),
    mik: () => mikroskop(!U.mik),
    cek: cekej,
  };
  e.addEventListener('click', (x) => {
    const b = x.target.closest('button');
    if (!b) return;
    AKCE[b.dataset.n]();
    kresli();
  });
  sl.addEventListener('input', () => {
    U.tah = true;
    if (U.skl) sklenice(false);
    const r = 1 - sl.value / 1000;
    N.ponor(Math.max(0, Math.min(0.995, r)), 620);
    N.mir(null, r > 0.7 ? -0.24 : r > 0.66 ? 0.32 : 0.02);
  });
  sl.addEventListener('change', () => (U.tah = false));
  /* klávesy mapuje společná obsluha v ui.js. zpet() = Esc, po vrstvách ven: mikroskop → sklenice → Slunce → panel;
     hloubka(d) = šipky a PgUp/PgDn, d v poloměrech Slunce. */
  P.zpet = () => {
    if (U.mik) mikroskop(false);
    else if (U.skl) sklenice(false);
    else if (N.uvnitr()) ven();
    else P.zavri();
    kresli();
  };
  P.hloubka = (d) => {
    if (U.mik || !N.uvnitr()) return;
    if (U.skl) sklenice(false);
    N.ponor(Math.max(0, Math.min(0.995, N.stav().cil + d)), 600);
  };
  /* odlet jinam nebo přistání panel zavře – nástroje patří ke Slunci */
  S.bus.on('fly', (j) => U.on && j !== SUN && P.zavri());
  S.bus.on('surf', (s) => s && U.on && P.zavri());
  /* jiné okno nebo pohled na celou soustavu: panel by jen zakrýval */
  S.bus.on('panel', (sel, v) => v && U.on && !N.uvnitr() && P.zavri());
  S.ticks.push(() => U.on && !N.uvnitr() && S.cam.altT > 25 * 695700 && P.zavri());
  return P;
}
