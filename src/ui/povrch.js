// Pohled z povrchu (verze 1.10, vzor: „Telescope mode“ v NASA Eyes).
// Kamera stojí na povrchu tělesa a dívá se na oblohu; kolečko mění zorné pole (dalekohled), tah otáčí pohledem.
// Kameru počítá engine (S.surf, S.setSurf); tady je zem a obzor ve 2D vrstvě, denní obloha, ovládací proužek a hledání těles.
// Zjednodušení, která uživatel vidí v nápovědě: zem je rovná plocha bez krajiny, lom světla ve vzduchu se nepočítá,
// denní obloha je ilustrace (barva podle výšky Slunce), u těles bez pevného povrchu stojíme na horní vrstvě oblak.
import { B, idx, par, kids, P, SUN, EARTH, MOON, AU, period, shape } from '../core/sim.js';
import { siteFrame } from '../core/misto.js';
import {
  T_DOWN,
  T_UP,
  diskRamp,
  EL_DOWN,
  FOV_ORBIT,
  eyeKm,
  handKm,
  altAt,
  uAt,
  tiltAt,
  dAng,
  orbitUpAz,
  siteDrop,
} from './prechod.js';
import { pevne } from './ui.js';
import { createPovrchInfo } from './povrch_info.js';
import { createPristani } from './pristani.js';
import { zajimavosti, SOL } from '../data/zajimavosti.js';
import { slozeniOf } from '../data/slozeni.js';
import { kde, stojis, nadOblaky } from '../data/cesky.js';
import { AIR } from '../data/mista.js';
import { OVERCAST, OBRI } from '../data/krajiny.js';
const DEG = Math.PI / 180,
  RS = 696000;
/* tělesa, kde by ze skutečného povrchu obloha vidět nebyla nebo povrch není */
const NOTE = {
  venus:
    'Venuše je celá pod hustou oblačností: ze skutečného povrchu není vidět Slunce ani hvězdy, jen oranžové šero. Tlačítko „☁ Nad oblaka“ tě vynese nad oblačnost.',
  titan:
    'Titan halí oranžový opar: ze skutečného povrchu není vidět Saturn ani hvězdy, Slunce je jen světlejší skvrna. Tlačítko „☁ Nad oblaka“ tě vynese nad opar.',
  jupiter: 'Jupiter nemá pevný povrch. Vznášíš se nad vrcholky oblaků.',
  saturn: 'Saturn nemá pevný povrch. Vznášíš se nad vrcholky oblaků.',
  uranus: 'Uran nemá pevný povrch. Vznášíš se nad vrcholky oblaků.',
  neptune: 'Neptun nemá pevný povrch. Vznášíš se nad vrcholky oblaků.',
};
const WIND = ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'];
let nPrist = 0;
export function createPovrch(S, A, ui) {
  const $ = (s) => document.querySelector(s),
    bar = $('#surf'),
    air = $('#skyair'),
    kid = () => document.body.classList.contains('kid'),
    num = (v, d = 0) => v.toLocaleString('cs-CZ', { maximumFractionDigits: d, minimumFractionDigits: d });
  let adjust = null /* krajina: posun místa přistání (z oceánu na pevninu) */,
    info = null,
    txtT = 0,
    lastAir = '',
    day = 0; /* jak moc je den (0–1), pro barvu země */
  const place = (q) => {
    const la = Math.abs(q.lat),
      lo = Math.abs(((q.lon + 540) % 360) - 180);
    return `${num(la, 1)}° ${q.lat >= 0 ? 's.' : 'j.'} š., ${num(lo, 1)}° ${((q.lon + 540) % 360) - 180 >= 0 ? 'v.' : 'z.'} d.`;
  };
  const wind = (az) => WIND[Math.round(((((az / DEG) % 360) + 360) % 360) / 45) % 8];
  /* část kotouče Slunce zakrytá tělesem j při pohledu z místa pozorovatele (plocha, 0–1) */
  function cover(j) {
    const C = S.camPos,
      sx = P[SUN * 3] - C[0],
      sy = P[SUN * 3 + 1] - C[1],
      sz = P[SUN * 3 + 2] - C[2],
      mx = P[j * 3] - C[0],
      my = P[j * 3 + 1] - C[1],
      mz = P[j * 3 + 2] - C[2],
      ds = Math.hypot(sx, sy, sz),
      dm = Math.hypot(mx, my, mz);
    if (dm > ds) return 0;
    const r1 = Math.asin(Math.min(1, RS / ds)),
      r2 = Math.asin(Math.min(1, B[j].R / dm)),
      d = Math.acos(Math.max(-1, Math.min(1, (sx * mx + sy * my + sz * mz) / (ds * dm))));
    if (d >= r1 + r2) return 0;
    if (d <= Math.abs(r2 - r1)) return r2 >= r1 ? 1 : (r2 * r2) / (r1 * r1);
    const a = Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1)),
      b = Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
    return (r1 * r1 * (a - Math.sin(2 * a) / 2) + r2 * r2 * (b - Math.sin(2 * b) / 2)) / (Math.PI * r1 * r1);
  }
  const sst = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  /* tělesa, která stojí za to na obloze hledat: Slunce, mateřské těleso, měsíce, Země, planety */
  function targets(i) {
    const o = [SUN],
      add = (j) => j >= 0 && j !== i && !o.includes(j) && o.push(j);
    let p = par[i];
    while (p >= 0 && p !== SUN) {
      add(p);
      p = par[p];
    }
    [...kids[i]]
      .filter((j) => B[j].type === 'moon')
      .sort((a, b) => B[b].R - B[a].R)
      .slice(0, 5)
      .forEach(add);
    if (par[i] >= 0 && par[i] !== SUN)
      [...kids[par[i]]]
        .filter((j) => B[j].type === 'moon')
        .sort((a, b) => B[b].R - B[a].R)
        .slice(0, 4)
        .forEach(add);
    add(EARTH);
    if (i !== MOON) add(MOON);
    for (const id of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) add(idx.get(id));
    return o;
  }
  function fillFind() {
    const q = S.surf,
      sel = bar.querySelector('select');
    if (!q || !sel) return;
    sel.innerHTML =
      '<option value="">🔎 Najít na obloze…</option>' +
      targets(q.i)
        .map((j) => {
          const d = S.surfDir(j);
          return `<option value="${j}">${B[j].cs} – ${d.el > 0 ? Math.round(d.el / DEG) + '° nad obzorem' : 'pod obzorem'}</option>`;
        })
        .join('');
  }
  const touch = () => document.body.classList.contains('touch');
  let lastSfb = -1;
  function draw() {
    const q = S.surf;
    document.body.classList.toggle('surfon', !!q);
    document.body.classList.toggle('surfq', !!(q && q.quiet));
    bar.classList.toggle('on', !!q);
    if (!q) {
      air.style.display = 'none';
      lastAir = '';
      return;
    }
    const b = B[q.i],
      hasAir = !!AIR[b.id],
      /* 3.2: „Praha“ na počítači v řádku se směrem – mezi tlačítky se lámala osamocená na třetí řádek */
      praha = b.id === 'earth' ? `<button data-s="praha" title="Postavit se do Prahy">📍 Praha</button>` : '',
      nahoru = !touch();
    bar.innerHTML =
      `<div class="sf-h"><b>🔭 <span class="sf-t">${kid() ? 'Jsi tady:' : 'Pohled z povrchu:'}</span> ${b.cs}</b> <span class="sf-pl">${place(q)}</span>` +
      `<button class="sf-x" data-s="exit" title="Vzlétnout zpět na oběžnou dráhu (Esc, nebo kolečkem ven při nejširším poli)">🚀 Vzlétnout</button></div>` +
      `<div class="sf-r"><span class="sf-dir"></span><span class="sf-sun"></span>${nahoru ? praha : ''}</div>` +
      `<div class="sf-b"><select aria-label="Najít těleso na obloze"></select>` +
      `<button data-s="out" title="Širší zorné pole (kolečko myši)">−</button><span class="sf-fov"></span><button data-s="in" title="Užší zorné pole – dalekohled (kolečko myši)">+</button>` +
      `<button data-s="disc" class="sf-disc${S.realDisc ? ' sel' : ''}" title="Kotouče Slunce, Měsíce a těles jsou zvětšené tak, jak by vypadaly oknem velikosti tvé obrazovky (zorné pole je širší než obrazovka v tvém oku). U Slunce při zatmění a při přiblížení dalekohledem skutečné. Klik = skutečná velikost.">⊙</button>` +
      (hasAir
        ? AIR[b.id].opaque
          ? `<button data-s="air" class="${q.air ? '' : 'sel'}" title="${q.air ? 'Vystoupat nad oblačnost: odtud je vidět Slunce i hvězdy' : 'Zpátky na skutečný povrch pod oblaky'}">${q.air ? '☁ Nad oblaka' : '🌫 Pod oblaky'}</button>`
          : `<button data-s="air" class="${q.air ? 'sel' : ''}" title="Denní obloha: se vzduchem přes den hvězdy nevidíš">🌫 Vzduch</button>`
        : '') +
      `<button data-s="grid" class="${info && info.gridOn() ? 'sel' : ''}" title="Mřížka na obloze: azimut a výška ve stupních (G)">⌗ Mřížka</button>` +
      `<button data-s="info" class="${info && info.open() ? 'sel' : ''}" title="Obloha odsud: místo a čas, tělesa a hvězdy nad obzorem, osa a otáčení, barva oblohy, vodítka">📋 Obloha</button>` +
      (nahoru ? '' : praha) +
      `</div>`;
    fillFind();
    tick(true);
  }
  function tick(force) {
    const q = S.surf;
    if (!q) return;
    const now = performance.now();
    if (!force && now - txtT < 220) return;
    txtT = now;
    const d = bar.querySelector('.sf-dir'),
      s = bar.querySelector('.sf-sun'),
      f = bar.querySelector('.sf-fov'),
      sd = S.surfDir(SUN),
      fov = S.fov(),
      t1 = `${q.track >= 0 ? 'sleduji: ' + B[q.track].cs + ' · ' : ''}směr ${wind(q.az)} · ${Math.abs(Math.round(q.el / DEG))}° ${q.el >= 0 ? 'nad obzorem' : 'pod obzorem'}`,
      se = sd.el / DEG,
      t2 = `☀ ${se > 0.3 ? 'Slunce ' + Math.round(se) + '° nad obzorem' : se > -6 ? 'Slunce na obzoru – soumrak' : 'noc, Slunce pod obzorem'}`,
      t3 = fov >= 10 ? Math.round(fov) + '°' : num(fov, 1) + '°',
      dk = bar.querySelector('.sf-disc'),
      t4 = S.realDisc ? '⊙ skutečné' : S.disk && S.disk.k > 1.05 ? '⊙ ×' + num(S.disk.k, 1) : '⊙ ×1';
    if (dk && dk.textContent !== t4) dk.textContent = t4;
    if (d && d.textContent !== t1) d.textContent = t1;
    if (s && s.textContent !== t2) s.textContent = t2;
    if (f && f.textContent !== t3) f.textContent = t3;
    /* hlášky se řadí pod lištu, ať ji na žádném rozložení nepřekryjí (lišta mění výšku podle zalomení textu) */
    const sfb = bar.offsetTop + bar.offsetHeight + 8;
    if (sfb !== lastSfb) document.body.style.setProperty('--sfb', (lastSfb = sfb) + 'px');
  }
  /* kde přistát: místo, nad kterým kamera právě stojí; pohled k Slunci (nebo k mateřskému tělesu), obzor zůstává v obraze */
  function enter(i, lat, lon, opt = {}) {
    if (i === SUN) return ui.toast('Na Slunci stát nejde – nemá pevný povrch a má 5 500 °C.');
    /* nové přistání ruší rozběhnutý vzlet (programové přechody: úkazy, zkoušky) */
    if (asc) {
      asc = null;
      S.trans = false;
    }
    if (S.focus !== i || S.surf) S.jump(i);
    if (lat === undefined) [lat, lon] = S.subPoint(i);
    const op = AIR[B[i].id] && AIR[B[i].id].opaque;
    S.setSurf({
      i,
      lat,
      lon,
      fov: opt.fov || 68,
      el: 24 * DEG,
      track: -1,
      air:
        opt.air === undefined ? true : opt.air /* 2.2: i Venuše a Titan napřed skutečný povrch pod oblaky (Ondřej) */,
      quiet: !!opt.quiet,
      lt: opt.lt,
      snih: opt.snih,
      utes: opt.utes,
    });
    const q = S.surf,
      order = [SUN, par[i] !== SUN ? par[i] : -1, i === EARTH ? MOON : EARTH].filter((j) => j >= 0 && j !== i);
    let best = null;
    for (const j of order) {
      const d = S.surfDir(j);
      if (d.el > 2 * DEG) {
        best = d;
        break;
      }
    }
    /* 2.3: po přistání musí být vidět kus země kvůli orientaci – obzor asi v třetině výšky obrazu, i když je cíl vysoko
       (Venuše: dřív pohled 24° nad obzor do oranžového oparu) */
    const elMax = 0.15 * q.fov * DEG;
    if (opt.track !== undefined && opt.track >= 0) q.track = opt.track;
    else if (best && !op) {
      q.az = best.az;
      q.el = Math.max(-4 * DEG, Math.min(elMax, best.el - 8 * DEG));
    } else {
      q.az = best ? best.az : Math.PI;
      q.el = 2 * DEG;
    }
    /* 3.2: nad oblaky obrů stojí Slunce vlevo a hlavní bouřka vpravo od středu (render/oblaka.js), obzor o něco výš než jinde */
    if (OBRI.has(B[i].id) && best && !op && !(opt.track >= 0)) {
      q.az = best.az + 0.42;
      if (B[i].id !== 'saturn') q.el = Math.min(q.el, 5.5 * DEG);
    }
    /* 3.3: na břehu se stojí čelem k vodě, trochu stranou (na tu stranu, kde je Slunce), ať je vidět i pláž */
    const kv = S.krajina && S.krajina.kVode && !opt.quiet ? S.krajina.kVode(i, lat, lon) : null;
    if (kv !== null && !(opt.track >= 0) && opt.az === undefined) {
      const d = best ? dAng(kv, best.az) : 0.6,
        k = Math.abs(d) < 100 * DEG ? Math.max(20 * DEG, Math.min(38 * DEG, Math.abs(d))) : 30 * DEG;
      q.az = kv + (d < 0 ? -k : k);
      if (!best || Math.abs(dAng(q.az, best.az)) > 45 * DEG) q.el = -4 * DEG;
    }
    /* přesně zadaný směr pohledu (referenční snímky, zkoušky): azimut od severu k východu a výška ve stupních */
    if (opt.az !== undefined) q.az = opt.az * DEG;
    if (opt.el !== undefined) q.el = opt.el * DEG;
    /* 3.2: sledované těleso nízko nad obzorem a kolem domy (úkazy, západ ve výpravě): dívat se přes střechy, jako z věže */
    if (q.track >= 0 && S.krajina && S.krajina.zastavba) {
      const e = S.surfDir(q.track).el / DEG,
        z = e > -2 && e < 30 ? S.krajina.zastavba(i, lat, lon) : 0;
      if (z) q.vez = q.vezC = z > 1 ? 38 : 14;
    }
    /* 2.3: plynulé sklouznutí z výšky do pohledu z očí: kamera začne nad místem s pohledem dolů, klesá (logaritmicky)
       a teprve na konci zvedne pohled k obzoru; přechod z oběžné dráhy zakryje krátký závoj (opar, nebo tma bez vzduchu) */
    /* 2.4: sestup pokračuje po společné křivce výšky z oběžné dráhy (prechod.js): kamera začíná ve výšce předání kolmo dolů
       se stejnou orientací obrazu jako kamera oběžné dráhy a pohled se zvedá k obzoru během celé spodní části sestupu */
    if (opt.landed && !opt.quiet) {
      siteFrame(i, lat, lon, S.jd, sfo);
      const drop = siteDrop(i, sfo, shape[i].rmax),
        hS = Math.max(handKm(i), drop + handKm(i) * 0.5),
        aE = eyeKm(i);
      let tr = opt.trans;
      if (!tr) {
        /* přímé přistání (zkoušky, úkazy): křivka jako z výšky příletu, začíná v okamžiku předání */
        const a0 = shape[i].rmax * 3.4 + drop;
        tr = { t0: performance.now() - uAt(hS, a0, aE, hS) * T_DOWN * 1000, a0, az0: orbitUpAz(sfo) };
      }
      const uH = Math.min(0.95, (performance.now() - tr.t0) / 1000 / T_DOWN);
      q.desc = {
        t0: tr.t0,
        T: T_DOWN,
        a0: tr.a0,
        aE,
        hS,
        uH,
        el0: EL_DOWN,
        elT: q.el,
        az0: tr.az0,
        azT: q.az,
        fov0: FOV_ORBIT,
        fovT: q.fov,
        /* 3.0: klouzavý přílet – ve spodní části sestupu kamera letí vodorovně ve směru konečného pohledu
           (60 m až 1,5 km podle výšky předání), dosedne o kus dál a chodec začíná tam */
        gD: Math.max(60, Math.min(1500, 60 * hS)),
        nad: 3,
      };
      /* 3.2: nad zástavbou kratší klouzání a nad střechami (dřív kamera na konci proletěla skrz domy), k zemi až nad náměstím */
      const za = S.krajina && S.krajina.zastavba ? S.krajina.zastavba(i, lat, lon) : 0;
      if (za) {
        q.desc.gD = Math.min(q.desc.gD, za > 1 ? 420 : 700);
        q.desc.nad = za > 1 ? 44 : 17;
        /* a pomaleji: zbytek sestupu od předání kamer trvá 1,9× (město) nebo 1,4× (vesnice) déle, ať je na co se dívat;
           rychlost na začátku navazuje, zpomaluje až ke konci */
        q.desc.tH = performance.now();
        q.desc.f = za > 1 ? 1.9 : 1.4;
      }
      if (kv !== null) {
        /* 3.3: břeh – přílet z vnitrozemí nad stromy, moře se otevře až na konci; kamera dosedne na pláž, ne do vody */
        q.desc.gD = 280;
        q.desc.od = 1;
        q.desc.nad = Math.max(q.desc.nad, 26);
        q.desc.tH = performance.now();
        q.desc.f = Math.max(q.desc.f || 0, 1.6);
      } else if (!za && S.krajina && S.krajina.vyhled) q.desc.gD = S.krajina.vyhled(i, lat, lon, q.desc.azT, q.desc.gD);
      q.gx = q.gz = undefined;
      /* 3.2: kde kamera dosedne a začne chodec – tam město (budovy.js) položí náměstí */
      q.stan = q.desc.od ? [0, 0] : [Math.sin(q.desc.azT) * q.desc.gD, -Math.cos(q.desc.azT) * q.desc.gD];
      q.walk = null;
      q.el = EL_DOWN;
      q.az = tr.az0;
      q.fov = q.fovNow = FOV_ORBIT;
      q.hOff = Math.max(0, (altAt(uH, tr.a0, aE, hS) - aE) * 1000);
      S.trans = true;
      veil(i, 0.5);
    }
    A.play('panel_open');
    draw();
    /* 2.2: po dosednutí uklidit okna (karta tělesa a minimapa se v pohledu z povrchu skryjí stylem body.surfon) */
    if (!opt.quiet) S.bus.emit('fly', i);
    if (!opt.quiet) setTimeout(() => facts(i), 700);
    if (!opt.quiet) {
      const b = B[i],
        walk = !touch() && !nadOblaky(b.id);
      /* 3.0b: dlouhá nápověda jen při prvním přistání (Ondřej 17. 12.: obloha samé okno), pak jen místo */
      if (nPrist++ > 0) ui.toast(`📍 ${b.cs}, ${place(q)}`, 3500);
      else
        ui.toast(
          kid()
            ? `${stojis(b)}! Tahem se rozhlížíš, ${touch() ? 'dvěma prsty' : 'kolečkem'} si oblohu přiblížíš jako dalekohledem.${walk ? ' Projít se můžeš klávesami W A S D.' : ''}`
            : `${stojis(b)} (${place(q)}). Tahem se rozhlížíš, ${touch() ? 'dvěma prsty' : 'kolečkem'} měníš zorné pole jako dalekohledem.${walk ? ' Procházka: W A S D, Shift běh, mezerník skok.' : ''} Zpátky do vesmíru: 🚀 Vzlétnout, dvakrát Esc nebo ${touch() ? 'znovu roztažením prstů' : 'po pauze znovu kolečkem'} ven.`,
          6000
        );
    }
    S.wake();
  }
  /* 3.2: vyhlídka. Sledované těleso, které je za domy, by nebylo vidět – oči se zvednou nad střechy, jako z věže; když to
     nestačí (kostel, mrakodrap), ještě výš. Chůze vrátí chodce na zem a tam už zůstane, dokud si nevybere jiné těleso. */
  let vezT = 0;
  S.ticks.push((dt) => {
    const q = S.surf;
    if (!q || q.desc || S.trans || asc) return;
    if (q.vezJ !== q.track) {
      q.vezJ = q.track;
      q.vezDolu = false;
    }
    const now = performance.now(),
      w = q.walk,
      x = q.vez || 0,
      c = q.vezC || 0;
    if (c && w) {
      if (!q.vez0) q.vez0 = [w.x, w.z];
      if (Math.hypot(w.x - q.vez0[0], w.z - q.vez0[1]) > 0.4) {
        q.vezC = 0;
        q.vezDolu = true;
      }
    }
    if (!c) q.vez0 = null;
    if (q.track >= 0 && !q.vezDolu && Math.abs(x - c) < 0.5 && now - vezT > 300 && S.krajina && S.krajina.domyEl) {
      vezT = now;
      const d = S.surfDir(q.track),
        h = d.el > -0.5 * DEG ? S.krajina.domyEl(d.az) : null;
      if (h && d.el < h + 0.4 * DEG && c < 150) {
        q.vezC = c ? c + 16 : S.krajina.zastavba(q.i, q.lat, q.lon) > 1 ? 38 : 14;
        if (!c && !q.quiet)
          ui.toast(
            `${B[q.track].cs}: v cestě stojí domy, díváš se přes střechy jako z věže.${touch() ? '' : ' Chůze (W A S D) tě vrátí na zem.'}`,
            5000
          );
      }
    }
    if (Math.abs(x - (q.vezC || 0)) > 0.01 || Math.abs(q.vezV || 0) > 0.01) {
      const t = Math.min(0.05, dt || 0.016),
        k = 2.6;
      q.vezV = (q.vezV || 0) + (((q.vezC || 0) - x) * k * k - 2 * k * (q.vezV || 0)) * t;
      q.vez = Math.max(0, x + q.vezV * t);
      S.wake();
    }
  });
  /* 2.4: spodní část sestupu (od výšky předání k očím) a celý vzlet – po společné křivce výšky (prechod.js) */
  const sfo = {};
  S.ticks.push(() => {
    const q = S.surf;
    if (!q || !q.desc) return;
    const d = q.desc,
      u =
        S.descU !== undefined
          ? S.descU
          : d.f
            ? d.uH +
              (1 - d.uH) *
                (1 - Math.pow(Math.max(0, 1 - (performance.now() - d.tH) / 1000 / (d.T * (1 - d.uH) * d.f)), d.f))
            : (performance.now() - d.t0) / 1000 / d.T; /* S.descU: zkoušky (pevný okamžik sestupu) */
    if (u >= 1) {
      if (d.gD) glide(q, d, 1);
      q.desc = null;
      q.hOff = 0;
      q.el = d.elT;
      q.az = d.azT;
      q.fov = d.fovT;
      S.trans = false;
      return S.wake();
    }
    const alt = altAt(u, d.a0, d.aE, d.hS);
    S.diskRamp = diskRamp(u);
    S.diskFov = d.fovT;
    q.hOff = Math.max(0, (alt - d.aE) * 1000);
    if (d.gD) glide(q, d, u);
    /* pohled se zvedá od kolmo dolů k obzoru po celou spodní část sestupu (je vidět obzor, barva oblohy a opar) */
    const uv = tiltAt(alt, d.aE, d.hS);
    q.el = d.el0 + (d.elT - d.el0) * uv;
    q.az = d.az0 + dAng(d.az0, d.azT) * uv;
    q.fov = q.fovNow = d.fov0 + (d.fovT - d.fov0) * uv;
    S.wake();
  });
  /* 3.0: vodorovná část klouzavého příletu: podíl dráhy podle času od předání (plynulý rozjezd i dosednutí); kamera drží
     výšku nad místem přistání, nad vyšším terénem aspoň pár metrů nad zemí; na konci stojí přesně tam, kde začne chodec */
  function glide(q, d, u) {
    const s0 = Math.max(0, Math.min(1, (u - d.uH) / Math.max(1e-3, 1 - d.uH))),
      gp = s0 * s0 * (3 - 2 * s0),
      D = d.gD * (d.od ? gp - 1 : gp),
      x = Math.sin(d.azT) * D,
      z = -Math.cos(d.azT) * D,
      ya = S.krajina && S.krajina.yAt ? S.krajina.yAt(x, z) : null,
      yg = ya === null || !isFinite(ya) ? 0 : ya,
      k = Math.min(1, (d.gD * (1 - gp)) / 60),
      clear = d.nad > 3 ? d.nad * k * k * (3 - 2 * k) : 3 * (1 - gp),
      /* výška nad zemí: křivka sestupu, nejméně však „clear“ – s hladkým přechodem mezi nimi */
      dh = clear - q.hOff,
      zdv = d.nad > 3 ? 0.5 * (dh + Math.sqrt(dh * dh + 9 * k * k)) : dh;
    q.gx = x;
    q.gz = z;
    q.walk = { x, z, eye: Math.max(yg * gp, yg + zdv), roll: 0, ground: yg };
  }
  /* vzlet: tatáž křivka pozpátku – z očí do výšky předání pohled klesá kolmo dolů, pak převezme kamera oběžné dráhy */
  let asc = null;
  function ascTick() {
    if (!asc) return;
    const a = asc,
      u = (performance.now() - a.t0) / 1000 / T_UP,
      alt = altAt(1 - Math.min(1, u), a.a1, a.aE, a.hS);
    S.diskRamp = diskRamp(1 - Math.min(1, u));
    S.diskSkip = a.i;
    S.diskFov = a.fov0;
    if (S.surf && S.surf.i === a.i) {
      const q = S.surf;
      if (alt < a.hS && u < 1) {
        const uv = 1 - tiltAt(alt, a.aE, a.hS);
        q.desc = null;
        q.track = -1;
        q.hOff = Math.max(0, (alt - a.aE) * 1000);
        q.el = a.el0 + (EL_DOWN - a.el0) * uv;
        q.az = a.az0 + dAng(a.az0, a.azT) * uv;
        q.fov = q.fovNow = a.fov0 + (FOV_ORBIT - a.fov0) * uv;
        return S.wake();
      }
      /* předání kameře oběžné dráhy: kolmo nad místem, ve stejné výšce */
      siteFrame(a.i, q.lat, q.lon, S.jd, sfo);
      a.drop = siteDrop(a.i, sfo, shape[a.i].rmax);
      S.setSurf(null, { alt: Math.max(1e-4, alt - a.drop) });
      veil(a.i, 0.35);
    }
    if (S.focus !== a.i || (S.surf && S.surf.i !== a.i)) {
      asc = null;
      S.trans = false;
      return;
    }
    S.cam.fly = null;
    S.cam.ly = S.cam.lp = 0;
    S.cam.alt = S.cam.altT = Math.max(1e-4, alt - (a.drop || 0));
    if (u >= 1) {
      asc = null;
      S.trans = false;
      if (a.then >= 0) S.flyTo(a.then, { force: true });
    }
    S.wake();
  }
  S.ticks.push(ascTick);
  const vl = document.createElement('div');
  vl.id = 'veil';
  document.body.appendChild(vl);
  function veil(i, op = 0.92) {
    const id = B[i].id,
      c =
        AIR[id] && AIR[id].opaque
          ? 'rgb(230,170,90)'
          : /^(mars)$/.test(id)
            ? 'rgb(200,150,110)'
            : id === 'earth'
              ? 'rgb(235,240,248)'
              : /^(titan)$/.test(id)
                ? 'rgb(210,150,70)'
                : 'rgb(0,0,0)';
    vl.style.background = c;
    vl.style.setProperty('--vo', op);
    vl.classList.remove('on');
    void vl.offsetWidth;
    vl.classList.add('on');
  }
  /* 2.3: zajímavosti po přistání – panel pod lištou pohledu z povrchu, sám zmizí po 18 s (✕ dřív) */
  const fp = document.createElement('div');
  fp.id = 'landfacts';
  fp.className = 'panel';
  document.body.appendChild(fp);
  let fpT = 0;
  fp.addEventListener('click', (e) => {
    if (e.target.closest('[data-x]')) fp.classList.remove('on');
  });
  S.bus.on('surf', (q) => {
    if (!q) fp.classList.remove('on');
  });
  const angOf = (j) => {
    const r = S.R[j];
    return r && r.dist > 0 ? (2 * Math.asin(Math.min(1, B[j].R / r.dist))) / DEG : 0;
  };
  /* osvětlení Sluncem během oběhu (W/m²): nejmenší a největší vzdálenost od Slunce tělesa nebo jeho mateřské planety */
  function sunRange(i) {
    let j = i;
    while (par[j] !== SUN && par[j] >= 0) j = par[j];
    const o = B[j].orbit || {};
    let a, e;
    if (o.kind === 'jpl' && o.el) [a, e] = o.el;
    else if (o.kind === 'kep' && o.e < 1) {
      a = o.q / (1 - o.e);
      e = o.e;
    }
    if (!a) return null;
    return [SOL / (a * (1 + e)) ** 2, SOL / (a * (1 - e)) ** 2];
  }
  function factsCtx(i) {
    const b = B[i],
      q = S.surf,
      st = S.krajina ? S.krajina.state() : {},
      sd = S.surfDir(SUN),
      dS = S.R[SUN].dist,
      c = {
        id: b.id,
        cs: b.cs,
        kde: kde(b),
        kid: kid(),
        R: b.R,
        g: b.g || 0,
        vesc: b.vesc || 0,
        atm: slozeniOf(b).atm,
        sunDeg: angOf(SUN),
        dotyk: touch(),
        sunE: (AU / dS) ** 2,
        sunRange: sunRange(i),
        podil: OVERCAST[b.id] ? OVERCAST[b.id].podil : 0,
        sunEl: sd ? sd.el / DEG : 0,
        opaque: !!(AIR[b.id] && AIR[b.id].opaque && q.air),
        vzduch: !!(AIR[b.id] && AIR[b.id].k > 0.2 && q.air),
        lat: q.lat,
        relH: st.relH || 0,
        prst: S.krajina && S.krajina.on() ? S.krajina.prstence() : undefined,
      };
    const sync = (j) => b.rot && Math.abs(Math.abs(b.rot) / 24 - period[j]) < 0.03 * period[j];
    if (i === MOON) {
      const d = S.surfDir(EARTH);
      c.earth = { el: d.el / DEG, deg: angOf(EARTH) };
    } else if (par[i] !== SUN && par[i] >= 0) {
      const pj = par[i],
        d = S.surfDir(pj);
      c.parent = { cs: B[pj].cs, deg: angOf(pj), el: d.el / DEG, sync: sync(i) };
    }
    const cand = [...kids[i], ...(par[i] !== SUN && par[i] >= 0 ? kids[par[i]] : [])].filter((j) => j !== i);
    c.moons = cand
      .map((j) => ({ j, cs: B[j].cs, deg: angOf(j), el: S.surfDir(j).el / DEG }))
      .filter((m) => m.el > 2 && m.deg > 1 / 60)
      .sort((a, b2) => b2.deg - a.deg);
    if (b.id === 'earth') {
      const la = q.lat * DEG,
        lo = q.lon * DEG,
        pla = 80.79 * DEG,
        plo = -72.76 * DEG;
      c.geomag = Math.asin(Math.sin(la) * Math.sin(pla) + Math.cos(la) * Math.cos(pla) * Math.cos(lo - plo)) / DEG;
    }
    return c;
  }
  function facts(i, n = 0) {
    if (!S.surf || S.surf.i !== i) return;
    /* počkat, až je krajina postavená (výška nad okolím z výškové mapy) */
    const k = S.krajina && S.krajina.on() ? S.krajina.state().key || '' : 'x';
    if (k !== 'x' && !k.startsWith(`${i}|${S.surf.lat.toFixed(5)}|`) && n < 8)
      return setTimeout(() => facts(i, n + 1), 400);
    const z = zajimavosti(factsCtx(i));
    /* ikona ve vlastním sloupci, text se pod ni nezalamuje; čísla jako popisek a hodnota */
    const veta = (t, c = '') =>
      `<p${c}><i>${t.slice(0, t.indexOf(' '))}</i><span>${pevne(t.slice(t.indexOf(' ') + 1))}</span></p>`;
    fp.innerHTML =
      `<button data-x title="Zavřít">✕</button><div class="lf-h">${pevne(z.nadpis)}</div>` +
      z.top.map((t) => veta(t)).join('') +
      (z.sun ? veta(z.sun, ' class="lf-s"') : '') +
      `<div class="lf-d">${z.udaje.map(([n, h]) => `<span><b>${n}</b> ${pevne(h)}</span>`).join('')}</div>`;
    fp.classList.add('on');
    clearTimeout(fpT);
    fpT = setTimeout(() => fp.classList.remove('on'), 26000);
  }
  /* 2.4: vzlet je animovaný (zpětný chod přistání, T_UP s); opt.then = po vzletu letět k tomuto tělesu, opt.msg = vlastní hláška,
     opt.now = hned bez animace (úkazy, zkoušky) */
  function exit(opt = {}) {
    const q = S.surf;
    if (!q || asc) return;
    if (opt.now || q.quiet) {
      S.setSurf(null);
      return;
    }
    if (document.pointerLockElement) document.exitPointerLock();
    const i = q.i;
    siteFrame(i, q.lat, q.lon, S.jd, sfo);
    const drop = siteDrop(i, sfo, shape[i].rmax),
      aE = eyeKm(i),
      hS = Math.max(handKm(i), drop + handKm(i) * 0.5),
      a1 = S.arriveAlt(i) + drop,
      az1 = orbitUpAz(sfo);
    asc = {
      i,
      t0: performance.now(),
      aE,
      a1,
      hS,
      el0: q.desc ? q.el : Math.min(q.el, 1.2),
      az0: q.az,
      azT: az1,
      fov0: q.fov,
      then: opt.then === undefined ? -1 : opt.then,
    };
    q.desc = null;
    q.track = -1;
    S.trans = true;
    fp.classList.remove('on');
    A.play('launch');
    ui.toast(
      opt.msg || (kid() ? '🚀 Startujeme zpátky do vesmíru!' : '🚀 Vzlet – stoupáš zpátky na oběžnou dráhu.'),
      opt.msg ? 6000 : 2600
    );
    S.wake();
  }
  /* 2.2: přisvětlení (☀) na povrchu řídí jas krajiny; po vzletu (tlačítkem, Esc i kolečkem) se vrátí, jak bylo před přistáním */
  let gam0 = null;
  S.bus.on('surf', (q) => {
    if (q && gam0 === null) gam0 = S.gamma;
    else if (!q && gam0 !== null) {
      if (S.gamma !== gam0) {
        S.setGamma(gam0);
        const g = document.querySelector('#gam');
        if (g) g.value = gam0;
      }
      gam0 = null;
    }
    draw();
  });
  bar.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-s]'),
      q = S.surf;
    if (!b || !q) return;
    const a = b.dataset.s;
    if (a === 'exit') exit();
    else if (a === 'in') S.zoom(1 / 1.7);
    else if (a === 'out') S.zoom(1.7);
    else if (a === 'disc') {
      S.realDisc = !S.realDisc;
      b.classList.toggle('sel', S.realDisc);
      A.play('a_tick');
      S.wake();
      tick(true);
    } else if (a === 'air') {
      q.air = !q.air;
      A.play('a_tick');
      draw();
    } else if (a === 'grid') {
      info.grid();
      A.play('a_tick');
      draw();
    } else if (a === 'info') {
      info.toggle();
      A.play('a_tick');
      draw();
    } else if (a === 'praha') {
      q.lat = 50.09;
      q.lon = 14.42;
      A.play('a_tick');
      draw();
    }
    S.wake();
  });
  bar.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('select')) fillFind();
  });
  bar.addEventListener('change', (ev) => {
    const q = S.surf;
    if (!q || ev.target.tagName !== 'SELECT' || ev.target.value === '') return;
    const j = +ev.target.value,
      d = S.surfDir(j);
    q.track = j;
    q.ox = q.oy = 0;
    if (q.fov > 50) q.fov = 50;
    ev.target.value = '';
    ev.target.blur();
    A.play('a_tick');
    if (d.el < 0)
      ui.toast(`${B[j].cs} je teď pod obzorem. Zrychli čas (⏩) a počkej, až vyjde – pohled ho bude sledovat.`, 5200);
    tick(true);
    S.wake();
  });
  let escT = 0;
  window.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key !== 'Escape' || !S.surf || S.trans) return;
      if (document.querySelector('.pop.on, #help.on, #list.on, #gamebox.on, #ukc.on:not(.min)')) return;
      if (document.body.classList.contains('cine') || (ui.tut && ui.tut.running())) return;
      /* 2.4: Esc nejdřív zavře panely na povrchu; vzlet až druhým Esc do 1,5 s (jedno Esc omylem už nevzlétá) */
      const opn = document.querySelector('#landfacts.on, #ringinfo.on');
      if (opn) {
        opn.classList.remove('on');
        if (opn.id === 'ringinfo') opn.style.display = 'none';
        escT = 0;
        return;
      }
      const now = performance.now();
      if (now - escT < 1500) {
        escT = 0;
        return exit();
      }
      escT = now;
      ui.toast(kid() ? 'Ještě jednou Esc a odletíme do vesmíru.' : 'Esc ještě jednou = vzlet do vesmíru.', 1500);
    },
    true
  );
  S.ticks.push(() => tick(false));
  /* zem a obzor: první ve 2D vrstvě, aby zakryla všechno, co je pod obzorem */
  S.overlays.unshift((ctx, e) => {
    const q = S.surf;
    if (!q) return;
    const { W, H, F, fwd, right, up } = e,
      { n, e: ea, no } = S.surfBasis(),
      b = B[q.i],
      fn = fwd.dot(n),
      un = Math.max(1e-3, up.dot(n)),
      yh = H / 2 + (F * fn) / un /* obzor je na obraze vodorovná přímka (kamera se nenaklání) */,
      tk = S.txtK || 1,
      sd = S.surfDir(SUN),
      se = sd.el / DEG,
      a = AIR[b.id];
    /* den a noc: podle výšky Slunce; při zatmění Slunce (Měsíc před Sluncem) se obloha i krajina setmí */
    let dim = 1;
    if (q.i === EARTH) dim = Math.pow(1 - Math.min(1, cover(MOON)), 0.4);
    day = sst(-9, 4, se) * dim;
    const opq = !!(a && a.opaque && q.air);
    const sky = opq ? 1 : a && q.air ? sst(a.tw0 || -13, 1, se) * dim * a.k : 0;
    /* 2.2: krajinu a oblohu kreslí render/krajina.js (3D); tady zbudou jen světové strany na obzoru */
    const kr = S.krajina && S.krajina.on();
    if (!kr) S.skyDim = sky;
    if (kr) {
      if (lastAir) {
        lastAir = '';
        air.style.display = 'none';
      }
    } else if (opq && yh > 0) {
      /* pod oblaky Venuše a v oparu Titanu: rovnoměrná zatažená obloha zakryje všechno nad obzorem */
      const dl = 0.06 + 0.94 * sst(-8, 6, se),
        g = ctx.createLinearGradient(0, 0, 0, Math.min(H, yh)),
        c = (v) => `rgb(${v.map((x) => Math.round(x * dl))})`;
      g.addColorStop(0, c(a.z));
      g.addColorStop(1, c(a.h));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, Math.min(H, yh));
      if (lastAir) {
        lastAir = '';
        air.style.display = 'none';
      }
    } else if (sky > 0.004 && yh > 0) {
      const tw = Math.max(0, 1 - Math.abs(se + 1.5) / 9) * 0.85,
        mix = (c1, c2, t) => c1.map((v, k) => Math.round((v + (c2[k] - v) * t) * sky)),
        cz = a.z.map((v) => Math.round(v * sky)),
        ch = mix(a.h, a.tw, tw),
        key = `${Math.round(yh)}|${cz}|${ch}`;
      if (key !== lastAir) {
        lastAir = key;
        air.style.display = 'block';
        air.style.height = Math.max(0, Math.min(H, yh)) + 'px';
        air.style.background = `linear-gradient(to top, rgb(${ch}) 0, rgb(${mix(a.h, a.z, 0.55)}) ${Math.round(Math.min(100, ((F * 0.36) / Math.max(40, yh)) * 100))}%, rgb(${cz}) 100%)`;
      }
    } else if (lastAir) {
      lastAir = '';
      air.style.display = 'none';
    }
    if (yh < H && !kr) {
      const col = b.col || [0.5, 0.5, 0.5],
        lit = 0.1 + 0.3 * day,
        c = (k) => col.map((v) => Math.round(255 * Math.min(1, (0.25 + 0.75 * v) * k))),
        y0 = Math.max(0, yh),
        g = ctx.createLinearGradient(0, y0, 0, Math.max(y0 + 1, H));
      g.addColorStop(0, `rgb(${c(lit * 1.35)})`);
      g.addColorStop(0.25, `rgb(${c(lit)})`);
      g.addColorStop(1, `rgb(${c(lit * 0.45)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, y0, W, H - y0);
    }
    if (yh < H) {
      const col = b.col || [0.5, 0.5, 0.5],
        c = (k) => col.map((v) => Math.round(255 * Math.min(1, (0.25 + 0.75 * v) * k)));
      if (yh >= 0) {
        if (!kr) {
          ctx.strokeStyle = `rgba(${c(0.55 + 0.4 * day)},0.9)`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, yh);
          ctx.lineTo(W, yh);
          ctx.stroke();
        }
        /* světové strany na obzoru */
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (let k = 0; k < 16; k++) {
          const az = (k * Math.PI) / 8,
            hx = Math.sin(az) * ea.x + Math.cos(az) * no.x,
            hy = Math.sin(az) * ea.y + Math.cos(az) * no.y,
            hz = Math.sin(az) * ea.z + Math.cos(az) * no.z,
            zz = hx * fwd.x + hy * fwd.y + hz * fwd.z;
          if (zz < 0.12) continue;
          const x = W / 2 + ((hx * right.x + hy * right.y + hz * right.z) / zz) * F;
          if (x < 12 || x > W - 12) continue;
          const main = k % 4 === 0,
            half = k % 2 === 0;
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = main ? 1.6 : 1;
          ctx.beginPath();
          ctx.moveTo(x, yh);
          ctx.lineTo(x, yh + (main ? 9 : half ? 6 : 3));
          ctx.stroke();
          if (!half) continue;
          ctx.font = `${main ? 700 : 500} ${(main ? 14 : 11.5) * tk}px "S200 Ikony", system-ui, -apple-system, Segoe UI, sans-serif`;
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(0,0,0,0.7)';
          ctx.strokeText(WIND[k / 2], x, yh + 11);
          ctx.fillStyle = main ? '#ffe7ad' : 'rgba(230,236,250,0.9)';
          ctx.fillText(WIND[k / 2], x, yh + 11);
        }
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    }
  });
  info = createPovrchInfo(S, A, ui, { targets, place, wind, kid, draw: () => draw(), enter, exit, cover });
  const pick = createPristani(S, A, ui, {
    enter,
    exit,
    info,
    /* krajina umí přistání posunout z moře na pevninu (render/krajina.js) */
    adjust: (i, la, lo, u) => (adjust ? adjust(i, la, lo) : S.krajina ? S.krajina.adjust(i, la, lo, u) : null),
  });
  /* 2.2: kolečkem ven při nejširším zorném poli = vzlet (uživatel chce zpátky do vesmíru) */
  /* 2.4: okraj rozsahu kolečka – nápověda (jednou za 20 s) a kroužek průběhu záměrného gesta (vzlet / přistání) */
  let edgeHintT = { in: 0, out: 0 };
  S.bus.on('surfEdge', (k) => {
    const now = performance.now();
    /* 3.1: v příběhu (zkoušení, F-PRU-01) žádné rady k přistání a vzletu */
    if (now - edgeHintT[k] < 20000 || S.trans || document.body.classList.contains('pribeh')) return;
    edgeHintT[k] = now;
    if (k === 'out')
      ui.toast(
        kid()
          ? 'Víc to oddálit nejde. Zatoč kolečkem ven ještě jednou a odletíme do vesmíru.'
          : 'Nejširší pohled. Další otočení kolečkem ven (po krátké pauze) = vzlet do vesmíru.',
        3500
      );
    else
      ui.toast(
        kid()
          ? 'Níž už to nejde. Zatoč kolečkem ještě jednou a přistaneme tam, kam ukazuješ.'
          : 'Nejnižší výška nad tělesem. Další otočení kolečkem blíž (po krátké pauze) = přistání pod kurzorem.',
        3500
      );
  });
  S.overlays.push((ctx, e) => {
    const g = S.edge;
    if (!g) return;
    const age = performance.now() - g.t;
    if (age > 700) {
      S.edge = null;
      return;
    }
    const k = S.txtK || 1,
      x = S.mouse && g.kind === 'in' ? S.mouse[0] : e.W / 2,
      y = S.mouse && g.kind === 'in' ? S.mouse[1] : e.H / 2,
      al = 1 - Math.max(0, (age - 400) / 300);
    ctx.save();
    ctx.globalAlpha = al;
    ctx.lineWidth = 4 * k;
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.arc(x, y, 26 * k, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.strokeStyle = g.kind === 'out' ? 'rgba(140,190,255,0.95)' : 'rgba(255,214,102,0.95)';
    ctx.beginPath();
    ctx.arc(x, y, 26 * k, -Math.PI / 2, -Math.PI / 2 + g.p * 2 * Math.PI);
    ctx.stroke();
    ctx.font = `${20 * k}px "S200 Ikony", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(g.kind === 'out' ? '🚀' : '🛬', x, y + 1);
    ctx.restore();
    S.wake();
  });
  /* 2.4: žádosti o odchod z povrchu (kolečko ven, únik skokem) jdou přes animovaný vzlet */
  S.bus.on('surfLeave', (o = {}) => {
    if (!S.surf) return;
    /* 3.1: v příběhu kolečko nevzlétá (posluchač si jen zkouší scénu, F-PRU-01) */
    if (o.why === 'kolecko' && document.body.classList.contains('pribeh')) return;
    exit({
      msg:
        o.msg ||
        (o.why === 'kolecko'
          ? kid()
            ? '🚀 Odlétáme zpátky do vesmíru!'
            : '🚀 Vzlet – kolečkem ven při nejširším zorném poli se vracíš do vesmíru.'
          : undefined),
    });
  });
  /* 2.4: let k jinému tělesu z povrchu (dvojklik na nebi, lišta, seznam, Enter): napoprvé jen ukázat těleso na obloze,
     podruhé do 6 s vzlétnout a letět – jedno špatné kliknutí už z povrchu neodnese */
  let pendGo = null;
  S.bus.on('surfGo', (j) => {
    const q = S.surf;
    if (!q || S.trans || j === q.i || j < 0) return;
    const now = performance.now();
    if (pendGo && pendGo.j === j && now - pendGo.t < 6000) {
      pendGo = null;
      return exit({ then: j });
    }
    pendGo = { j, t: now };
    if (j === SUN || S.R[j]) {
      const dd = S.surfDir(j);
      q.track = j;
      q.ox = q.oy = 0;
      A.play('a_tick');
      ui.toast(
        `🔭 ${B[j].cs}${dd.el < 0 ? ' je teď pod obzorem' : ' – pohled ho na obloze sleduje'}. ${kid() ? 'Chceš tam letět? Klikni ještě jednou.' : 'Letět tam: klikni na něj ještě jednou (nebo 🚀 Vzlétnout).'}`,
        5000
      );
    }
    S.wake();
  });
  return {
    enter,
    exit,
    pick: (i = S.sel) => {
      /* mapu a výškovou mapu tělesa načíst už během míření (posun z moře potřebuje mapu) */
      if (S.krajina) S.krajina.prep(i);
      return pick.start(i);
    },
    pickState: () => pick.state(),
    land: () => pick.land(),
    landAt: (i, x, y) => pick.landAt(i, x, y),
    pickClick: (x, y) => pick.pickClick(x, y),
    aimAt: (i, la, lo) => pick.aimAt(i, la, lo),
    setAdjust: (f) => (adjust = f),
    toggle: (i = S.sel) => {
      if (S.surf) return exit();
      if (S.krajina) S.krajina.prep(i);
      return pick.start(i);
    },
    on: () => !!S.surf,
    state: () =>
      S.surf
        ? {
            id: B[S.surf.i].id,
            lat: S.surf.lat,
            lon: S.surf.lon,
            az: S.surf.az,
            el: S.surf.el,
            fov: S.fov(),
            track: S.surf.track >= 0 ? B[S.surf.track].id : null,
            air: S.surf.air,
            sky: S.skyDim,
            day,
            lt: S.ltOn,
          }
        : null,
    cover,
    AU,
    info,
    facts: () => (S.surf ? zajimavosti(factsCtx(S.surf.i)) : null),
    targets,
    draw,
  };
}
